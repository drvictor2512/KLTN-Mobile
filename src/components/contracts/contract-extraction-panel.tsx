import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Bot, Check, RefreshCw } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { Card, PrimaryButton } from '@/components/contracthub/ui';
import { SigningConfirmation } from '@/components/signing/confirmation-dialog';
import { extractContractVersion } from '@/lib/ai/api';
import { getAiExtractionErrorMessage } from '@/lib/ai/error';
import { readStoredContractExtraction } from '@/lib/ai/parser';
import type { ContractExtractionResponse } from '@/lib/ai/types';
import type { Contract, ContractVersion } from '@/lib/contracts/types';

export function ContractExtractionPanel({ contract, version }: { contract: Contract; version: ContractVersion }) {
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [response, setResponse] = useState<ContractExtractionResponse>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [refreshOpen, setRefreshOpen] = useState(false);
  const lock = useRef(false);
  const active = useRef<AbortController | null>(null);
  const stored = useMemo(() => readStoredContractExtraction(version.extractedData, contract.id, version.id, version.fileHash), [version.extractedData, contract.id, version.id, version.fileHash]);
  const result = response?.contractId === contract.id && response.sourceVersionId === version.id && response.sourceFileHash === version.fileHash ? response : stored;
  const canExtract = contract.status === 'DRAFT';
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false; setBusy(false);
    return () => controller.abort();
  }, [contract.id, version.id, version.fileHash]));
  const extract = async (refresh: boolean) => {
    const controller = active.current;
    if (lock.current || !controller || controller.signal.aborted) return;
    if (!canExtract || version.contractId !== contract.id) { setError('AI chỉ được chạy khi hợp đồng còn là bản nháp và phiên bản thuộc hợp đồng này.'); return; }
    if (!privacyAccepted) { setError('Bạn cần đồng ý gửi file phiên bản này tới Gemini trước khi trích xuất.'); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      const extracted = await extractContractVersion(contract.id, version.id, refresh, controller.signal);
      if (controller.signal.aborted) return;
      if (extracted.sourceFileHash !== version.fileHash) throw new Error('Kết quả AI không khớp SHA-256 của phiên bản đang xem.');
      setResponse(extracted); setRefreshOpen(false);
      Toast.show({ type: 'success', text1: extracted.cached ? 'Đã tải kết quả AI đã lưu.' : 'AI đã trích xuất và lưu kết quả để rà soát.' });
    } catch (cause) {
      if (!controller.signal.aborted) setError(getAiExtractionErrorMessage(cause));
    } finally { if (active.current === controller && !controller.signal.aborted) { lock.current = false; setBusy(false); } }
  };
  return <View className="gap-4">
    <Card className="gap-3">
      <View className="flex-row items-center gap-2"><Bot size={20} color="#0052cc" /><Text className="text-sm font-bold text-slate-900">AI trích xuất hợp đồng</Text></View>
      <Text className="text-xs text-slate-500">Gemini đọc chính file của phiên bản này, kiểm tra SHA-256 và trả về dữ liệu có cấu trúc để bạn rà soát.</Text>
      {canExtract ? <View className="gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3">
        <Text className="text-xs font-semibold text-slate-800">Quyền riêng tư khi dùng AI</Text><Text className="text-xs leading-5 text-slate-600">Khi bạn yêu cầu trích xuất, toàn bộ file của phiên bản này được gửi tới Google Gemini. Hệ thống cố gắng xoá file tạm sau khi xử lý; việc lưu giữ phía nhà cung cấp phụ thuộc cấu hình và chính sách dịch vụ. AI không tự chạy và kết quả luôn cần người dùng kiểm tra.</Text>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: privacyAccepted, disabled: busy }} disabled={busy} onPress={() => setPrivacyAccepted(value => !value)} className="flex-row items-start gap-2.5"><View className={`mt-0.5 h-5 w-5 items-center justify-center rounded border ${privacyAccepted ? 'border-brand bg-brand' : 'border-slate-300 bg-white'}`}>{privacyAccepted ? <Check size={14} color="#fff" /> : null}</View><Text className="flex-1 text-xs text-slate-700">Tôi hiểu và đồng ý gửi file này tới Gemini để trích xuất.</Text></Pressable>
      </View> : <View className="gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"><Text className="text-xs font-semibold text-slate-800">Hợp đồng không còn là bản nháp</Text><Text className="text-xs text-slate-500">Chỉ có thể tạo hoặc làm mới kết quả AI trước khi bắt đầu ký. Kết quả đã lưu vẫn được hiển thị bên dưới.</Text></View>}
      <Text className="text-[11px] text-slate-500">AI không tự động sửa tiêu đề, đối tác, ngày hiệu lực hoặc dữ liệu nghiệp vụ chính thức của hợp đồng.</Text>
      {error && !refreshOpen ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
      {busy ? <ActivityIndicator color="#0052cc" /> : null}
      {canExtract ? <PrimaryButton icon={result ? RefreshCw : Bot} label={busy ? 'AI đang phân tích...' : result ? 'Trích xuất lại' : 'Trích xuất bằng AI'} disabled={busy || !privacyAccepted} onPress={() => {
        if (lock.current || !privacyAccepted) return;
        if (result) { setError(''); setRefreshOpen(true); } else void extract(false);
      }} /> : null}
    </Card>
    {result ? <ExtractionResult result={result} /> : null}
    {refreshOpen ? <SigningConfirmation title="Yêu cầu AI đọc lại tài liệu?" busy={busy} disabled={!privacyAccepted || !canExtract} error={error} onClose={() => { if (!lock.current) setRefreshOpen(false); }} onConfirm={() => void extract(true)}>
      <Text className="text-xs text-slate-600">Kết quả hiện tại sẽ được thay thế. Thao tác này tạo yêu cầu mới tới Gemini và có thể phát sinh chi phí API.</Text>
    </SigningConfirmation> : null}
  </View>;
}

function FieldValue({ label, value }: { label: string; value: string | null }) {
  return <View className="gap-1"><Text className="text-[11px] font-semibold text-slate-700">{label}</Text><Text selectable className="text-xs leading-5 text-slate-600">{value ?? 'Không tìm thấy'}</Text></View>;
}
function TextList({ items, empty }: { items: string[]; empty: string }) {
  return items.length ? <View className="gap-2">{items.map((item, index) => <Text selectable key={index} className="text-xs leading-5 text-slate-600">• {item}</Text>)}</View> : <Text className="text-xs text-slate-500">{empty}</Text>;
}
function ExtractionResult({ result }: { result: ContractExtractionResponse }) {
  const { data } = result;
  const confidence = { LOW: 'thấp', MEDIUM: 'trung bình', HIGH: 'cao' };
  return <View className="gap-4">
    <Card className="gap-3"><Text className="text-xs font-semibold text-brand">{result.provider} · {result.model} · {result.cached ? 'Kết quả đã lưu' : 'Vừa trích xuất'}</Text><Text className="text-[11px] text-slate-500">{new Date(result.extractedAt).toLocaleString('vi-VN')}</Text><View className="gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3"><Text className="text-xs font-semibold text-amber-800">Cần người dùng kiểm tra lại</Text><Text className="text-xs leading-5 text-amber-800">{result.disclaimer}</Text></View>
      {data.warnings.length ? <View className="gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3"><Text className="text-xs font-semibold text-rose-700">Cảnh báo từ quá trình trích xuất</Text><TextList items={data.warnings} empty="" /></View> : null}
    </Card>
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Tổng quan tài liệu</Text><FieldValue label="Tiêu đề" value={data.documentTitle} /><FieldValue label="Số hợp đồng" value={data.contractNumber} /><FieldValue label="Loại" value={data.contractType} /><FieldValue label="Tóm tắt" value={data.summary} /></Card>
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Thời gian và giá trị</Text><FieldValue label="Ngày ký" value={data.signedDate} /><FieldValue label="Hiệu lực" value={data.effectiveDate} /><FieldValue label="Hết hạn" value={data.expiryDate} /><FieldValue label="Giá trị" value={[data.totalValue, data.currency].filter(Boolean).join(' ') || null} /></Card>
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Các bên tham gia</Text>{data.parties.length ? data.parties.map((party, index) => <View key={index} className="gap-1 rounded-xl border border-slate-200 bg-slate-50 p-3"><Text className="text-xs font-semibold text-slate-800">{party.name}</Text><Text className="text-xs text-slate-500">{party.role ?? 'Chưa xác định vai trò'}</Text>{party.representative ? <Text className="text-xs text-slate-600">Đại diện: {party.representative}</Text> : null}{party.taxCode ? <Text className="text-xs text-slate-600">Mã số thuế: {party.taxCode}</Text> : null}{party.address ? <Text className="text-xs text-slate-600">Địa chỉ: {party.address}</Text> : null}</View>) : <Text className="text-xs text-slate-500">Không tìm thấy thông tin các bên.</Text>}</Card>
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Điều khoản thanh toán</Text><TextList items={data.paymentTerms} empty="Không tìm thấy điều khoản thanh toán." /></Card>
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Điều khoản chính</Text><TextList items={data.keyTerms} empty="Không tìm thấy điều khoản chính." /></Card>
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Nghĩa vụ</Text>{data.obligations.length ? data.obligations.map((item, index) => <View key={index} className="gap-2 rounded-xl bg-slate-50 p-3"><Text className="text-xs font-semibold text-slate-800">{item.party ?? 'Chưa xác định bên chịu trách nhiệm'}</Text><Text selectable className="text-xs leading-5 text-slate-600">{item.description}</Text>{item.dueDate ? <Text className="text-[11px] text-slate-500">Hạn: {item.dueDate}</Text> : null}</View>) : <Text className="text-xs text-slate-500">Không tìm thấy nghĩa vụ.</Text>}</Card>
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Chấm dứt và luật áp dụng</Text><TextList items={data.terminationTerms} empty="Không tìm thấy điều khoản chấm dứt." /><FieldValue label="Luật áp dụng" value={data.governingLaw} /></Card>
    <Card className="gap-3"><Text className="text-sm font-semibold text-slate-900">Tham chiếu tài liệu nguồn</Text><Text className="text-xs text-slate-500">Đối chiếu trích đoạn với file gốc trước khi sử dụng kết quả AI.</Text>{data.sourceReferences.length ? data.sourceReferences.map((reference, index) => <View key={index} className="gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"><Text className="text-xs font-semibold text-slate-800">{reference.field} · {reference.page ? 'Trang ' + reference.page : 'Chưa xác định trang'}</Text><Text className={`text-[11px] ${reference.confidence === 'LOW' ? 'text-amber-700' : 'text-slate-500'}`}>Độ tin cậy {confidence[reference.confidence]}</Text><Text selectable className="border-l-2 border-slate-300 pl-3 text-xs leading-5 text-slate-600">“{reference.excerpt}”</Text></View>) : <Text className="text-xs text-slate-500">AI không cung cấp được tham chiếu nguồn đáng tin cậy. Hãy kiểm tra trực tiếp tài liệu.</Text>}</Card>
    <Card className="gap-2"><Text className="text-xs font-semibold text-slate-700">SHA-256 của file nguồn AI đã đọc</Text><Text selectable className="font-mono text-[11px] text-slate-500">{result.sourceFileHash}</Text></Card>
  </View>;
}
