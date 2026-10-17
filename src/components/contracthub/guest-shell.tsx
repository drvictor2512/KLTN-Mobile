import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { GuestHeader, SignStepper } from './headers';
import { Screen } from './ui';

export const guestDescription =
  'Xác minh lời mời bằng mã OTP, kiểm tra đúng tài liệu và xác nhận chữ ký trong một phiên bảo mật riêng.';

export const guestFooterNote =
  'Không chia sẻ mã lời mời, OTP hoặc liên kết ký. ContractHub không lưu OTP trên trình duyệt.';

export function GuestShell({
  step,
  description = guestDescription,
  sessionLabel,
  background = 'bg-[#f8fafc]',
  topNotice,
  onBack,
  backDisabled,
  children,
}: {
  step: 0 | 1 | 2 | 3;
  description?: string;
  sessionLabel?: string;
  background?: string;
  topNotice?: ReactNode;
  onBack?: () => void;
  backDisabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Screen
      className={background}
      header={
        <>
          {topNotice}
          <GuestHeader label={sessionLabel} onBack={onBack} backDisabled={backDisabled} />
        </>
      }
      contentClassName="px-4 pt-4 pb-6 gap-4">
      <View className="items-center px-1">
        <Text className="mb-1 text-[11px] font-bold uppercase tracking-wider text-brand">Ký với lời mời</Text>
        <Text className="mb-1.5 text-xl font-bold tracking-tight text-slate-900">Ký tài liệu bằng lời mời</Text>
        <Text className="max-w-[320px] text-center text-xs leading-relaxed text-slate-500">{description}</Text>
      </View>
      <SignStepper current={step} />
      {children}
      <Text className="px-3 text-center text-[11px] leading-relaxed text-slate-400">{guestFooterNote}</Text>
    </Screen>
  );
}
