import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Building2, CalendarDays, ChevronLeft, CloudUpload, FileText, Save } from 'lucide-react-native';

import { Field, Screen, SecondaryButton, SelectField } from '@/components/contracthub/ui';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { createContract, getContract, listContractPartners, updateContract } from '@/lib/contracts/api';
import type { Partner, UpdateContractPayload } from '@/lib/contracts/types';
import { useContractResource, errorMessage } from '@/lib/contracts/use-contract-resource';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { useAuth } from '@/lib/auth/auth-context';
import { getInitials } from '@/lib/auth/user-display';
import { goBack, replace } from '@/lib/navigate';

function GroupHeader({ icon: Icon, title, description }: { icon: typeof FileText; title: string; description: string }) {
  return (
    <View className="flex-row items-start gap-2.5 pb-0.5">
      <View className="mt-0.5 h-6 w-6 items-center justify-center rounded-md bg-blue-100/90">
        <Icon size={14} color="#0052cc" />
      </View>
      <View className="flex-1">
        <Text className="text-xs font-bold text-slate-800">{title}</Text>
        <Text className="text-[11px] leading-tight text-slate-500">{description}</Text>
      </View>
    </View>
  );
}

const inputClass = 'rounded-lg py-2 font-medium';

export default function CreateContractScreen() {
  const [code, setCode] = useState('');
  const [partner, setPartner] = useState('Chưa chọn');
  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { user } = useAuth();
  const editing = Boolean(id);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [partnerError, setPartnerError] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);
  const resource = useContractResource(useCallback(() => id ? getContract(id) : Promise.resolve(null), [id]));
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    setPartnerError('');
    void listContractPartners(controller.signal).then(values => {
      if (controller.signal.aborted) return;
      setPartners(values);
    }).catch(cause => { if (!controller.signal.aborted) setPartnerError(errorMessage(cause)); });
    return () => controller.abort();
  }, []));
  useEffect(() => {
    const contract = resource.data;
    if (!contract) return;
    setCode(contract.code); setName(contract.title);
    setStartDate(contract.effectiveDate?.slice(0, 10) ?? '');
    setEndDate(contract.expiryDate?.slice(0, 10) ?? '');
    setPartner(contract.partner ? contract.partner.name + ' · ' + contract.partner.id : 'Chưa chọn');
  }, [resource.data]);
  const partnerItems = resource.data?.partner && !partners.some(item => item.id === resource.data?.partnerId)
    ? [resource.data.partner, ...partners] : partners;
  const partnerOptions = ['Chưa chọn', ...partnerItems.map(item => item.name + ' · ' + item.id)];
  const cancelTo = id ? '/contracts/' + id : '/contracts';
  const submit = async () => {
    if (savingRef.current) return;
    setError('');
    const title = name.trim(), normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode || normalizedCode.length > 100 || title.length < 2 || title.length > 500) {
      setError('Mã hợp đồng bắt buộc, tối đa 100 ký tự; tên từ 2 đến 500 ký tự.'); return;
    }
    for (const value of [startDate, endDate]) {
      if (value && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value)) || new Date(value).toISOString().slice(0, 10) !== value)) {
        setError('Ngày phải hợp lệ và có định dạng YYYY-MM-DD.'); return;
      }
    }
    if (startDate && endDate && endDate < startDate) { setError('Ngày hết hạn phải từ ngày hiệu lực trở đi.'); return; }
    savingRef.current = true; setSaving(true);
    const partnerId = partnerItems.find(item => item.name + ' · ' + item.id === partner)?.id;
    try {
      if (editing && resource.data) {
        const current = resource.data;
        if (current.status !== 'DRAFT') throw new Error('Chỉ có thể sửa hợp đồng bản nháp.');
        const payload: UpdateContractPayload = {};
        if (title !== current.title) payload.title = title;
        if ((partnerId ?? null) !== current.partnerId) payload.partnerId = partnerId ?? null;
        if (startDate !== (current.effectiveDate?.slice(0, 10) ?? '')) payload.effectiveDate = startDate || null;
        if (endDate !== (current.expiryDate?.slice(0, 10) ?? '')) payload.expiryDate = endDate || null;
        if (!Object.keys(payload).length) { setError('Không có thông tin nào thay đổi.'); return; }
        await updateContract(current.id, payload);
        replace('/contracts/' + current.id);
      } else {
        const created = await createContract({
          code: normalizedCode, title,
          ...(partnerId ? { partnerId } : {}),
          ...(startDate ? { effectiveDate: startDate } : {}),
          ...(endDate ? { expiryDate: endDate } : {}),
        });
        replace('/contracts/' + created.id + '/versions/new');
      }
    } catch (cause) { setError(errorMessage(cause)); }
    finally { savingRef.current = false; setSaving(false); }
  };
  if (editing && !resource.data) return <ContractApiState error={resource.error} retry={resource.retry} fallback={cancelTo} />;
  if (editing && resource.data?.status !== 'DRAFT') return <ContractApiState error="Chỉ có thể sửa hợp đồng bản nháp." retry={resource.retry} fallback={cancelTo} />;


  return (
    <Screen
      header={
        <View className="flex-row items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
          <Pressable onPress={() => goBack(cancelTo)} className="flex-row items-center py-1 active:opacity-70">
            <ChevronLeft size={16} color="#475569" />
            <Text className="ml-1 text-xs font-medium text-slate-600">Danh sách</Text>
          </Pressable>
          <View className="flex-row items-center gap-1.5">
            <View className="h-5 w-5 items-center justify-center rounded bg-brand">
              <Text className="text-[11px] font-bold text-white">C</Text>
            </View>
            <Text className="text-xs font-semibold tracking-tight text-slate-900">ContractHub</Text>
          </View>
          <View className="h-7 w-7 items-center justify-center rounded-full bg-brand shadow-sm">
            <Text className="text-xs font-semibold text-white">{getInitials(user?.fullName ?? '')}</Text>
          </View>
        </View>
      }
      footer={
        <View className="flex-row items-center gap-2.5 border-t border-slate-200 bg-white px-4 py-3">
          <SecondaryButton label="Huỷ" onPress={() => goBack(cancelTo)} className="w-24 px-0" />
          <Pressable
            disabled={saving}
            onPress={() => void submit()}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-brand px-3 py-2.5 shadow-sm active:opacity-80">
            <Save size={14} color="#fff" />
            <Text numberOfLines={1} className="text-xs font-semibold text-white">
              {saving ? 'Đang lưu...' : editing ? 'Lưu thay đổi' : 'Lưu bản nháp và tiếp tục'}
            </Text>
          </Pressable>
        </View>
      }
      contentClassName="px-4 py-4 gap-4">
      <View>
        <Text className="text-xl font-bold tracking-tight text-slate-900">{editing ? 'Chỉnh sửa hợp đồng' : 'Tạo hợp đồng'}</Text>
        <Text className="mt-1 text-[12.5px] leading-snug text-slate-500">
          Hoàn tất hai bước để tạo hợp đồng có tài liệu: nhập thông tin, rồi tải file lên.
        </Text>
      </View>

      {!editing ? <View className="flex-row gap-2">
        <View className="flex-1 flex-row items-center gap-2.5 rounded-xl border-2 border-brand-500 bg-brand-50 p-2.5 shadow-sm">
          <View className="h-7 w-7 items-center justify-center rounded-lg bg-brand-100">
            <FileText size={16} color="#1b6bf2" />
          </View>
          <View className="flex-1">
            <Text className="text-[10px] font-medium uppercase tracking-wider text-brand-500">Bước 1/2</Text>
            <Text numberOfLines={1} className="text-xs font-semibold text-slate-900">Thông tin</Text>
          </View>
        </View>
        <View className="flex-1 flex-row items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-2.5 opacity-65">
          <View className="h-7 w-7 items-center justify-center rounded-lg bg-slate-100">
            <CloudUpload size={16} color="#64748b" />
          </View>
          <View className="flex-1">
            <Text className="text-[10px] font-medium uppercase tracking-wider text-slate-500">Bước 2/2</Text>
            <Text numberOfLines={1} className="text-xs font-semibold text-slate-600">Tải tài liệu</Text>
          </View>
        </View>
      </View> : null}
      {error ? <Text className="text-xs text-rose-600">{error}</Text> : null}
      {partnerError ? <Text className="text-xs text-rose-600">{partnerError}</Text> : null}

      <View className="gap-4 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-sm">
        <View className="border-b border-slate-100 pb-3">
          <Text className="text-sm font-bold text-slate-900">Thông tin hợp đồng</Text>
          <Text className="mt-0.5 text-[11.5px] text-slate-500">
            Thông tin này được lưu dưới dạng bản nháp. Bước tiếp theo sẽ yêu cầu tải tài liệu hợp đồng.
          </Text>
        </View>

        <View className="gap-3 rounded-xl border border-slate-200/60 bg-slate-50/80 p-3">
          <GroupHeader
            icon={Building2}
            title="Thông tin chính"
            description="Thông tin giúp nhận diện và tìm kiếm hợp đồng trong không gian làm việc."
          />
          <Field
            label="Mã hợp đồng"
            readOnly={editing || saving}
            value={code}
            onChangeText={(text) => setCode(text.toUpperCase())}
            autoCapitalize="characters"
            hint="Mã được chuẩn hoá thành chữ hoa và không thể sửa sau khi tạo."
            inputClassName={inputClass}
          />
          <View>
            <Text className="mb-1 text-xs font-semibold text-slate-700">Đối tác</Text>
            <SelectField options={partnerOptions} value={partner} onChange={setPartner} />
            <Text className="mt-1 text-[10px] text-slate-400">Không bắt buộc. Hiển thị tối đa 100 đối tác gần nhất.</Text>
          </View>
          <Field
            label="Tên hợp đồng"
            value={name}
            onChangeText={setName}
            placeholder="Hợp đồng cung cấp dịch vụ"
            inputClassName={inputClass}
          />
        </View>

        <View className="gap-3 rounded-xl border border-slate-200/60 bg-slate-50/80 p-3">
          <GroupHeader
            icon={CalendarDays}
            title="Thời hạn hợp đồng"
            description="Có thể bổ sung sau; ngày hết hạn phải sau hoặc trùng ngày hiệu lực."
          />
          <Field
            label="Ngày hiệu lực"
            value={startDate}
            onChangeText={setStartDate}
            placeholder="YYYY-MM-DD"
            hint="Không bắt buộc"
            inputClassName={inputClass}
            right={<CalendarDays size={14} color="#94a3b8" />}
          />
          <Field
            label="Ngày hết hạn"
            value={endDate}
            onChangeText={setEndDate}
            placeholder="YYYY-MM-DD"
            hint="Không bắt buộc"
            inputClassName={inputClass}
            right={<CalendarDays size={14} color="#94a3b8" />}
          />
        </View>
      </View>
    </Screen>
  );
}

