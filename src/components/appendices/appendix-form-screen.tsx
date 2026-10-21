import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { FileUp, Save } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { router, type Href } from 'expo-router';
import Toast from 'react-native-toast-message';
import { BackBar } from '@/components/contracthub/headers';
import { Card, Field, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { createAppendix, getAppendix, updateAppendix } from '@/lib/appendices/api';
import { appendixChangesDisabledReason, appendixError, toCreateAppendixPayload, toUpdateAppendixPayload } from '@/lib/appendices/utils';
import { useAppendixResource } from '@/lib/appendices/use-appendix-resource';
import { getContract, openDocument, validateDocument } from '@/lib/contracts/api';
import type { Appendix } from '@/lib/appendices/types';
import type { Contract } from '@/lib/contracts/types';
import { replace } from '@/lib/navigate';

export function AppendixFormScreen({ contractId, appendixId }: { contractId: string; appendixId?: string }) {
  const resource = useAppendixResource(useCallback(async (signal: AbortSignal) => {
    const [contract, appendix] = await Promise.all([getContract(contractId), appendixId ? getAppendix(appendixId, signal) : Promise.resolve(undefined)]);
    if (appendix && appendix.contractId !== contract.id) throw new Error('Phụ lục không thuộc hợp đồng này.');
    return { contract, appendix };
  }, [contractId, appendixId]));
  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} />;
  const { contract, appendix } = resource.data;
  const disabledReason = (appendix?.archivedAt ? 'Hồ sơ đang lưu trữ. Hãy khôi phục trước khi thay đổi.' : appendixChangesDisabledReason(contract.status, contract.archivedAt)) ?? (appendix && appendix.status !== 'DRAFT' ? 'Chỉ phụ lục bản nháp mới có thể chỉnh sửa.' : undefined);
  if (disabledReason) return <Screen header={<BackBar label="Phụ lục hợp đồng" fallback={'/contracts/' + contractId + '/appendix'} />}>
    <Card><Text className="text-xs text-amber-700">{disabledReason}</Text><SecondaryButton label="Quay lại phụ lục" onPress={() => replace('/contracts/' + contractId + '/appendix')} /></Card>
  </Screen>;
  return <AppendixEditor key={appendix?.id ?? contract.id} contract={contract} appendix={appendix} />;
}
function AppendixEditor({ contract, appendix }: { contract: Contract; appendix?: Appendix }) {
  const [code, setCode] = useState(appendix?.code ?? '');
  const [title, setTitle] = useState(appendix?.title ?? '');
  const [effectiveDate, setEffectiveDate] = useState(appendix?.effectiveDate?.slice(0, 10) ?? '');
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [progress, setProgress] = useState<number>();
  const [error, setError] = useState('');
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const cancelPath = appendix ? '/contracts/' + contract.id + '/appendices/' + appendix.id : '/contracts/' + contract.id + '/appendix';
  const cancel = () => { if (!lock.current) router.dismissTo(cancelPath as Href); };
  const pick = async () => {
    if (lock.current) return;
    lock.current = true; setPicking(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/png', 'image/jpeg'], copyToCacheDirectory: true, multiple: false });
      if (!mounted.current || result.canceled) return;
      validateDocument(result.assets[0]); setFile(result.assets[0]); setError('');
    } catch (cause) { if (mounted.current) setError(appendixError(cause)); }
    finally { lock.current = false; if (mounted.current) setPicking(false); }
  };
  const openCurrent = async () => {
    if (!appendix || lock.current) return;
    try { await openDocument(appendix.fileUrl); } catch (cause) { if (mounted.current) setError(appendixError(cause)); }
  };
  const save = async () => {
    if (lock.current) return;
    const disabledReason = appendixChangesDisabledReason(contract.status);
    if (disabledReason || (appendix && appendix.status !== 'DRAFT')) { setError(disabledReason ?? 'Chỉ phụ lục bản nháp mới có thể chỉnh sửa.'); return; }
    const values = { code, title, effectiveDate, file };
    let payload;
    try {
      if (file) validateDocument(file);
      payload = appendix ? toUpdateAppendixPayload(values, appendix) : toCreateAppendixPayload(values);
    } catch (cause) { setError(appendixError(cause)); return; }
    if (!payload) { setError(''); Toast.show({ type: 'info', text1: 'Không có thông tin phụ lục nào thay đổi.' }); return; }
    lock.current = true; setBusy(true); setError(''); setProgress(undefined);
    const onProgress = (value: number) => { if (mounted.current) setProgress(value); };
    try {
      const result = appendix ? await updateAppendix(appendix.id, payload, onProgress)
        : await createAppendix(contract.id, payload as import('@/lib/appendices/types').CreateAppendixPayload, onProgress);
      if (!mounted.current) return;
      Toast.show({ type: 'success', text1: appendix ? 'Đã cập nhật phụ lục.' : 'Đã tạo phụ lục.' });
      const detailPath = '/contracts/' + contract.id + '/appendices/' + result.id;
      if (appendix) router.dismissTo(detailPath as Href); else replace(detailPath);
    } catch (cause) { if (mounted.current) setError(appendixError(cause)); }
    finally { lock.current = false; if (mounted.current) { setBusy(false); setProgress(undefined); } }
  };
  return <Screen header={<View className="border-b border-slate-200 bg-white px-4 pb-3 pt-2">
    <View pointerEvents={busy || picking ? 'none' : 'auto'}><BackBar label={appendix ? 'Chi tiết phụ lục' : 'Phụ lục hợp đồng'} fallback={cancelPath} /></View>
    <Text className="mt-3 text-xl font-bold text-slate-900">{appendix ? 'Chỉnh sửa phụ lục' : 'Tạo phụ lục'}</Text><Text className="mt-1 text-xs text-slate-500">{contract.code} · {contract.title}</Text>
  </View>} contentClassName="gap-4 px-4 py-4" footer={<View className="gap-2 border-t border-slate-200 bg-white px-4 py-3">
    <PrimaryButton icon={Save} label={busy ? progress === undefined ? 'Đang lưu...' : 'Đang tải lên ' + progress + '%' : appendix ? 'Lưu thay đổi' : 'Tạo phụ lục'} disabled={busy || picking} onPress={() => void save()} />
    <SecondaryButton label="Huỷ" onPress={cancel} />
  </View>}>
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Thông tin phụ lục</Text>
      <Field label="Mã phụ lục" required value={code} onChangeText={setCode} maxLength={100} autoCapitalize="characters" placeholder="APP-001" hint="Duy nhất trong hợp đồng và được chuẩn hoá thành chữ hoa." readOnly={busy || picking} />
      <Field label="Tên phụ lục" required value={title} onChangeText={setTitle} maxLength={500} placeholder="Phụ lục điều chỉnh phạm vi công việc" readOnly={busy || picking} />
      <Field label="Ngày hiệu lực" value={effectiveDate} onChangeText={setEffectiveDate} maxLength={10} placeholder="YYYY-MM-DD" hint="Không bắt buộc. Để trống khi muốn bỏ ngày hiệu lực." readOnly={busy || picking} />
    </Card>
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Tài liệu phụ lục</Text>
      <Text className="text-xs text-slate-500">{appendix ? 'Giữ file hiện tại hoặc chọn file mới để thay thế.' : 'Bắt buộc chọn tài liệu khi tạo phụ lục.'} PDF, PNG hoặc JPEG; tối đa 20 MiB.</Text>
      {appendix ? <View className="gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"><SecondaryButton label="Mở file hiện tại" onPress={() => void openCurrent()} /><Text selectable className="font-mono text-[11px] text-slate-500">SHA-256: {appendix.fileHash}</Text></View> : null}
      <PrimaryButton icon={FileUp} label={picking ? 'Đang chọn tệp...' : file?.name ?? (appendix ? 'Chọn tệp thay thế' : 'Chọn tệp phụ lục')} disabled={busy || picking} onPress={() => void pick()} />
      {file ? <><Text className="text-[11px] text-slate-500">{((file.file?.size ?? file.size ?? 0) / 1024 / 1024).toFixed(2)} MiB</Text><SecondaryButton label="Bỏ tệp đã chọn" onPress={() => { if (!lock.current) setFile(undefined); }} /></> : null}
    </Card>
  </Screen>;
}
