import type { ComponentType, ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { PublicBackButton } from './public-back-button';
import {
  AlignJustify,
  Bell,
  Check,
  ChevronDown,
  ChevronLeft,
  ClipboardCheck,
  Clock,
  Copy,
  KeyRound,
  PenLine,
  Paperclip,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react-native';

import { currentUser } from '@/data/mock';
import { useAuth } from '@/lib/auth/auth-context';
import { getInitials } from '@/lib/auth/user-display';
import { goBack, navigate } from '@/lib/navigate';
import { Avatar, Logo } from './brand';

export function MainHeader({
  variant,
}: {
  variant: 'dashboard' | 'contracts' | 'partners' | 'to-sign';
}) {
  const { user } = useAuth();
  const displayName = user?.fullName ?? currentUser.name;
  const initials = user ? getInitials(user.fullName) : currentUser.initials;

  return (
    <View className="flex-row items-center justify-between border-b border-slate-200/80 bg-white px-4 py-3">
      <Logo />
      {variant === 'dashboard' ? (
        <View className="flex-row items-center gap-2.5">
          <Pressable
            accessibilityLabel="Thông báo"
            onPress={() => navigate('/notifications')}
            className="h-8 w-8 items-center justify-center rounded-full active:bg-slate-100">
            <Bell size={20} color="#64748b" strokeWidth={1.8} />
          </Pressable>
          <Pressable
            onPress={() => navigate('/profile')}
            className="flex-row items-center gap-1.5 border-l border-slate-200 pl-2.5">
            <Avatar initials={initials} className="border-2 border-blue-100" />
            <ChevronDown size={14} color="#94a3b8" />
          </Pressable>
        </View>
      ) : null}
      {variant === 'contracts' ? (
        <View className="flex-row items-center gap-2">
          <Pressable
            onPress={() => navigate('/contracts/create')}
            className="flex-row items-center gap-1 rounded-lg bg-brand px-3 py-1.5 shadow-sm active:opacity-80">
            <Plus size={14} color="#fff" strokeWidth={2.5} />
            <Text className="text-xs font-semibold text-white">Tạo mới</Text>
          </Pressable>
          <Avatar initials={initials} onPress={() => navigate('/profile')} className="border-2 border-blue-100" />
        </View>
      ) : null}
      {variant === 'partners' ? (
        <Pressable
          onPress={() => navigate('/partners/add')}
          className="flex-row items-center gap-1 rounded-lg bg-brand px-3 py-2 shadow-sm active:opacity-80">
          <Plus size={14} color="#fff" strokeWidth={2.5} />
          <Text className="text-xs font-semibold text-white">Thêm</Text>
        </Pressable>
      ) : null}
      {variant === 'to-sign' ? (
        <Pressable
          onPress={() => navigate('/profile')}
          className="flex-row items-center gap-2 rounded-full border border-slate-200/70 bg-slate-50 px-2 py-1">
          <Avatar initials={initials} size="xs" />
          <Text numberOfLines={1} className="max-w-[85px] text-xs font-medium text-slate-700">
            {displayName}
          </Text>
          <ChevronDown size={14} color="#94a3b8" />
        </Pressable>
      ) : null}
    </View>
  );
}

export function GuestHeader({ label = 'Phiên ký khách', onBack, backDisabled }: { label?: string; onBack?: () => void; backDisabled?: boolean }) {
  return (
    <View className="flex-row items-center justify-between border-b border-slate-200/80 bg-white px-4 py-2.5">
      <View className="flex-1 flex-row items-center gap-2"><PublicBackButton onPress={onBack} disabled={backDisabled} /><Logo size="sm" /></View>
      <View className="flex-row items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1">
        <ShieldCheck size={14} color="#64748b" />
        <Text className="text-[11px] font-medium text-slate-600">{label}</Text>
      </View>
    </View>
  );
}

type StepIcon = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const steps: { label: string; icon: StepIcon }[] = [
  { label: 'Lời mời', icon: KeyRound },
  { label: 'Xác minh', icon: ShieldCheck },
  { label: 'Ký', icon: PenLine },
  { label: 'Hoàn tất', icon: ClipboardCheck },
];

export function SignStepper({ current }: { current: 0 | 1 | 2 | 3 }) {
  return (
    <View className="flex-row gap-1.5 rounded-xl bg-slate-200/60 p-1">
      {steps.map(({ label, icon: Icon }, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <View
            key={label}
            className={`flex-1 items-center rounded-lg px-1 py-2 ${
              done ? 'bg-emerald-50' : active ? 'border border-blue-200 bg-white shadow-sm' : 'opacity-75'
            }`}>
            <View className="mb-1">
              {done ? (
                <Check size={16} color="#047857" strokeWidth={2.5} />
              ) : (
                <Icon size={16} color={active ? '#0052cc' : '#64748b'} />
              )}
            </View>
            <Text
              numberOfLines={1}
              className={`text-[11px] ${
                done ? 'font-semibold text-emerald-700' : active ? 'font-bold text-brand' : 'font-medium text-slate-500'
              }`}>
              {label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

export function BackBar({
  label,
  fallback,
  right,
}: {
  label: string;
  fallback: string;
  right?: ReactNode;
}) {
  return (
    <View className="flex-row items-center justify-between">
      <Pressable onPress={() => goBack(fallback)} className="-ml-1 flex-row items-center gap-0.5 py-1 active:opacity-70">
        <ChevronLeft size={18} color="#64748b" />
        <Text className="text-xs font-medium text-slate-600">{label}</Text>
      </Pressable>
      {right}
    </View>
  );
}

export type ContractTab = 'overview' | 'versions' | 'appendix' | 'signers' | 'history';

const tabs: { key: ContractTab; label: string; icon: StepIcon; path: string }[] = [
  { key: 'overview', label: 'Tổng quan', icon: AlignJustify, path: '' },
  { key: 'versions', label: 'Phiên bản', icon: Copy, path: '/versions' },
  { key: 'appendix', label: 'Phụ lục', icon: Paperclip, path: '/appendix' },
  { key: 'signers', label: 'Người ký', icon: Users, path: '/signers' },
  { key: 'history', label: 'Lịch sử', icon: Clock, path: '/history' },
];

export function ContractTabs({
  active,
  contractId,
  variant = 'pill',
}: {
  active: ContractTab;
  contractId: string;
  variant?: 'pill' | 'soft';
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      className="grow-0 border-b border-slate-200 bg-white"
      contentContainerClassName="items-center gap-2 px-4 py-2.5">
      {tabs.map(({ key, label, icon: Icon, path }) => {
        const isActive = key === active;
        const pill = variant === 'pill';
        return (
          <Pressable
            key={key}
            onPress={() => !isActive && navigate(`/contracts/${contractId}${path}`)}
            className={`flex-row items-center gap-1.5 px-3.5 py-1.5 ${pill ? 'rounded-full' : 'rounded-lg'} ${
              isActive
                ? pill
                  ? 'bg-brand shadow-sm'
                  : 'border border-brand-200 bg-brand-50'
                : pill
                  ? 'bg-slate-100'
                  : 'border border-transparent'
            }`}>
            <Icon size={14} color={isActive ? (pill ? '#fff' : '#0052cc') : '#94a3b8'} />
            <Text
              className={`text-xs ${
                isActive ? (pill ? 'font-semibold text-white' : 'font-semibold text-brand') : 'font-medium text-slate-600'
              }`}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

