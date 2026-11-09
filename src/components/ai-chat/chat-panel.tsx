import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { Bot, SendHorizontal, Trash2 } from 'lucide-react-native';
import { Card, PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { askAiChat, clearAiChatThread, getAiChatThread } from '@/lib/ai-chat/api';
import { getAiChatErrorMessage } from '@/lib/ai-chat/error';
import { aiChatQuestionMaxLength, type AiChatDocumentRef, type AiChatThread } from '@/lib/ai-chat/types';

export function AiChatPanel({ documentRef, documentLabel }: { documentRef: AiChatDocumentRef; documentLabel: string }) {
  const [thread, setThread] = useState<AiChatThread>();
  const [draft, setDraft] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<'ask' | 'clear' | null>(null);
  const [error, setError] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);
  const [revision, setRevision] = useState(0);
  const active = useRef<AbortController | null>(null);
  const lock = useRef(false);
  const messages = useRef<ScrollView | null>(null);
  const { contractId, documentType, documentId } = documentRef;
  useFocusEffect(useCallback(() => {
    const controller = new AbortController(); active.current = controller; lock.current = false;
    setLoading(true); setError(''); setThread(undefined); setBusy(null); setConfirmClear(false); setAccepted(false);
    void getAiChatThread({ contractId, documentType, documentId }, controller.signal)
      .then(value => { if (!controller.signal.aborted) setThread(value); })
      .catch(cause => { if (!controller.signal.aborted) setError(getAiChatErrorMessage(cause)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [contractId, documentType, documentId, revision]));

  const perform = async (action: 'ask' | 'clear') => {
    const controller = active.current;
    const content = draft.trim();
    if (lock.current || loading || !thread || !controller || controller.signal.aborted) return;
    if (action === 'ask' && (!thread.canAsk || !accepted || !content || content.length > aiChatQuestionMaxLength)) return;
    lock.current = true; setBusy(action); setError(''); setConfirmClear(false);
    try {
      if (action === 'ask') {
        const answer = await askAiChat(documentRef, content, controller.signal);
        if (controller.signal.aborted) return;
        setThread(previous => previous ? { ...previous, conversationId: answer.conversationId,
          messages: [...previous.messages, answer.userMessage, answer.assistantMessage], disclaimer: answer.disclaimer } : previous);
        setDraft('');
      } else {
        await clearAiChatThread(documentRef, controller.signal);
        if (controller.signal.aborted) return;
        setThread(previous => previous ? { ...previous, conversationId: null, messages: [] } : previous);
      }
    } catch (cause) {
      if (!controller.signal.aborted) {
        setError(getAiChatErrorMessage(cause));
        // A timed-out answer may still have been saved by the server.
        // Reconcile history before the user decides whether to send again.
        try {
          const latest = await getAiChatThread(documentRef, controller.signal);
          if (!controller.signal.aborted) setThread(latest);
        } catch { /* Keep the last known conversation and the operation error. */ }
      }
    } finally {
      if (!controller.signal.aborted && active.current === controller) { lock.current = false; setBusy(null); }
    }
  };
  return <>
    <View className="flex-row items-center gap-2"><Bot size={24} color="#0052cc" /><Text className="text-xl font-bold text-slate-900">AI hỏi đáp</Text></View>
    <Text className="text-sm text-slate-600">Đặt câu hỏi về {documentLabel}. AI trả lời dựa trên tài liệu và kèm trích dẫn.</Text>
    {loading ? <ActivityIndicator color="#0052cc" /> : null}
    {error ? <Card className="gap-3"><Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text><SecondaryButton label="Tải lại hội thoại" disabled={Boolean(busy)} onPress={() => setRevision(value => value + 1)} /></Card> : null}
    {thread && !loading ? <>
      <ScrollView ref={messages} nestedScrollEnabled style={{ maxHeight: 420 }} contentContainerStyle={{ gap: 12, paddingVertical: 4 }} onContentSizeChange={() => messages.current?.scrollToEnd({ animated: true })}>
        {!thread.messages.length && busy !== 'ask' ? <Text className="py-4 text-sm text-slate-500">Chưa có câu hỏi. Ví dụ: Thời hạn hợp đồng là bao lâu? Bên nào chịu trách nhiệm thanh toán?</Text> : null}
        {thread.messages.map(message => <View key={message.id} className={`gap-2 rounded-2xl border p-3 ${message.role === 'USER' ? 'ml-6 border-blue-100 bg-blue-50' : 'mr-2 border-slate-200 bg-white'}`}>
          <Text className="text-xs font-bold text-brand">{message.role === 'USER' ? 'Bạn' : 'AI'}</Text>
          <Text selectable className="text-sm leading-6 text-slate-800">{message.content}</Text>
          {message.role === 'ASSISTANT' && message.found === false ? <Text className="text-xs text-amber-700">Không tìm thấy trong tài liệu</Text> : null}
          {message.role === 'ASSISTANT' ? message.citations.map((citation, index) => <View key={index} className="gap-1 rounded-lg bg-slate-50 p-2"><Text className="text-xs font-semibold text-slate-700">{citation.page ? 'Trang ' + citation.page : 'Không rõ trang'}</Text><Text selectable className="text-xs leading-5 text-slate-600">{citation.excerpt}</Text></View>) : null}
          <Text className="text-[10px] text-slate-400">{new Date(message.createdAt).toLocaleString('vi-VN')}</Text>
        </View>)}
        {busy === 'ask' ? <View className="gap-2"><Text className="rounded-xl bg-blue-50 p-3 text-sm text-slate-800">{draft.trim()}</Text><ActivityIndicator color="#0052cc" /><Text className="text-xs text-slate-500">AI đang đọc tài liệu và soạn câu trả lời…</Text></View> : null}
      </ScrollView>
      {thread.canAsk ? <Card className="gap-3">
        <Text className="text-xs leading-5 text-slate-600">Mỗi câu hỏi sẽ gửi file tài liệu và thông tin cơ bản của hợp đồng (trạng thái, ngày hiệu lực, tên người ký) tới Google Gemini để tạo câu trả lời.</Text>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: accepted, disabled: Boolean(busy) }} disabled={Boolean(busy)} onPress={() => setAccepted(value => !value)} className="flex-row items-center gap-2 py-2">
          <View className={`h-5 w-5 items-center justify-center rounded border ${accepted ? 'border-blue-600 bg-blue-600' : 'border-slate-400'}`}><Text className="text-xs text-white">{accepted ? '✓' : ''}</Text></View><Text className="flex-1 text-xs text-slate-800">Tôi hiểu và đồng ý gửi dữ liệu tới Gemini.</Text>
        </Pressable>
        <TextInput accessibilityLabel="Câu hỏi cho AI" value={draft} onChangeText={setDraft} multiline maxLength={aiChatQuestionMaxLength} editable={!busy} placeholder="Nhập câu hỏi về tài liệu này…" textAlignVertical="top" style={{ minHeight: 90, borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, padding: 12, color: '#1e293b' }} />
        <Text className="text-xs text-slate-500">{draft.length}/{aiChatQuestionMaxLength}</Text>
        <PrimaryButton icon={SendHorizontal} label={busy === 'ask' ? 'Đang trả lời…' : 'Gửi câu hỏi'} disabled={Boolean(busy) || !accepted || !draft.trim()} onPress={() => void perform('ask')} />
      </Card> : <Card><Text className="text-sm text-slate-600">Tài liệu đã lưu trữ. Bạn vẫn xem được lịch sử nhưng không thể hỏi thêm.</Text></Card>}
      <Text className="text-xs leading-5 text-slate-500">{thread.disclaimer}</Text>
      {thread.messages.length ? <SecondaryButton icon={Trash2} label={busy === 'clear' ? 'Đang xoá…' : 'Xoá lịch sử'} disabled={Boolean(busy)} onPress={() => setConfirmClear(true)} /> : null}
    </> : null}
    <Modal visible={confirmClear} transparent animationType="fade" onRequestClose={() => setConfirmClear(false)}>
      <View className="flex-1 justify-center bg-black/40 px-6"><View accessibilityViewIsModal className="gap-4 rounded-2xl bg-white p-5">
        <Text className="text-base font-bold text-slate-900">Xoá lịch sử hội thoại?</Text><Text className="text-sm text-slate-600">Toàn bộ câu hỏi và câu trả lời của bạn về {documentLabel} sẽ bị xoá vĩnh viễn. Người khác không bị ảnh hưởng.</Text>
        <PrimaryButton label="Xoá lịch sử" onPress={() => void perform('clear')} /><SecondaryButton label="Huỷ" onPress={() => setConfirmClear(false)} />
      </View></View>
    </Modal>
  </>;
}
