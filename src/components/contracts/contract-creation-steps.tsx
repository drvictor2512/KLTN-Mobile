import { Text, View } from 'react-native';
import { Check, CloudUpload, FileText } from 'lucide-react-native';

export function ContractCreationSteps({ currentStep }: { currentStep: 1 | 2 }) {
  return <View className="flex-row gap-2">
    {[
      { step: 1, label: 'Thông tin', Icon: FileText },
      { step: 2, label: 'Tải tài liệu', Icon: CloudUpload },
    ].map(({ step, label, Icon }) => {
      const active = step === currentStep;
      const done = step < currentStep;
      return <View key={step} className={`flex-1 flex-row items-center gap-2.5 rounded-xl p-2.5 ${active ? 'border-2 border-brand-500 bg-brand-50 shadow-sm' : done ? 'border border-emerald-200 bg-emerald-50' : 'border border-slate-200 bg-white opacity-65'}`}>
        <View className={`h-7 w-7 items-center justify-center rounded-lg ${active ? 'bg-brand-100' : done ? 'bg-emerald-100' : 'bg-slate-100'}`}>
          {done ? <Check size={16} color="#047857" /> : <Icon size={16} color={active ? '#1b6bf2' : '#64748b'} />}
        </View>
        <View className="flex-1">
          <Text className={`text-[10px] font-medium uppercase tracking-wider ${active ? 'text-brand-500' : 'text-slate-500'}`}>Bước {step}/2</Text>
          <Text numberOfLines={1} className="text-xs font-semibold text-slate-900">{label}</Text>
        </View>
      </View>;
    })}
  </View>;
}

