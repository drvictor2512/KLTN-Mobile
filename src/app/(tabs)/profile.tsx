import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { ChevronDown, ChevronLeft, Eye, EyeOff, KeyRound, LogOut, Mail, Phone, Save, ShieldCheck, User } from 'lucide-react-native';

import { Avatar } from '@/components/contracthub/brand';
import { Card, Field, Screen } from '@/components/contracthub/ui';
import { currentUser } from '@/data/mock';
import { goBack, replace } from '@/lib/navigate';

function PasswordField({ label, placeholder, hint }: { label: string; placeholder: string; hint?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <Field
      label={label}
      placeholder={placeholder}
      hint={hint}
      secureTextEntry={!visible}
      autoCapitalize="none"
      right={
        <Pressable accessibilityLabel="Hiển thị mật khẩu" onPress={() => setVisible((prev) => !prev)}>
          {visible ? <EyeOff size={16} color="#94a3b8" /> : <Eye size={16} color="#94a3b8" />}
        </Pressable>
      }
    />
  );
}

function InfoRow({ icon: Icon, value }: { icon: typeof User; value: string }) {
  return (
    <View className="flex-row items-center rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
      <View className="mr-2">
        <Icon size={14} color="#94a3b8" />
      </View>
      <Text numberOfLines={1} className="flex-1 text-xs font-medium text-slate-700">
        {value}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const [fullName, setFullName] = useState(currentUser.name);
  const [phone, setPhone] = useState(currentUser.phone);

  const logout = () =>
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: () => replace('/login') },
    ]);

  return (
    <Screen
      header={
        <View className="flex-row items-center justify-between border-b border-slate-100 bg-white px-4 py-2.5">
          <View className="flex-row items-center gap-2">
            <Pressable onPress={() => goBack('/dashboard')} className="flex-row items-center">
              <ChevronLeft size={16} color="#94a3b8" />
              <Text className="text-xs font-medium text-slate-500">Tổng quan</Text>
            </Pressable>
            <Text className="text-xs text-slate-300">/</Text>
            <Text className="text-xs font-semibold text-slate-700">Hồ sơ</Text>
          </View>
          <View className="flex-row items-center gap-2">
            <Avatar initials={currentUser.initials} className="border-2 border-blue-100" />
            <ChevronDown size={16} color="#94a3b8" />
          </View>
        </View>
      }
      contentClassName="px-4 py-4 gap-4">
      <View className="gap-1">
        <Text className="text-xl font-bold tracking-tight text-slate-900">Hồ sơ tài khoản</Text>
        <Text className="text-xs leading-relaxed text-slate-500">
          Quản lý thông tin cá nhân, mật khẩu và các phiên đăng nhập của bạn.
        </Text>
      </View>

      <Card className="gap-3.5">
        <View className="flex-row items-start justify-between">
          <View className="flex-row items-center gap-3">
            <Avatar initials={currentUser.initials} size="lg" className="border-4 border-blue-50" />
            <View>
              <Text className="text-base font-bold leading-tight text-slate-900">{currentUser.name}</Text>
              <Text className="mt-0.5 text-[11px] text-slate-500">Thành viên từ {currentUser.memberSince}</Text>
            </View>
          </View>
          <View className="flex-row items-center rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5">
            <ShieldCheck size={12} color="#64748b" />
            <Text className="ml-1 text-[11px] font-medium text-slate-700">{currentUser.role}</Text>
          </View>
        </View>
        <View className="gap-1.5 pt-1">
          <InfoRow icon={User} value={currentUser.name} />
          <InfoRow icon={Mail} value={currentUser.email} />
          <InfoRow icon={Phone} value={currentUser.phone} />
        </View>
      </Card>

      <Card className="gap-4">
        <View>
          <Text className="text-sm font-bold text-slate-900">Thông tin cá nhân</Text>
          <Text className="mt-0.5 text-[11px] text-slate-500">
            Email dùng để đăng nhập và hiện không thể thay đổi tại đây.
          </Text>
        </View>
        <View className="gap-3.5">
          <Field label="Email" value={currentUser.email} readOnly />
          <Field label="Họ và tên" value={fullName} onChangeText={setFullName} />
          <Field
            label="Số điện thoại"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            hint="Không bắt buộc với tài khoản chưa có số điện thoại."
          />
          <Pressable className="flex-row items-center justify-center rounded-xl bg-brand px-4 py-2.5 shadow active:opacity-80">
            <Save size={14} color="#fff" />
            <Text className="ml-1.5 text-xs font-semibold text-white">Lưu thay đổi</Text>
          </Pressable>
        </View>
      </Card>

      <Card className="gap-4">
        <View>
          <Text className="text-sm font-bold text-slate-900">Đổi mật khẩu</Text>
          <Text className="mt-0.5 text-[11px] text-slate-500">
            Đổi mật khẩu sẽ thu hồi toàn bộ phiên đăng nhập hiện có.
          </Text>
        </View>
        <View className="flex-row items-start gap-2.5 rounded-xl border border-sky-100 bg-sky-50/70 p-3">
          <View className="mt-0.5">
            <KeyRound size={16} color="#0062cc" />
          </View>
          <View className="flex-1">
            <Text className="mb-0.5 text-[11px] font-bold text-slate-800">Sau khi đổi mật khẩu</Text>
            <Text className="text-[11px] leading-relaxed text-slate-600">
              Tất cả phiên trên mọi thiết bị sẽ kết thúc. Bạn cần đăng nhập lại bằng mật khẩu mới.
            </Text>
          </View>
        </View>
        <View className="gap-3.5">
          <PasswordField label="Mật khẩu hiện tại" placeholder="Nhập mật khẩu hiện tại" />
          <PasswordField label="Mật khẩu mới" placeholder="Nhập mật khẩu mới" hint="Từ 12 đến 128 ký tự." />
          <PasswordField label="Xác nhận mật khẩu mới" placeholder="Nhập lại mật khẩu mới" />
          <Pressable className="flex-row items-center justify-center rounded-xl bg-brand px-4 py-2.5 shadow active:opacity-80">
            <KeyRound size={14} color="#fff" />
            <Text className="ml-1.5 text-xs font-semibold text-white">Đổi mật khẩu</Text>
          </Pressable>
        </View>
      </Card>

      <View className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm">
        <Pressable onPress={logout} className="flex-row items-center justify-center gap-2 py-2 active:opacity-70">
          <LogOut size={16} color="#e11d48" />
          <Text className="text-xs font-semibold text-rose-600">Đăng xuất</Text>
        </Pressable>
      </View>
    </Screen>
  );
}
