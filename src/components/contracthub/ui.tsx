import { statusLabels, type ContractStatus } from '@/lib/contracts/types';
import { useState, type ComponentType, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Check, ChevronDown, Search } from 'lucide-react-native';

type IconType = ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

export function Screen({
  header,
  children,
  footer,
  scroll = true,
  contentClassName = 'px-4 pt-4 pb-8 gap-4',
  className = 'bg-surface',
}: {
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
  contentClassName?: string;
  className?: string;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View className={`flex-1 ${className}`}>
      <View className="bg-white" style={{ paddingTop: insets.top }}>
        {header}
      </View>
      {scroll ? (
        <ScrollView
          className="flex-1"
          contentContainerClassName={contentClassName}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View className={`flex-1 ${contentClassName}`}>{children}</View>
      )}
      {footer ? (
        <View className="bg-white" style={{ paddingBottom: insets.bottom }}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <View className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm ${className}`}>
      {children}
    </View>
  );
}

export function PageTitle({
  eyebrow,
  title,
  description,
  center = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  center?: boolean;
}) {
  return (
    <View className={center ? 'items-center' : ''}>
      {eyebrow ? (
        <Text className="mb-0.5 text-[11px] font-bold uppercase tracking-wider text-brand">{eyebrow}</Text>
      ) : null}
      <Text className={`text-2xl font-extrabold tracking-tight text-slate-900 ${center ? 'text-center' : ''}`}>
        {title}
      </Text>
      {description ? (
        <Text className={`mt-1 text-xs leading-relaxed text-slate-500 ${center ? 'text-center' : ''}`}>
          {description}
        </Text>
      ) : null}
    </View>
  );
}

const badgeTone = {
  draft: 'border-slate-200 bg-slate-100 text-slate-600',
  signed: 'border-emerald-200 bg-emerald-50 text-emerald-700',
};

export function StatusBadge({ status, size = 'md' }: { status: 'draft' | 'signed' | ContractStatus; size?: 'sm' | 'md' }) {
  const [border, bg, text] = badgeTone[status === 'signed' || status === 'SIGNED' || status === 'ACTIVE' ? 'signed' : 'draft'].split(' ');
  return (
    <View className={`self-start rounded-full border px-2 py-0.5 ${border} ${bg}`}>
      <Text className={`font-medium ${text} ${size === 'sm' ? 'text-[11px]' : 'text-[11px]'}`}>
        {status === 'draft' ? 'Bản nháp' : status === 'signed' ? 'Đã ký' : statusLabels[status]}
      </Text>
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  icon: Icon,
  iconRight: IconRight,
  disabled,
  className = '',
  textClassName = 'text-xs',
}: {
  label: string;
  onPress?: () => void;
  icon?: IconType;
  iconRight?: IconType;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 shadow-sm shadow-blue-500/20 active:opacity-80 ${disabled ? 'opacity-50' : ''} ${className}`}>
      <View style={{ width: '100%', minWidth: 0, flexShrink: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {Icon ? <View style={{ width: 16, height: 16, flexShrink: 0 }}><Icon size={16} color="#fff" /></View> : null}
        <Text numberOfLines={1} ellipsizeMode="tail" style={{ flexShrink: 1, minWidth: 0, textAlign: 'center', textAlignVertical: 'center', includeFontPadding: false }} className={`font-semibold text-white ${textClassName}`}>{label}</Text>
        {IconRight ? <View style={{ width: 16, height: 16, flexShrink: 0 }}><IconRight size={16} color="#fff" /></View> : null}
      </View>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  icon: Icon,
  iconRight: IconRight,
  disabled,
  className = '',
  textClassName = 'text-xs',
}: {
  label: string;
  onPress?: () => void;
  icon?: IconType;
  iconRight?: IconType;
  disabled?: boolean;
  className?: string;
  textClassName?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={onPress}
      className={`flex-row items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 shadow-sm active:bg-slate-50 ${disabled ? 'opacity-50' : ''} ${className}`}>
      <View style={{ width: '100%', minWidth: 0, flexShrink: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {Icon ? <View style={{ width: 14, height: 14, flexShrink: 0 }}><Icon size={14} color="#64748b" /></View> : null}
        <Text numberOfLines={1} ellipsizeMode="tail" style={{ flexShrink: 1, minWidth: 0, textAlign: 'center', textAlignVertical: 'center', includeFontPadding: false }} className={`font-semibold text-slate-700 ${textClassName}`}>{label}</Text>
        {IconRight ? <View style={{ width: 14, height: 14, flexShrink: 0 }}><IconRight size={14} color="#94a3b8" /></View> : null}
      </View>
    </Pressable>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionIcon,
  onAction,
  className = '',
  iconRound = true,
  children,
}: {
  icon: IconType;
  title: string;
  description: string;
  actionLabel?: string;
  actionIcon?: IconType;
  onAction?: () => void;
  className?: string;
  iconRound?: boolean;
  children?: ReactNode;
}) {
  return (
    <View
      className={`items-center rounded-2xl border border-dashed border-slate-200 bg-white p-6 ${className}`}>
      <View
        className={`mb-3.5 h-14 w-14 items-center justify-center border border-blue-100 bg-blue-50 ${iconRound ? 'rounded-full' : 'rounded-2xl'}`}>
        <Icon size={28} color="#0052cc" strokeWidth={1.8} />
      </View>
      <Text className="mb-1 text-center text-base font-bold text-slate-900">{title}</Text>
      <Text className="mb-5 max-w-[240px] text-center text-xs leading-normal text-slate-500">{description}</Text>
      {actionLabel ? (
        <PrimaryButton label={actionLabel} icon={actionIcon} onPress={onAction} className="self-stretch" />
      ) : null}
      {children}
    </View>
  );
}

export function Field({
  label,
  required,
  hint,
  className = '',
  inputClassName = '',
  readOnly,
  right,
  ...props
}: TextInputProps & {
  label: string;
  required?: boolean;
  hint?: string;
  className?: string;
  inputClassName?: string;
  readOnly?: boolean;
  right?: ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View className={className}>
      <Text className="mb-1 text-xs font-semibold text-slate-700">
        {label}
        {required ? <Text className="text-rose-500"> *</Text> : null}
      </Text>
      <View>
        <TextInput
          editable={!readOnly}
          placeholderTextColor="#94a3b8"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          className={`rounded-xl border px-3 py-2.5 text-xs ${
            readOnly
              ? 'border-slate-200 bg-slate-100 text-slate-500'
              : `bg-white text-slate-900 ${focused ? 'border-brand' : 'border-slate-300'}`
          } ${right ? 'pr-10' : ''} ${inputClassName}`}
          {...props}
        />
        {right ? <View className="absolute inset-y-0 right-0 justify-center pr-3">{right}</View> : null}
      </View>
      {hint ? <Text className="mt-1 text-[10px] text-slate-400">{hint}</Text> : null}
    </View>
  );
}

export function SearchField({
  placeholder,
  value,
  onChangeText,
}: {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
}) {
  return (
    <View className="flex-row items-center rounded-xl border border-slate-200 bg-slate-50 px-3">
      <Search size={16} color="#94a3b8" />
      <TextInput
        className="flex-1 px-2 py-2 text-xs text-slate-800"
        placeholder={placeholder}
        placeholderTextColor="#94a3b8"
        value={value}
        onChangeText={onChangeText}
      />
    </View>
  );
}

export function SelectField({
  options,
  value,
  onChange,
  compact = false,
  className = '',
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  compact?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <View className={className}>
      <Pressable
        onPress={() => setOpen((prev) => !prev)}
        className={`flex-row items-center justify-between border border-slate-200 bg-slate-50 ${
          compact ? 'rounded-lg px-2.5 py-1.5' : 'rounded-lg border-slate-300 bg-white px-3 py-2'
        }`}>
        <Text
          numberOfLines={1}
          className={`flex-1 font-medium text-slate-700 ${compact ? 'text-[11px]' : 'text-xs'}`}>
          {value}
        </Text>
        <ChevronDown size={14} color="#94a3b8" />
      </Pressable>
      {open ? (
        <View className="mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white">
          {options.map((option) => (
            <Pressable
              key={option}
              onPress={() => {
                onChange(option);
                setOpen(false);
              }}
              className="flex-row items-center justify-between border-b border-slate-100 px-3 py-2 active:bg-slate-50">
              <Text className={`flex-1 ${compact ? 'text-[11px]' : 'text-xs'} ${option === value ? 'font-semibold text-brand' : 'text-slate-700'}`}>
                {option}
              </Text>
              {option === value ? <Check size={14} color="#0052cc" /> : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function IconTile({
  icon: Icon,
  tone = 'blue',
  size = 'md',
}: {
  icon: IconType;
  tone?: 'blue' | 'sky' | 'amber' | 'slate';
  size?: 'sm' | 'md' | 'lg';
}) {
  const tones = {
    blue: ['bg-blue-50', '#0052cc'],
    sky: ['bg-sky-50', '#0284c7'],
    amber: ['bg-amber-50', '#d97706'],
    slate: ['bg-slate-100', '#475569'],
  } as const;
  const boxes = { sm: 'h-7 w-7 rounded-lg', md: 'h-9 w-9 rounded-xl', lg: 'h-10 w-10 rounded-xl' };
  const [bg, color] = tones[tone];
  return (
    <View className={`items-center justify-center ${bg} ${boxes[size]}`}>
      <Icon size={size === 'sm' ? 16 : 20} color={color} />
    </View>
  );
}

