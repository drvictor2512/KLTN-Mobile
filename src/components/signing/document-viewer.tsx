import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { loadRegisteredSigningDocument } from '@/lib/signing/api';
import { loadGuestSigningDocument } from '@/lib/signing/guest-api';
import { guestSigningError } from '@/lib/signing/guest-error';
import { SecondaryButton } from '@/components/contracthub/ui';

export interface SigningDocumentViewerProps {
  signerId: string; guestSigningToken?: string; onReadyChange: (ready: boolean) => void;
  onDocumentError?: (error: unknown) => void;
  canRetryDocument?: (error: unknown) => boolean;
}
export function SigningDocumentViewer({ signerId, guestSigningToken, onReadyChange, onDocumentError, canRetryDocument }: SigningDocumentViewerProps) {
  const [source, setSource] = useState<{ uri: string; mimeType: string }>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [opening, setOpening] = useState(false);
  const [retryable, setRetryable] = useState(true);
  const activeLoad = useRef<AbortController | null>(null);
  const sharing = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    activeLoad.current = controller;
    let cached: File | undefined;
    onReadyChange(false); setSource(undefined); setError(''); setRetryable(true);
    const load = guestSigningToken ? loadGuestSigningDocument(signerId, guestSigningToken, controller.signal) : loadRegisteredSigningDocument(signerId, controller.signal);
    void load.then(document => {
      if (controller.signal.aborted) return;
      if (document.platform !== 'native') throw new Error('Không thể tải tài liệu.');
      const extension = document.mimeType === 'application/pdf' ? 'pdf' : document.mimeType === 'image/png' ? 'png' : 'jpg';
      cached = new File(Paths.cache, 'signing-' + signerId + '-' + Date.now() + '.' + extension);
      cached.create(); cached.write(new Uint8Array(document.bytes));
      setSource({ uri: cached.uri, mimeType: document.mimeType });
    }).catch(cause => { if (!controller.signal.aborted) { setError(guestSigningError(cause)); setRetryable(canRetryDocument?.(cause) ?? true); onDocumentError?.(cause); } });
    return () => {
      controller.abort(); onReadyChange(false);
      try { if (cached?.exists) cached.delete(); } catch { /* Cache cleanup can be retried by the OS. */ }
    };
  }, [signerId, guestSigningToken, attempt, onReadyChange, onDocumentError, canRetryDocument]);
  const openPdf = async () => {
    const controller = activeLoad.current;
    if (!source || sharing.current || !controller || controller.signal.aborted) return;
    sharing.current = true;
    setOpening(true); setError('');
    try {
      if (!await Sharing.isAvailableAsync()) throw new Error('Thiết bị chưa hỗ trợ mở tài liệu. Hãy dùng trình đọc PDF hoặc phiên bản Web.');
      if (controller.signal.aborted) return;
      await Sharing.shareAsync(source.uri, { mimeType: source.mimeType, UTI: 'com.adobe.pdf', dialogTitle: 'Đọc tài liệu trước khi ký' });
      if (!controller.signal.aborted) onReadyChange(true);
    } catch (cause) { if (!controller.signal.aborted) { onReadyChange(false); setError(guestSigningError(cause)); } }
    finally { sharing.current = false; if (!activeLoad.current?.signal.aborted) setOpening(false); }
  };
  return <View className="gap-3">
    {!source && !error ? <ActivityIndicator color="#0052cc" /> : null}
    {source?.mimeType.startsWith('image/') ? <Image source={{ uri: source.uri }} resizeMode="contain" style={{ width: '100%', height: 360 }}
      onLoad={() => onReadyChange(true)} onError={() => { onReadyChange(false); setError('Không thể hiển thị tài liệu.'); }} /> : null}
    {source?.mimeType === 'application/pdf' ? <>
      <Text className="text-xs text-slate-600">Mở và đọc bản PDF đã được tải cho đúng lượt ký này trước khi xác nhận.</Text>
      <SecondaryButton label={opening ? 'Đang mở...' : 'Mở tài liệu PDF'} onPress={() => void openPdf()} />
    </> : null}
    {error ? <><Text className="text-xs text-rose-600">{error}</Text>{retryable ? <SecondaryButton label="Tải lại tài liệu" onPress={() => setAttempt(value => value + 1)} /> : null}</> : null}
  </View>;
}


