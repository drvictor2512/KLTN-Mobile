import { createElement, useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SecondaryButton } from '@/components/contracthub/ui';
import { loadRegisteredSigningDocument } from '@/lib/signing/api';
import { loadGuestSigningDocument } from '@/lib/signing/guest-api';
import { guestSigningError } from '@/lib/signing/guest-error';
import type { SigningDocumentViewerProps } from './document-viewer';

export function SigningDocumentViewer({ signerId, guestSigningToken, onReadyChange }: SigningDocumentViewerProps) {
  const [source, setSource] = useState<{ url: string; mimeType: string }>();
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;
    onReadyChange(false); setSource(undefined); setError('');
    const load = guestSigningToken ? loadGuestSigningDocument(signerId, guestSigningToken, controller.signal) : loadRegisteredSigningDocument(signerId, controller.signal);
    void load.then(document => {
      if (controller.signal.aborted) return;
      if (document.platform !== 'web') throw new Error('Không thể tải tài liệu.');
      objectUrl = URL.createObjectURL(document.blob);
      setSource({ url: objectUrl, mimeType: document.mimeType });
      onReadyChange(true);
    }).catch(cause => { if (!controller.signal.aborted) setError(guestSigningError(cause)); });
    return () => { controller.abort(); onReadyChange(false); if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [signerId, guestSigningToken, attempt, onReadyChange]);
  return <View className="gap-3">
    {!source && !error ? <ActivityIndicator color="#0052cc" /> : null}
    {source ? source.mimeType === 'application/pdf'
      ? createElement('iframe', { src: source.url, title: 'Tài liệu được giao để ký', style: { width: '100%', height: 480, border: 0 } })
      : createElement('img', { src: source.url, alt: 'Tài liệu được giao để ký', style: { width: '100%', maxHeight: 480, objectFit: 'contain' } }) : null}
    {error ? <><Text className="text-xs text-rose-600">{error}</Text><SecondaryButton label="Tải lại tài liệu" onPress={() => setAttempt(value => value + 1)} /></> : null}
  </View>;
}

