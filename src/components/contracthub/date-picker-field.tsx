import { useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { PrimaryButton, SecondaryButton } from './ui';

export function calendarDays(year: number, month: number) {
  const first = new Date(0);
  first.setUTCFullYear(year, month, 1);
  const last = new Date(0);
  last.setUTCFullYear(year, month + 1, 0);
  const offset = (first.getUTCDay() + 6) % 7;
  return [...Array<number>(offset).fill(0), ...Array.from({ length: last.getUTCDate() }, (_, index) => index + 1)];
}

export function calendarDate(year: number, month: number, day: number) {
  return `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function DatePickerField({ label, value, onChange, disabled = false, minimumDate }: {
  label: string; value: string; onChange: (date: string) => void; disabled?: boolean; minimumDate?: string;
}) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => new Date().getMonth());
  const [year, setYear] = useState(() => new Date().getFullYear());
  const showCalendar = () => {
    if (disabled) return;
    const today = new Date();
    const initial = value || minimumDate || calendarDate(today.getFullYear(), today.getMonth(), today.getDate());
    const date = minimumDate && initial < minimumDate ? minimumDate : initial;
    setYear(Number(date.slice(0, 4))); setMonth(Number(date.slice(5, 7)) - 1); setOpen(true);
  };
  const changeMonth = (offset: number) => {
    const next = year * 12 + month + offset;
    const nextYear = Math.floor(next / 12);
    if (nextYear < 1 || nextYear > 9999) return;
    setYear(nextYear); setMonth(next % 12);
  };
  const display = value ? value.split('-').reverse().join('/') : 'Chọn ngày';
  return <View className="gap-1">
    <Text className="text-xs font-semibold text-slate-700">{label}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${display}`} disabled={disabled} onPress={showCalendar} className={`flex-row items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2.5 ${disabled ? 'opacity-50' : ''}`}>
      <Text className={`text-xs font-medium ${value ? 'text-slate-900' : 'text-slate-400'}`}>{display}</Text><CalendarDays size={16} color="#64748b" />
    </Pressable>
    <Text className="text-[10px] text-slate-400">Không bắt buộc</Text>
    <Modal visible={open && !disabled} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <View className="flex-1 items-center justify-center bg-black/40 px-4">
        <View accessibilityViewIsModal className="w-full max-w-sm gap-4 rounded-2xl bg-white p-4">
          <Text className="text-base font-bold text-slate-900">{label}</Text>
          <View className="flex-row items-center justify-between">
            <Pressable accessibilityRole="button" accessibilityLabel="Năm trước" disabled={year <= 1} onPress={() => setYear(previous => Math.max(1, previous - 1))} className="p-2"><Text className="text-xs font-semibold text-brand">− Năm</Text></Pressable>
            <Text className="text-sm font-bold text-slate-800">{year}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Năm sau" disabled={year >= 9999} onPress={() => setYear(previous => Math.min(9999, previous + 1))} className="p-2"><Text className="text-xs font-semibold text-brand">Năm +</Text></Pressable>
          </View>
          <View className="flex-row items-center justify-between">
            <Pressable accessibilityRole="button" accessibilityLabel="Tháng trước" onPress={() => changeMonth(-1)} className="p-2"><ChevronLeft size={20} color="#0052cc" /></Pressable>
            <Text className="text-sm font-semibold text-slate-800">Tháng {month + 1}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Tháng sau" onPress={() => changeMonth(1)} className="p-2"><ChevronRight size={20} color="#0052cc" /></Pressable>
          </View>
          <View className="flex-row">
            {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(day => <Text key={day} style={{ width: '14.285714%', textAlign: 'center' }} className="py-2 text-xs font-semibold text-slate-500">{day}</Text>)}
          </View>
          <View className="flex-row flex-wrap">
            {calendarDays(year, month).map((day, index) => {
              if (!day) return <View key={'blank-' + index} style={{ width: '14.285714%', height: 42 }} />;
              const date = calendarDate(year, month, day);
              const unavailable = !!minimumDate && date < minimumDate;
              const selected = value === date;
              return <Pressable key={date} accessibilityRole="button" accessibilityLabel={date.split('-').reverse().join('/')} accessibilityState={{ selected, disabled: unavailable }} disabled={unavailable} style={{ width: '14.285714%', height: 42, alignItems: 'center', justifyContent: 'center' }} onPress={() => { onChange(date); setOpen(false); }}>
                <View className={`h-9 w-9 items-center justify-center rounded-full ${selected ? 'bg-brand' : ''}`}><Text className={`text-xs font-medium ${unavailable ? 'text-slate-300' : selected ? 'text-white' : 'text-slate-800'}`}>{day}</Text></View>
              </Pressable>;
            })}
          </View>
          {value ? <SecondaryButton label="Bỏ ngày đã chọn" onPress={() => { onChange(''); setOpen(false); }} /> : null}
          <PrimaryButton label="Đóng" onPress={() => setOpen(false)} />
        </View>
      </View>
    </Modal>
  </View>;
}
