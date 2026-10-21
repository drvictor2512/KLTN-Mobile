import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as DocumentPicker from 'expo-document-picker';
import { ChevronLeft, CloudUpload, FileCheck2, FileText, X } from 'lucide-react-native';
import Toast from 'react-native-toast-message';

import { ContractTabs } from '@/components/contracthub/headers';
import { Card, Field, PageTitle, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { ContractCreationSteps } from './contract-creation-steps';
import { createContractVersion, getContract, validateDocument } from '@/lib/contracts/api';
import { getContractErrorMessage } from '@/lib/contracts/contract-error-message';
import { useContractResource } from '@/lib/contracts/use-contract-resource';
import { replace } from '@/lib/navigate';

export function ContractVersionFormScreen({ contractId }: { contractId: string }) {
  const resource = useContractResource(useCallback(() => getContract(contractId), [contractId]));
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset>();
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [fileError, setFileError] = useState('');
  const [busy, setBusy] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [progress, setProgress] = useState<number>();
  const submitting = useRef(false);
  const picking = useRef(false);
  const mounted = useRef(true);
  const focused = useRef(false);
  const completedTo = useRef<string | undefined>(undefined);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  useFocusEffect(useCallback(() => {
    focused.current = true;
    if (completedTo.current) {
      const destination = completedTo.current;
      completedTo.current = undefined;
      replace(destination);
    }
    return () => { focused.current = false; };
  }, []));
  const pick = async () => {
    if (submitting.current || picking.current) return;
    picking.current = true; setChoosing(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/png', 'image/jpeg'],
        copyToCacheDirectory: true, multiple: false,
      });
      if (!mounted.current || result.canceled) return;
      const selected = result.assets[0];
      validateDocument(selected);
      setFile(selected); setFileError(''); setError('');
    } catch (cause) {
      if (mounted.current) { setFile(undefined); setFileError(getContractErrorMessage(cause)); }
    } finally {
      picking.current = false;
      if (mounted.current) setChoosing(false);
    }
  };
  const submit = async () => {
    if (submitting.current || picking.current || completedTo.current) return;
    if (!file) { setFileError('Vui lòng chọn một tệp.'); return; }
    const contract = resource.data;
    if (!contract || contract.archivedAt || contract.status !== 'DRAFT') {
      setError('Chỉ hợp đồng bản nháp mới có thể nhận thêm phiên bản.'); return;
    }
    const initial = contract.versionCount === 0;
    try { validateDocument(file); }
    catch (cause) { setFileError(getContractErrorMessage(cause)); return; }
    if (!initial && note.trim().length > 1000) { setError('Ghi chú thay đổi không được vượt quá 1000 ký tự.'); return; }
    submitting.current = true;
    setBusy(true); setProgress(undefined); setError(''); setFileError('');
    try {
      const version = await createContractVersion(contractId, file, initial ? '' : note, value => {
        if (mounted.current) setProgress(value);
      });
      if (!mounted.current) return;
      setFile(undefined); setNote('');
      const destination = initial ? '/contracts/' + contractId : '/contracts/' + contractId + '/versions/' + version.id;
      Toast.show({ type: 'success', text1: initial ? 'Đã tạo hợp đồng và tải tài liệu lên.' : 'Đã tạo phiên bản ' + version.versionNumber + '.' });
      if (focused.current) replace(destination);
      else completedTo.current = destination;
    } catch (cause) {
      if (mounted.current) setError(getContractErrorMessage(cause));
    } finally {
      submitting.current = false;
      if (mounted.current) { setBusy(false); setProgress(undefined); }
    }
  };
  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} fallback={'/contracts/' + contractId + '/versions'} />;
  const contract = resource.data;
  const initial = contract.versionCount === 0;
  const isDraft = contract.status === 'DRAFT' && !contract.archivedAt;
  const cancelTo = '/contracts/' + contractId + (initial && isDraft ? '' : '/versions');
  const leave = () => { if (!submitting.current && !picking.current) replace(cancelTo); };
  const uploadLabel = progress === undefined ? 'Đang tải lên...' : progress < 100 ? 'Đang tải lên ' + progress + '%' : 'Đang xử lý tài liệu...';
  return <Screen
    header={<View>
      <View className="px-4 py-3">
        <Pressable disabled={busy || choosing} onPress={leave} className="flex-row items-center gap-1 py-1">
          <ChevronLeft size={18} color="#64748b" />
          <Text className="text-xs font-medium text-slate-600">{initial && isDraft ? 'Bản nháp hợp đồng' : 'Danh sách phiên bản'}</Text>
        </Pressable>
      </View>
      <View pointerEvents={busy || choosing ? 'none' : 'auto'}><ContractTabs active="versions" contractId={contractId} /></View>
    </View>}
    footer={isDraft ? <View className="gap-3 border-t border-slate-200 bg-white px-4 py-3">
      <PrimaryButton label={busy ? uploadLabel : initial ? 'Hoàn tất tạo hợp đồng' : 'Tạo phiên bản'} icon={CloudUpload}
        disabled={busy || choosing} onPress={() => void submit()} />
      <SecondaryButton label={initial ? 'Lưu bản nháp, làm sau' : 'Huỷ'} onPress={leave} />
    </View> : undefined}>
    <PageTitle title={!isDraft ? 'Không thể tạo phiên bản' : initial ? 'Tải tài liệu hợp đồng' : 'Tạo phiên bản hợp đồng'}
      description={contract.code + ' · ' + contract.title + (initial && isDraft ? ' · Bước 2/2' : '')} />
    {!isDraft ? <Card className="gap-3">
      <Text className="text-xs text-slate-600">Chỉ hợp đồng còn ở trạng thái bản nháp mới có thể nhận thêm phiên bản.</Text>
      <SecondaryButton label="Danh sách phiên bản" onPress={() => replace('/contracts/' + contractId + '/versions')} />
    </Card> : <>
      {initial ? <>
        <ContractCreationSteps currentStep={2} />
        <Card className="gap-1 border-blue-100 bg-blue-50">
          <Text className="text-xs font-semibold text-slate-900">Bản nháp đã được lưu</Text>
          <Text className="text-xs leading-relaxed text-slate-600">Nếu tải file thất bại, hãy thử lại tại đây; hệ thống không tạo thêm hợp đồng. Bạn cũng có thể quay lại hoàn tất sau.</Text>
        </Card>
      </> : null}
      <Card className="gap-4">
        <Text className="text-sm font-bold text-slate-900">{initial ? 'Tài liệu hợp đồng' : 'Tài liệu phiên bản'}</Text>
        <Text className="text-xs leading-relaxed text-slate-500">Chọn PDF, PNG hoặc JPEG; tối đa 20 MiB. File được lưu nguyên bản, SHA-256 và số phiên bản được cấp tự động.</Text>
        <PrimaryButton label={choosing ? 'Đang chọn tệp...' : file ? 'Chọn tệp khác' : 'Chọn tệp tài liệu'} icon={FileText}
          disabled={busy || choosing} onPress={() => void pick()} />
        {file ? <View className="flex-row items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <FileCheck2 size={20} color="#0052cc" />
          <View className="flex-1 gap-1">
            <Text numberOfLines={2} className="text-xs font-semibold text-slate-800">{file.name}</Text>
            <Text className="text-[11px] text-slate-500">{file.file?.type || file.mimeType || 'Không rõ loại file'} · {((file.file?.size ?? file.size ?? 0) / 1024 / 1024).toFixed(2)} MiB</Text>
          </View>
          <Pressable accessibilityLabel="Bỏ tệp đã chọn" disabled={busy || choosing} onPress={() => { setFile(undefined); setFileError(''); setError(''); }} className="rounded-lg p-2">
            <X size={16} color="#64748b" />
          </Pressable>
        </View> : null}
        {fileError ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{fileError}</Text> : null}
        {!initial ? <Field label="Ghi chú thay đổi" value={note} onChangeText={setNote} maxLength={1000}
          hint="Không bắt buộc, tối đa 1000 ký tự." placeholder="Mô tả nội dung thay đổi của phiên bản này" multiline readOnly={busy} /> : null}
        {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
      </Card>
    </>}
  </Screen>;
}

