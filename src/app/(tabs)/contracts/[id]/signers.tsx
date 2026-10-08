import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Check, ChevronLeft, Info, Send, UserPlus } from 'lucide-react-native';

import { ContractTabs } from '@/components/contracthub/headers';
import { Field, Screen, StatusBadge } from '@/components/contracthub/ui';
import { useAuth } from '@/lib/auth/auth-context';
import { getContract } from '@/lib/contracts/api';
import { useContractResource } from '@/lib/contracts/use-contract-resource';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { goBack } from '@/lib/navigate';

type Signer = { name: string; email: string; role: string };

export default function ContractSignersScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useContractResource(useCallback(() => getContract(id), [id]));
  const { user } = useAuth();
  const [signers, setSigners] = useState<Signer[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');

  const canStart = signers.length > 0;
  const canAdd = name.trim().length > 0 && email.trim().length > 0;

  const addSigner = () => {
    if (!canAdd) return;
    setSigners((prev) => [...prev, { name: name.trim(), email: email.trim(), role: role.trim() }]);
    setName('');
    setEmail('');
    setRole('');
  };

  const addSelf = () => {
    if (!user || signers.some((signer) => signer.email === user.email)) return;
    setSigners((prev) => [...prev, { name: user.fullName, email: user.email, role: '' }]);
  };

  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} />;
  const contract = resource.data;

  return (
    <Screen
      header={
        <View>
          <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2">
            <Pressable onPress={() => goBack('/contracts')} className="mb-1.5 flex-row items-center active:opacity-70">
              <ChevronLeft size={16} color="#94a3b8" />
              <Text className="ml-1 text-xs font-medium text-slate-500">Danh sách hợp đồng</Text>
            </Pressable>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-2">
                <Text className="text-lg font-bold leading-snug tracking-tight text-slate-900">Người ký hợp đồng</Text>
                <Text className="mt-0.5 text-xs text-slate-500">
                  {contract.code} · {contract.title}
                </Text>
              </View>
              <StatusBadge status={contract.status} />
            </View>
          </View>
          <ContractTabs active="signers" contractId={id} variant="soft" />
        </View>
      }
      contentClassName="px-4 py-4 gap-4 pb-8">
      <View className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <Text className="text-sm font-semibold text-slate-900">Danh sách người ký</Text>
        <Text className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
          Theo dõi tiến độ, gửi lại lời mời và quản lý những người tham gia ký.
        </Text>
        {signers.length > 0 ? (
          <View className="mt-3 gap-2">
            {signers.map((signer) => (
              <View key={signer.email} className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                <Text className="text-xs font-semibold text-slate-800">{signer.name}</Text>
                <Text className="text-[11px] text-slate-500">{signer.email}</Text>
                {signer.role ? <Text className="text-[11px] text-slate-400">{signer.role}</Text> : null}
              </View>
            ))}
          </View>
        ) : null}
        <View className="mt-3 items-stretch gap-1.5 border-t border-slate-100 pt-3">
          <Pressable
            disabled={!canStart}
            className={`flex-row items-center justify-center rounded-lg px-4 py-2 ${canStart ? 'bg-brand active:opacity-80' : 'bg-blue-300 opacity-80'}`}>
            <Send size={14} color="#fff" />
            <Text className="ml-1.5 text-xs font-medium text-white">Bắt đầu ký</Text>
          </Pressable>
          {!canStart ? (
            <Text className="text-center text-[10px] italic text-slate-400">
              Cần thêm ít nhất một người ký trước khi bắt đầu.
            </Text>
          ) : null}
        </View>
      </View>

      <View className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
        <View className="flex-row items-start gap-2.5">
          <View className="mt-0.5">
            <Info size={16} color="#2563eb" />
          </View>
          <View className="flex-1">
            <Text className="mb-0.5 text-xs font-semibold text-slate-900">Người tạo và người ký là hai vai trò riêng</Text>
            <Text className="text-[11px] leading-normal text-slate-600">
              Người tạo tài liệu không tự động trở thành người ký. Nếu bạn cần ký, hãy thêm chính mình trước khi mở quy
              trình ký.
            </Text>
            <Pressable
              onPress={addSelf}
              className="mt-2.5 flex-row items-center self-start rounded-lg border border-slate-300 bg-white px-3 py-1.5 active:bg-slate-50">
              <UserPlus size={14} color="#64748b" />
              <Text className="ml-1 text-xs font-medium text-slate-700">+ Tôi cũng là người ký</Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View className="gap-2.5">
        <View className="flex-row items-start gap-3 rounded-xl border border-emerald-200 bg-white p-3 shadow-sm">
          <View className="mt-0.5 h-5 w-5 items-center justify-center rounded-full bg-emerald-100">
            <Check size={14} color="#059669" />
          </View>
          <View className="flex-1">
            <Text className="text-xs font-semibold text-slate-800">Tài liệu</Text>
            <Text className="text-[11px] leading-snug text-slate-500">Tài liệu đã đáp ứng điều kiện để mở ký.</Text>
          </View>
        </View>
        <View
          className={`flex-row items-start gap-3 rounded-xl border bg-white p-3 shadow-sm ${canStart ? 'border-emerald-200' : 'border-amber-200'}`}>
          {canStart ? (
            <View className="mt-0.5 h-5 w-5 items-center justify-center rounded-full bg-emerald-100">
              <Check size={14} color="#059669" />
            </View>
          ) : (
            <View className="mt-0.5 h-5 w-5 items-center justify-center rounded-full border-2 border-dashed border-amber-500">
              <View className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            </View>
          )}
          <View className="flex-1">
            <Text className="text-xs font-semibold text-slate-800">Người ký</Text>
            <Text className="text-[11px] leading-snug text-slate-500">
              {canStart ? 'Đã có người ký trong danh sách.' : 'Thêm ít nhất một người ký vào danh sách.'}
            </Text>
          </View>
        </View>
      </View>

      <View className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <Text className="text-xs font-bold tracking-tight text-slate-900">Thêm người ký</Text>
        <Text className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
          Nếu email đã có tài khoản, người đó nhận lượt ký trực tiếp. Nếu chưa, bạn sẽ nhận một liên kết mời dành cho
          khách.
        </Text>
        <View className="mt-3.5 gap-3">
          <Field label="Họ tên" required placeholder="Nguyễn Văn A" value={name} onChangeText={setName} inputClassName="rounded-lg py-2" />
          <Field
            label="Email"
            required
            placeholder="signer@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            inputClassName="rounded-lg py-2"
          />
          <Field
            label="Vai trò ký"
            placeholder="Đại diện pháp luật"
            value={role}
            onChangeText={setRole}
            hint="Không bắt buộc"
            inputClassName="rounded-lg py-2"
          />
          <Pressable
            onPress={addSigner}
            className="mt-1 flex-row items-center justify-center rounded-lg bg-brand px-4 py-2.5 shadow-sm active:opacity-80">
            <UserPlus size={16} color="#fff" />
            <Text className="ml-1.5 text-xs font-medium text-white">+ Thêm người ký</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

