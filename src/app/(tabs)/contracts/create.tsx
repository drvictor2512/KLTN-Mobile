import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Building2, CalendarDays, ChevronLeft, FileText, Save } from 'lucide-react-native';

import { Field, Screen, SecondaryButton, SelectField } from '@/components/contracthub/ui';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { createContract, getContract, listContractPartners, updateContract } from '@/lib/contracts/api';
import type { Partner, UpdateContractPayload } from '@/lib/contracts/types';
import { useContractResource, errorMessage } from '@/lib/contracts/use-contract-resource';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { useAuth } from '@/lib/auth/auth-context';
import { getInitials } from '@/lib/auth/user-display';
import { goBack, replace } from '@/lib/navigate';
import { ContractCreationSteps } from '@/components/contracts/contract-creation-steps';
import Toast from 'react-native-toast-message';
import { DatePickerField } from '@/components/contracthub/date-picker-field';
import { ensureContractPartnerSigner, partnerSignerPayload } from '@/lib/signing/partner-signer';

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
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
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
  const selectedPartner = partnerItems.find(item => item.name + ' · ' + item.id === partner);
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
        if (current.status !== 'DRAFT' || current.archivedAt) throw new Error('Chỉ có thể sửa hợp đồng bản nháp.');
        const payload: UpdateContractPayload = {};
        if (title !== current.title) payload.title = title;
        if ((partnerId ?? null) !== current.partnerId) payload.partnerId = partnerId ?? null;
        if (startDate !== (current.effectiveDate?.slice(0, 10) ?? '')) payload.effectiveDate = startDate || null;
        if (endDate !== (current.expiryDate?.slice(0, 10) ?? '')) payload.expiryDate = endDate || null;
        if (!Object.keys(payload).length) { setError('Không có thông tin nào thay đổi.'); return; }
        await updateContract(current.id, payload);
        if (mounted.current) replace('/contracts/' + current.id);
      } else {
        const created = await createContract({
          code: normalizedCode, title,
          ...(partnerId ? { partnerId } : {}),
          ...(startDate ? { effectiveDate: startDate } : {}),
          ...(endDate ? { expiryDate: endDate } : {}),
        });
        let partnerWarning = '';
        if (selectedPartner) {
          if (partnerSignerPayload(selectedPartner).success) {
            try { await ensureContractPartnerSigner(created.id, selectedPartner); }
            catch { partnerWarning = 'Chưa thêm được đối tác vào người ký. Bạn có thể thử lại ở màn Người ký.'; }
          } else partnerWarning = 'Đối tác chưa có tên/email hợp lệ. Bổ sung thông tin hoặc thêm người ký thủ công.';
        }
        if (mounted.current) {
          Toast.show({ type: partnerWarning ? 'info' : 'success', text1: 'Đã lưu bản nháp. Tiếp tục tải tài liệu.', ...(partnerWarning ? { text2: partnerWarning } : {}) });
          replace('/contracts/' + created.id + '/versions/new');
        }
      }
    } catch (cause) { if (mounted.current) setError(errorMessage(cause)); }
    finally { savingRef.current = false; if (mounted.current) setSaving(false); }
  };
  if (editing && !resource.data) return <ContractApiState error={resource.error} retry={resource.retry} fallback={cancelTo} />;
  if (editing && (resource.data?.status !== 'DRAFT' || resource.data.archivedAt)) return <ContractApiState error="Chỉ có thể sửa hợp đồng bản nháp." retry={resource.retry} fallback={cancelTo} />;


  return (
    <Screen
      header={
        <View className="flex-row items-center justify-between border-b border-slate-200 bg-white px-4 py-2.5">
          <Pressable onPress={() => { if (!savingRef.current) goBack(cancelTo); }} className="flex-row items-center py-1 active:opacity-70">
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
          <SecondaryButton label="Huỷ" onPress={() => { if (!savingRef.current) goBack(cancelTo); }} className="w-24 px-0" />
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

      {!editing ? <ContractCreationSteps currentStep={1} /> : null}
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
            <View pointerEvents={saving ? 'none' : 'auto'}><SelectField options={partnerOptions} value={partner} onChange={setPartner} /></View>
            <Text className="mt-1 text-[10px] text-slate-400">Không bắt buộc. Hiển thị tối đa 100 đối tác gần nhất.</Text>
            {!editing && selectedPartner ? <Text className="mt-1 text-[11px] text-slate-500">{partnerSignerPayload(selectedPartner).success ? 'Đối tác này sẽ tự động được thêm vào người ký khi lưu bản nháp.' : 'Đối tác cần có tên và email hợp lệ để tự động thêm vào người ký. Bạn vẫn có thể thêm người ký thủ công sau.'}</Text> : null}
          </View>
          <Field
            label="Tên hợp đồng"
            readOnly={saving}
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
          <DatePickerField
            label="Ngày hiệu lực"
            value={startDate}
            onChange={setStartDate}
            disabled={saving}
          />
          <DatePickerField
            label="Ngày hết hạn"
            value={endDate}
            onChange={setEndDate}
            minimumDate={startDate || undefined}
            disabled={saving}
          />
        </View>
      </View>
    </Screen>
  );
}

