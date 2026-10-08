import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Building2, ChevronLeft, FileText, User } from 'lucide-react-native';

import { Field, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { useAuth } from '@/lib/auth/auth-context';
import { getInitials } from '@/lib/auth/user-display';
import { createPartner, getPartner, updatePartner } from '@/lib/partners/api';
import { getPartnerErrorMessage, partnerSchema, toCreatePartnerPayload, toUpdatePartnerPayload, type PartnerFormValues } from '@/lib/partners/form-utils';
import { usePartnerResource } from '@/lib/partners/use-partner-resource';
import { PartnerApiState } from '@/components/partners/partner-api-state';
import { goBack, replace } from '@/lib/navigate';

function CardHeader({ icon: Icon, title, description }: { icon: typeof User; title: string; description: string }) {
  return (
    <View className="mb-3 flex-row items-start gap-3">
      <View className="h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-blue-50">
        <Icon size={20} color="#0052cc" />
      </View>
      <View className="flex-1">
        <Text className="text-sm font-semibold text-slate-900">{title}</Text>
        <Text className="mt-0.5 text-[11px] leading-snug text-slate-500">{description}</Text>
      </View>
    </View>
  );
}

export function PartnerFormScreen({ partnerId }: { partnerId?: string }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const { user } = useAuth();
  const editing = Boolean(partnerId);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof PartnerFormValues, string>>>({});
  const submitting = useRef(false);
  const mounted = useRef(true);
  const resource = usePartnerResource(useCallback((signal: AbortSignal) =>
    partnerId ? getPartner(partnerId, signal) : Promise.resolve(null), [partnerId]));
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useEffect(() => {
    if (!resource.data) return;
    setName(resource.data.name);
    setEmail(resource.data.email ?? '');
    setPhone(resource.data.phone ?? '');
    setAddress(resource.data.address ?? '');
  }, [resource.data]);
  const cancelTo = partnerId ? '/partners/' + partnerId : '/partners';
  const back = () => { if (!submitting.current) goBack(cancelTo); };
  const submit = async () => {
    if (submitting.current) return;
    setError(''); setNotice(''); setFieldErrors({});
    const parsed = partnerSchema.safeParse({ name, email, phone, address });
    if (!parsed.success) {
      const errors: Partial<Record<keyof PartnerFormValues, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof PartnerFormValues;
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors); return;
    }
    if (editing && !resource.data) return;
    submitting.current = true; setSaving(true);
    try {
      if (partnerId && resource.data) {
        const payload = toUpdatePartnerPayload(parsed.data, resource.data);
        if (!payload) { setNotice('Không có thông tin đối tác nào thay đổi.'); return; }
        const updated = await updatePartner(partnerId, payload);
        if (mounted.current) replace('/partners/' + updated.id);
      } else {
        const created = await createPartner(toCreatePartnerPayload(parsed.data));
        if (mounted.current) replace('/partners/' + created.id);
      }
    } catch (cause) {
      if (mounted.current) setError(getPartnerErrorMessage(cause));
    } finally {
      submitting.current = false;
      if (mounted.current) setSaving(false);
    }
  };
  if (editing && !resource.data) return <PartnerApiState error={resource.error} retry={resource.retry} fallback={cancelTo} />;

  return (
    <Screen
      header={
        <View className="flex-row items-center justify-between border-b border-slate-200/80 bg-white px-4 py-3">
          <Pressable onPress={back} className="flex-row items-center active:opacity-70">
            <ChevronLeft size={16} color="#64748b" />
            <Text className="ml-1 text-xs font-medium text-slate-600">{editing ? 'Chi tiết đối tác' : 'Danh sách đối tác'}</Text>
          </Pressable>
          <View className="flex-row items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5">
            <View className="h-6 w-6 items-center justify-center rounded-full bg-brand">
              <Text className="text-[10px] font-bold text-white">{getInitials(user?.fullName ?? '')}</Text>
            </View>
            <Text numberOfLines={1} className="max-w-[65px] text-xs font-medium text-slate-700">
              {user?.fullName ?? ''}
            </Text>
          </View>
        </View>
      }
      footer={
        <View className="flex-row items-center gap-3 border-t border-slate-200/80 bg-white px-4 pt-3">
          <SecondaryButton label="Huỷ" onPress={back} className="w-1/3 rounded-xl px-3" />
          <Pressable
            disabled={saving || name.trim().length === 0}
            onPress={() => void submit()}
            className={`flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 shadow-sm active:opacity-80 ${saving || name.trim().length === 0 ? 'opacity-60' : ''}`}>
            <FileText size={16} color="#fff" />
            <Text className="text-xs font-semibold text-white">{saving ? 'Đang lưu...' : editing ? 'Lưu thay đổi' : 'Tạo đối tác'}</Text>
          </Pressable>
        </View>
      }
      contentClassName="px-4 pt-4 pb-6 gap-4">
      <View>
        <Text className="mb-1 text-xl font-bold tracking-tight text-slate-900">{editing ? 'Chỉnh sửa đối tác' : 'Thêm đối tác'}</Text>
        <Text className="text-[12px] leading-relaxed text-slate-500">
          {editing ? 'Các trường liên hệ để trống sẽ được xoá khỏi hồ sơ đối tác.' : 'Chỉ tên đối tác là bắt buộc. Thông tin liên hệ có thể bổ sung sau.'}
        </Text>
      </View>

      {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
      {notice ? <Text className="text-xs text-slate-500">{notice}</Text> : null}
      <View className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <CardHeader
          icon={Building2}
          title="Thông tin chính"
          description="Tên này sẽ xuất hiện trong danh sách và khi liên kết với hợp đồng."
        />
        <Field label="Tên đối tác" required readOnly={saving} maxLength={255} hint={fieldErrors.name} placeholder="Công ty TNHH Ví dụ" value={name} onChangeText={setName} inputClassName="px-3.5" />
      </View>

      <View className="gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
        <CardHeader
          icon={User}
          title="Liên hệ"
          description="Thông tin liên hệ không bắt buộc và có thể cập nhật bất cứ lúc nào."
        />
        <Field
          label="Email"
          readOnly={saving}
          maxLength={320}
          placeholder="contact@example.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          hint={fieldErrors.email ?? 'Không bắt buộc'}
          inputClassName="px-3.5"
        />
        <Field
          label="Số điện thoại"
          readOnly={saving}
          maxLength={30}
          placeholder="+84901234567"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          hint={fieldErrors.phone ?? 'Không bắt buộc'}
          inputClassName="px-3.5"
        />
        <Field
          label="Địa chỉ"
          readOnly={saving}
          placeholder="Địa chỉ liên hệ của đối tác"
          value={address}
          onChangeText={setAddress}
          multiline
          numberOfLines={3}
          maxLength={500}
          textAlignVertical="top"
          hint={fieldErrors.address ?? 'Không bắt buộc, tối đa 500 ký tự'}
          inputClassName="h-20 px-3.5"
        />
      </View>
    </Screen>
  );
}

