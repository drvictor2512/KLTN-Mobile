import { useCallback, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { CloudUpload, FileText } from 'lucide-react-native';
import { BackBar, ContractTabs } from '@/components/contracthub/headers';
import { Card, Field, PageTitle, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { createContractVersion, getContract, validateDocument } from '@/lib/contracts/api';
import { errorMessage, useContractResource } from '@/lib/contracts/use-contract-resource';
import { replace } from '@/lib/navigate';

export default function CreateVersionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useContractResource(useCallback(() => getContract(id), [id]));
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const picking = useRef(false);
  const pick = async () => {
    if (submitting.current || picking.current) return;
    picking.current = true;
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/png', 'image/jpeg'], copyToCacheDirectory: true, multiple: false,
      });
      if (result.canceled) return;
      const selected = result.assets[0];
      validateDocument(selected);
      setFile(selected); setError('');
    } catch (cause) { setError(errorMessage(cause)); }
    finally { picking.current = false; }
  };
  const submit = async () => {
    if (submitting.current) return;
    if (!file) { setError('Vui lòng chọn một tệp.'); return; }
    if (!resource.data || resource.data.status !== 'DRAFT') { setError('Chỉ bản nháp được thêm phiên bản.'); return; }
    submitting.current = true; setBusy(true); setError('');
    try {
      const version = await createContractVersion(id, file, note);
      replace(resource.data.versionCount === 0 ? '/contracts/' + id : '/contracts/' + id + '/versions/' + version.id);
    } catch (cause) { setError(errorMessage(cause)); }
    finally { submitting.current = false; setBusy(false); }
  };
  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} fallback={'/contracts/' + id + '/versions'} />;
  const initial = resource.data.versionCount === 0;
  const cancelTo = '/contracts/' + id + (initial ? '' : '/versions');
  return <Screen header={<View><View className="px-4 py-3"><BackBar label="Bản nháp hợp đồng" fallback={cancelTo} /></View><ContractTabs active="versions" contractId={id} /></View>}
    footer={<View className="flex-row gap-3 border-t border-slate-200 px-4 py-3">
      <SecondaryButton label={initial ? 'Lưu bản nháp, làm sau' : 'Huỷ'} onPress={() => { if (!busy) replace(cancelTo); }} />
      {resource.data.status === 'DRAFT' ? <PrimaryButton className="flex-1" label={busy ? 'Đang tải lên...' : initial ? 'Hoàn tất' : 'Tạo phiên bản'} icon={CloudUpload} disabled={busy} onPress={() => void submit()} /> : null}
    </View>}>
    <PageTitle title={initial ? 'Tải tài liệu hợp đồng' : 'Tạo phiên bản hợp đồng'} description={resource.data.code + ' · ' + resource.data.title + (initial ? ' · Bước 2/2' : '')} />
    {resource.data.status !== 'DRAFT' ? <Text className="text-xs text-rose-600">Chỉ hợp đồng bản nháp mới có thể nhận thêm phiên bản.</Text> : <Card className="gap-4">
      {initial ? <Text className="text-xs text-slate-600">Bản nháp đã được lưu. Nếu upload thất bại, hãy thử lại tại đây.</Text> : null}
      <Text className="text-sm font-bold text-slate-900">Tài liệu phiên bản</Text>
      <Text className="text-xs text-slate-500">PDF, PNG hoặc JPEG; tối đa 20 MiB.</Text>
      <PrimaryButton label={file?.name ?? 'Chọn tệp tài liệu'} icon={FileText} disabled={busy} onPress={() => void pick()} />
      {file ? <Text className="text-xs text-slate-500">{((file.file?.size ?? file.size ?? 0) / 1024 / 1024).toFixed(2)} MiB</Text> : null}
      {!initial ? <Field label="Ghi chú thay đổi" value={note} onChangeText={setNote} maxLength={1000} multiline readOnly={busy} /> : null}
      {error ? <Text className="text-xs text-rose-600">{error}</Text> : null}
    </Card>}
  </Screen>;
}

