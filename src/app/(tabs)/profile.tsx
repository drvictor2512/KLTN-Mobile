import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Mail,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import * as DocumentPicker from 'expo-document-picker';

import { Avatar } from '@/components/contracthub/brand';
import { Card, Field, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { formatDate } from '@/lib/formatters';
import { changePassword, logout as logoutRequest } from '@/lib/auth/auth-api';
import { useAuth } from '@/lib/auth/auth-context';
import { getAuthErrorMessage } from '@/lib/auth/auth-error-message';
import { getInitials, getRoleLabel } from '@/lib/auth/user-display';
import { goBack, replace } from '@/lib/navigate';
import { updateCurrentUser, uploadAvatar, removeAvatar } from '@/lib/profile/api';
import { prepareProfileUpdate, type ProfileFieldErrors } from '@/lib/profile/schema';
import { changePasswordSchema, type ChangePasswordFormValues } from '@/lib/auth/schemas';

function PasswordField({
  label,
  placeholder,
  hint,
  value,
  onChangeText,
  readOnly,
  error,
  autoComplete,
}: {
  label: string;
  placeholder: string;
  hint?: string;
  value: string;
  onChangeText: (value: string) => void;
  readOnly?: boolean;
  error?: string;
  autoComplete: 'current-password' | 'new-password';
}) {
  const [visible, setVisible] = useState(false);

  return (
    <View className="gap-1">
    <Field
      label={label}
      placeholder={placeholder}
      hint={hint}
      value={value}
      onChangeText={onChangeText}
      readOnly={readOnly}
      maxLength={128}
      autoComplete={autoComplete}
      autoCorrect={false}
      secureTextEntry={!visible}
      autoCapitalize="none"
      right={
        <Pressable
          accessibilityLabel={visible ? 'Ẩn mật khẩu' : 'Hiển thị mật khẩu'}
          disabled={readOnly}
          onPress={() => setVisible((prev) => !prev)}
          className="h-10 w-10 items-center justify-center"
        >
          {visible ? (
            <EyeOff size={17} color="#94a3b8" />
          ) : (
            <Eye size={17} color="#94a3b8" />
          )}
        </Pressable>
      }
    />
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    </View>
  );
}

function InfoRow({
  icon: Icon,
  value,
}: {
  icon: typeof User;
  value: string;
}) {
  return (
    <View className="min-h-11 flex-row items-center rounded-xl border border-slate-100 bg-slate-50 px-3">
      <View className="mr-2">
        <Icon size={15} color="#94a3b8" />
      </View>

      <Text
        numberOfLines={1}
        className="flex-1 text-sm font-medium text-slate-700"
      >
        {value}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { user, endSession, updateUser } = useAuth();

  const [fullName, setFullName] = useState(
    user?.fullName ?? '',
  );
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutConfirmation, setLogoutConfirmation] = useState(false);
  const logoutInProgress = useRef(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isRemovingAvatar, setIsRemovingAvatar] = useState(false);
  const [avatarRemovalConfirmation, setAvatarRemovalConfirmation] = useState(false);
  const [avatarError, setAvatarError] = useState('');
  const avatarInProgress = useRef(false);
  const avatarRequest = useRef<AbortController | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const saveInProgress = useRef(false);
  const mounted = useRef(false);
  const saveRequest = useRef<AbortController | null>(null);
  const [passwordValues, setPasswordValues] = useState<ChangePasswordFormValues>({
    currentPassword: '', newPassword: '', confirmNewPassword: '',
  });
  const [passwordErrors, setPasswordErrors] = useState<Partial<Record<keyof ChangePasswordFormValues, string>>>({});
  const [passwordError, setPasswordError] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const passwordInProgress = useRef(false);
  const editPassword = (field: keyof ChangePasswordFormValues, value: string) => {
    setPasswordValues(previous => ({ ...previous, [field]: value }));
    setPasswordErrors(previous => ({ ...previous, [field]: undefined }));
    setPasswordError('');
  };
  const submitPassword = async () => {
    if (!user || avatarInProgress.current || passwordInProgress.current || saveInProgress.current || logoutInProgress.current) return;
    setPasswordErrors({}); setPasswordError('');
    const parsed = changePasswordSchema.safeParse(passwordValues);
    if (!parsed.success) {
      const errors: Partial<Record<keyof ChangePasswordFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if ((field === 'currentPassword' || field === 'newPassword' || field === 'confirmNewPassword') && !errors[field]) errors[field] = issue.message;
      }
      setPasswordErrors(errors);
      return;
    }
    passwordInProgress.current = true; setIsChangingPassword(true);
    try {
      await changePassword({ currentPassword: parsed.data.currentPassword, newPassword: parsed.data.newPassword });
      // The server revokes all sessions. Clear local credentials even if the
      // user has left this screen while the request was in flight.
      if (mounted.current) setPasswordValues({ currentPassword: '', newPassword: '', confirmNewPassword: '' });
      await endSession();
      Toast.show({ type: 'success', text1: 'Đã đổi mật khẩu. Vui lòng đăng nhập lại.' });
      replace('/login');
    } catch (error) {
      if (mounted.current) setPasswordError(getAuthErrorMessage(error, 'Không thể đổi mật khẩu. Vui lòng thử lại.'));
    } finally {
      passwordInProgress.current = false;
      if (mounted.current) setIsChangingPassword(false);
    }
  };
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      saveRequest.current?.abort();
      avatarRequest.current?.abort();
    };
  }, []);
  useEffect(() => {
    setFullName(user?.fullName ?? '');
    setPhone(user?.phone ?? '');
    setFieldErrors({});
    setProfileError('');
  }, [user?.id, user?.fullName, user?.phone]);
  const isDirty = !!user && (fullName !== user.fullName || phone !== (user.phone ?? ''));
  const saveProfile = async () => {
    if (!user || avatarInProgress.current || saveInProgress.current || logoutInProgress.current || passwordInProgress.current) return;
    setFieldErrors({}); setProfileError('');
    const prepared = prepareProfileUpdate(user, { fullName, phone });
    if (!prepared.success) { setFieldErrors(prepared.errors); return; }
    if (!Object.keys(prepared.payload).length) {
      setFullName(prepared.values.fullName); setPhone(prepared.values.phone);
      Toast.show({ type: 'info', text1: 'Không có thông tin hồ sơ nào thay đổi.' });
      return;
    }
    saveInProgress.current = true; setIsSaving(true);
    const controller = new AbortController();
    saveRequest.current = controller;
    try {
      const updated = await updateCurrentUser(prepared.payload, controller.signal);
      if (!mounted.current || controller.signal.aborted) return;
      updateUser(updated);
      setFullName(updated.fullName); setPhone(updated.phone ?? '');
      Toast.show({ type: 'success', text1: 'Đã cập nhật hồ sơ.' });
    } catch (error) {
      if (mounted.current && !controller.signal.aborted) {
        setProfileError(getAuthErrorMessage(error, 'Không thể cập nhật hồ sơ. Vui lòng thử lại.'));
      }
    } finally {
      saveInProgress.current = false;
      if (mounted.current) setIsSaving(false);
    }
  };

  const changeAvatar = async () => {
    if (!user || avatarInProgress.current || saveInProgress.current || passwordInProgress.current || logoutInProgress.current) return;
    const userId = user.id;
    const controller = new AbortController();
    avatarRequest.current = controller;
    avatarInProgress.current = true; setIsUploadingAvatar(true); setAvatarError('');
    try {
      const selection = await DocumentPicker.getDocumentAsync({ type: ['image/jpeg', 'image/png', 'image/webp'], copyToCacheDirectory: true, multiple: false });
      if (controller.signal.aborted || selection.canceled) return;
      const updated = await uploadAvatar(selection.assets[0], controller.signal);
      if (!mounted.current || controller.signal.aborted) return;
      if (updated.id !== userId) throw new Error('Thông tin tài khoản đã thay đổi. Vui lòng đăng nhập lại.');
      updateUser(updated);
      Toast.show({ type: 'success', text1: 'Đã cập nhật ảnh đại diện.' });
    } catch (error) {
      if (mounted.current && !controller.signal.aborted) setAvatarError(error instanceof Error && !(error as { status?: number }).status ? error.message : getAuthErrorMessage(error, 'Không thể tải ảnh đại diện. Vui lòng thử lại.'));
    } finally {
      avatarInProgress.current = false;
      if (mounted.current) setIsUploadingAvatar(false);
    }
  };

  const deleteAvatar = async () => {
    if (!user?.avatarUrl || avatarInProgress.current || saveInProgress.current || passwordInProgress.current || logoutInProgress.current) return;
    const userId = user.id;
    const controller = new AbortController();
    avatarRequest.current = controller;
    avatarInProgress.current = true;
    setIsUploadingAvatar(true); setIsRemovingAvatar(true); setAvatarError(''); setAvatarRemovalConfirmation(false);
    try {
      const updated = await removeAvatar(controller.signal);
      if (!mounted.current || controller.signal.aborted) return;
      if (updated.id !== userId || updated.avatarUrl !== null) throw new Error('Thông tin ảnh đại diện vừa thay đổi. Vui lòng tải lại hồ sơ.');
      updateUser(updated);
      Toast.show({ type: 'success', text1: 'Đã xoá ảnh đại diện.' });
    } catch (error) {
      if (mounted.current && !controller.signal.aborted) setAvatarError(getAuthErrorMessage(error, 'Không thể xoá ảnh đại diện. Vui lòng thử lại.'));
    } finally {
      avatarInProgress.current = false;
      if (mounted.current) { setIsUploadingAvatar(false); setIsRemovingAvatar(false); }
    }
  };

  const displayName = user?.fullName ?? '';
  const email = user?.email ?? '';
  const phoneValue = user?.phone ?? 'Chưa cập nhật';

  const initials = user
    ? getInitials(user.fullName)
    : 'U';

  const roleLabel = user
    ? getRoleLabel(user.role)
    : '';

  const memberSince = user
    ? formatDate(user.createdAt)
    : '';

  const performLogout = async () => {
    if (avatarInProgress.current || logoutInProgress.current || saveInProgress.current || passwordInProgress.current) return;
    logoutInProgress.current = true;
    setLogoutConfirmation(false);
    setIsLoggingOut(true);

    try {
      await logoutRequest();
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: getAuthErrorMessage(
          error,
          'Không thể đăng xuất. Vui lòng thử lại.',
        ),
      });
    } finally {
      await endSession();
      logoutInProgress.current = false;
      setIsLoggingOut(false);
      replace('/login');
    }
  };

  const confirmLogout = () => {
    if (!avatarInProgress.current && !logoutInProgress.current && !saveInProgress.current && !passwordInProgress.current) setLogoutConfirmation(true);
  };

  return (
    <Screen
      header={
        <View className="flex-row items-center justify-between border-b border-slate-100 bg-white px-4 py-3">
          <View className="flex-row items-center gap-2">
            <Pressable
              onPress={() => goBack('/dashboard')}
              className="flex-row items-center"
            >
              <ChevronLeft size={18} color="#94a3b8" />

              <Text className="text-sm font-medium text-slate-500">
                Tổng quan
              </Text>
            </Pressable>

            <Text className="text-sm text-slate-300">
              /
            </Text>

            <Text className="text-sm font-semibold text-slate-700">
              Hồ sơ
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            <Avatar
              initials={initials}
              avatarUrl={user?.avatarUrl}
              className="border-2 border-blue-100"
            />

            <ChevronDown size={17} color="#94a3b8" />
          </View>
        </View>
      }
      contentClassName="px-4 py-5 gap-4"
    >
      <Modal
        visible={logoutConfirmation}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutConfirmation(false)}>
        <View className="flex-1 items-center justify-center bg-black/40 px-6">
          <View accessibilityViewIsModal className="w-full max-w-sm gap-4 rounded-2xl bg-white p-5">
            <Text className="text-base font-bold text-slate-900">Đăng xuất</Text>
            <Text className="text-sm text-slate-600">Bạn có chắc chắn muốn đăng xuất?</Text>
            <View className="flex-row justify-end gap-3">
              <Pressable accessibilityRole="button" onPress={() => setLogoutConfirmation(false)} className="rounded-xl border border-slate-200 px-4 py-2.5">
                <Text className="text-sm font-semibold text-slate-700">Huỷ</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => void performLogout()} className="rounded-xl bg-rose-600 px-4 py-2.5">
                <Text className="text-sm font-semibold text-white">Đăng xuất</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={avatarRemovalConfirmation} transparent animationType="fade" onRequestClose={() => setAvatarRemovalConfirmation(false)}>
        <View className="flex-1 items-center justify-center bg-black/40 px-6">
          <View accessibilityViewIsModal className="w-full max-w-sm gap-4 rounded-2xl bg-white p-5">
            <Text className="text-base font-bold text-slate-900">Xoá ảnh đại diện?</Text>
            <Text className="text-sm text-slate-600">Ảnh đại diện sẽ được thay bằng chữ viết tắt tên của bạn.</Text>
            <PrimaryButton label="Xoá ảnh đại diện" disabled={isUploadingAvatar || isSaving || isChangingPassword || isLoggingOut} onPress={() => void deleteAvatar()} />
            <SecondaryButton label="Huỷ" onPress={() => setAvatarRemovalConfirmation(false)} />
          </View>
        </View>
      </Modal>
      {/* Page title */}
      <View className="gap-1">
        <Text className="text-2xl font-bold tracking-tight text-slate-900">
          Hồ sơ tài khoản
        </Text>

        <Text className="text-sm leading-5 text-slate-500">
          Quản lý thông tin cá nhân, mật khẩu và các phiên đăng
          nhập của bạn.
        </Text>
      </View>

      {/* Account overview */}
      <Card className="gap-4">
        <View className="flex-row items-start justify-between">
          <View className="flex-1 flex-row items-center gap-3">
            <Avatar
              initials={initials}
              avatarUrl={user?.avatarUrl}
              size="lg"
              className="border-4 border-blue-50"
            />

            <View className="flex-1">
              <Text className="text-lg font-bold leading-tight text-slate-900">
                {displayName}
              </Text>

              {memberSince ? (
                <Text className="mt-1 text-xs text-slate-500">
                  Thành viên từ {memberSince}
                </Text>
              ) : null}
            </View>
          </View>

          <View className="ml-2 flex-row items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1">
            <ShieldCheck size={13} color="#64748b" />

            <Text className="ml-1 text-[11px] font-medium text-slate-700">
              {roleLabel}
            </Text>
          </View>
        </View>

        <View className="gap-2">
          <SecondaryButton icon={Camera} label={isUploadingAvatar && !isRemovingAvatar ? 'Đang tải ảnh...' : user?.avatarUrl ? 'Đổi ảnh đại diện' : 'Tải ảnh đại diện'} disabled={!user || isUploadingAvatar || isSaving || isChangingPassword || isLoggingOut} onPress={() => void changeAvatar()} />
          {user?.avatarUrl ? <SecondaryButton icon={Trash2} label={isRemovingAvatar ? 'Đang xoá ảnh...' : 'Xoá ảnh đại diện'} disabled={isUploadingAvatar || isSaving || isChangingPassword || isLoggingOut} onPress={() => setAvatarRemovalConfirmation(true)} /> : null}
          <Text className="text-xs text-slate-500">Ảnh JPEG, PNG hoặc WebP, nhỏ hơn 5 MiB.</Text>
          {avatarError ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{avatarError}</Text> : null}
        </View>

        <View className="gap-2 pt-1">
          <InfoRow
            icon={User}
            value={displayName}
          />

          <InfoRow
            icon={Mail}
            value={email}
          />

          <InfoRow
            icon={Phone}
            value={phoneValue}
          />
        </View>
      </Card>

      {/* Personal information */}
      <Card className="gap-4">
        <View>
          <Text className="text-base font-bold text-slate-900">
            Thông tin cá nhân
          </Text>

          <Text className="mt-1 text-xs leading-5 text-slate-500">
            Email dùng để đăng nhập và hiện không thể thay đổi tại
            đây.
          </Text>
        </View>

        <View className="gap-4">
          {profileError ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{profileError}</Text> : null}
          <Field
            label="Email"
            value={email}
            readOnly
          />

          <Field
            label="Họ và tên"
            value={fullName}
            onChangeText={value => { setFullName(value); setFieldErrors(previous => ({ ...previous, fullName: undefined })); setProfileError(''); }}
            maxLength={255}
            autoComplete="name"
            readOnly={isUploadingAvatar || isSaving || isLoggingOut || isChangingPassword}
          />
          {fieldErrors.fullName ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{fieldErrors.fullName}</Text> : null}

          <Field
            label="Số điện thoại"
            value={phone}
            onChangeText={value => { setPhone(value); setFieldErrors(previous => ({ ...previous, phone: undefined })); setProfileError(''); }}
            keyboardType="phone-pad"
            maxLength={30}
            autoComplete="tel"
            readOnly={isUploadingAvatar || isSaving || isLoggingOut || isChangingPassword}
            hint="Không bắt buộc với tài khoản chưa có số điện thoại."
          />
          {fieldErrors.phone ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{fieldErrors.phone}</Text> : null}

          <PrimaryButton
            label={isSaving ? 'Đang lưu…' : 'Lưu thay đổi'}
            icon={Save}
            className="h-12"
            textClassName="text-sm"
            disabled={!user || !isDirty || isUploadingAvatar || isSaving || isLoggingOut || isChangingPassword}
            onPress={() => void saveProfile()}
          />
        </View>
      </Card>

      {/* Change password */}
      <Card className="gap-4">
        <View>
          <Text className="text-base font-bold text-slate-900">
            Đổi mật khẩu
          </Text>

          <Text className="mt-1 text-xs leading-5 text-slate-500">
            Đổi mật khẩu sẽ thu hồi toàn bộ phiên đăng nhập hiện
            có.
          </Text>
        </View>

        {/* Notice */}
        <View className="flex-row items-start gap-2.5 rounded-xl border border-sky-100 bg-sky-50/70 p-3.5">
          <View className="mt-0.5">
            <KeyRound size={17} color="#0062cc" />
          </View>

          <View className="flex-1">
            <Text className="mb-1 text-xs font-bold text-slate-800">
              Sau khi đổi mật khẩu
            </Text>

            <Text className="text-xs leading-5 text-slate-600">
              Tất cả phiên trên mọi thiết bị sẽ kết thúc. Bạn cần
              đăng nhập lại bằng mật khẩu mới.
            </Text>
          </View>
        </View>

        <View className="gap-4">
          {passwordError ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{passwordError}</Text> : null}
          <PasswordField
            label="Mật khẩu hiện tại"
            placeholder="Nhập mật khẩu hiện tại"
            value={passwordValues.currentPassword}
            onChangeText={value => editPassword('currentPassword', value)}
            autoComplete="current-password"
            readOnly={isUploadingAvatar || isChangingPassword || isSaving || isLoggingOut}
            error={passwordErrors.currentPassword}
          />

          <PasswordField
            label="Mật khẩu mới"
            placeholder="Nhập mật khẩu mới"
            hint="Từ 12 đến 128 ký tự."
            value={passwordValues.newPassword}
            onChangeText={value => editPassword('newPassword', value)}
            autoComplete="new-password"
            readOnly={isUploadingAvatar || isChangingPassword || isSaving || isLoggingOut}
            error={passwordErrors.newPassword}
          />

          <PasswordField
            label="Xác nhận mật khẩu mới"
            placeholder="Nhập lại mật khẩu mới"
            value={passwordValues.confirmNewPassword}
            onChangeText={value => editPassword('confirmNewPassword', value)}
            autoComplete="new-password"
            readOnly={isUploadingAvatar || isChangingPassword || isSaving || isLoggingOut}
            error={passwordErrors.confirmNewPassword}
          />

          <PrimaryButton
            label={isChangingPassword ? 'Đang cập nhật…' : 'Đổi mật khẩu'}
            icon={KeyRound}
            className="h-12"
            textClassName="text-sm"
            disabled={!user || isUploadingAvatar || isChangingPassword || isSaving || isLoggingOut}
            onPress={() => void submitPassword()}
          />
        </View>
      </Card>

      {/* Logout */}
      <View className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm">
        <Pressable
          onPress={confirmLogout}
          disabled={isUploadingAvatar || isLoggingOut || isSaving || isChangingPassword}
          className={`h-12 flex-row items-center justify-center gap-2 rounded-xl active:opacity-70 ${isLoggingOut ? 'opacity-60' : ''
            }`}
        >
          {isLoggingOut ? (
            <ActivityIndicator
              color="#e11d48"
              size="small"
            />
          ) : (
            <LogOut
              size={17}
              color="#e11d48"
            />
          )}

          <Text className="text-sm font-semibold text-rose-600">
            {isLoggingOut
              ? 'Đang đăng xuất…'
              : 'Đăng xuất'}
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

