import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import {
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
  User,
} from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { Avatar } from '@/components/contracthub/brand';
import { Card, Field, Screen } from '@/components/contracthub/ui';
import { formatDate } from '@/lib/formatters';
import { logout as logoutRequest } from '@/lib/auth/auth-api';
import { useAuth } from '@/lib/auth/auth-context';
import { getAuthErrorMessage } from '@/lib/auth/auth-error-message';
import { getInitials, getRoleLabel } from '@/lib/auth/user-display';
import { goBack, navigate, replace } from '@/lib/navigate';

function PasswordField({
  label,
  placeholder,
  hint,
}: {
  label: string;
  placeholder: string;
  hint?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <Field
      label={label}
      placeholder={placeholder}
      hint={hint}
      secureTextEntry={!visible}
      autoCapitalize="none"
      right={
        <Pressable
          accessibilityLabel="Hiển thị mật khẩu"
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
  const { user, endSession } = useAuth();

  const [fullName, setFullName] = useState(
    user?.fullName ?? '',
  );
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutConfirmation, setLogoutConfirmation] = useState(false);
  const logoutInProgress = useRef(false);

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
    if (logoutInProgress.current) return;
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
    if (!logoutInProgress.current) setLogoutConfirmation(true);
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
          <Field
            label="Email"
            value={email}
            readOnly
          />

          <Field
            label="Họ và tên"
            value={fullName}
            onChangeText={setFullName}
          />

          <Field
            label="Số điện thoại"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            hint="Không bắt buộc với tài khoản chưa có số điện thoại."
          />

          <Pressable className="h-12 flex-row items-center justify-center rounded-xl bg-brand px-4 shadow active:opacity-80">
            <Save size={16} color="#fff" />

            <Text className="ml-2 text-sm font-semibold text-white">
              Lưu thay đổi
            </Text>
          </Pressable>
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
          <PasswordField
            label="Mật khẩu hiện tại"
            placeholder="Nhập mật khẩu hiện tại"
          />

          <PasswordField
            label="Mật khẩu mới"
            placeholder="Nhập mật khẩu mới"
            hint="Từ 12 đến 128 ký tự."
          />

          <PasswordField
            label="Xác nhận mật khẩu mới"
            placeholder="Nhập lại mật khẩu mới"
          />

          <Pressable className="h-12 flex-row items-center justify-center rounded-xl bg-brand px-4 shadow active:opacity-80">
            <KeyRound size={16} color="#fff" />

            <Text className="ml-2 text-sm font-semibold text-white">
              Đổi mật khẩu
            </Text>
          </Pressable>
        </View>
      </Card>

      {/* Logout */}
      {user?.role === 'ADMIN' ? <Card className="gap-3">
        <Text className="text-sm font-semibold text-slate-900">Quản trị</Text>
        <Pressable onPress={() => navigate('/admin/users')} className="flex-row items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 p-3">
          <ShieldCheck size={17} color="#0052cc" /><Text className="text-xs font-semibold text-brand">Quản lý người dùng</Text>
        </Pressable>
      </Card> : null}
      <View className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-sm">
        <Pressable
          onPress={confirmLogout}
          disabled={isLoggingOut}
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

