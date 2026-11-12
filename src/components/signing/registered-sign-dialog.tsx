import { useEffect, useRef, useState } from 'react';
import { Image, Modal, Pressable, Text, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Check, FileSignature } from 'lucide-react-native';
import { Card, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { SigningDocumentViewer } from './document-viewer';
import { canSignAsRegistered, signingError, validateSignature } from '@/lib/signing/utils';
import { signAsRegistered } from '@/lib/signing/api';
import type { SigningAssignment } from '@/lib/signing/types';

export function RegisteredSignDialog({ signer, onClose, onSigned }: {
  signer: SigningAssignment; onClose: () => void; onSigned: () => void;
}) {
  const [signature, setSignature] = useState<DocumentPicker.DocumentPickerAsset>();
  const [consent, setConsent] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState('');
  const submitting = useRef(false);
  const picking = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const close = () => { if (!submitting.current && !picking.current) onClose(); };
  const pick = async () => {
    if (!ready || submitting.current || picking.current) return;
    picking.current = true; setChoosing(true);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['image/png', 'image/jpeg'], copyToCacheDirectory: true, multiple: false });
      if (!mounted.current || result.canceled) return;
      validateSignature(result.assets[0]); setSignature(result.assets[0]); setError('');
    } catch (cause) { if (mounted.current) { setSignature(undefined); setError(signingError(cause)); } }
    finally { picking.current = false; if (mounted.current) setChoosing(false); }
  };
  const submit = async () => {
    if (submitting.current || picking.current) return;
    if (!canSignAsRegistered(signer)) { setError('Lượt ký này chưa cho phép ký bằng tài khoản.'); return; }
    if (!ready) { setError('Bạn cần mở đúng tài liệu trước khi ký.'); return; }
    if (!signature) { setError('Vui lòng chọn ảnh chữ ký.'); return; }
    if (!consent) { setError('Bạn phải xác nhận đồng ý ký tài liệu này.'); return; }
    try { validateSignature(signature); } catch (cause) { setError(signingError(cause)); return; }
    submitting.current = true; setBusy(true); setError('');
    try {
      await signAsRegistered(signer.id, signature, true);
      if (mounted.current) onSigned();
    } catch (cause) { if (mounted.current) setError(signingError(cause)); }
    finally { submitting.current = false; if (mounted.current) setBusy(false); }
  };
  const document = signer.document;
  return <Modal visible animationType="slide" onRequestClose={close}>
    <Screen header={<View className="border-b border-slate-200 px-4 py-3"><Text className="text-base font-bold text-slate-900">{signer.appendixId ? 'Ký phụ lục' : 'Ký hợp đồng'}</Text></View>}
      footer={<View className="gap-2 border-t border-slate-200 bg-white px-4 py-3">
        <PrimaryButton label={busy ? 'Đang ký...' : 'Xác nhận ký'} icon={FileSignature} disabled={!ready || busy || choosing || !canSignAsRegistered(signer)} onPress={() => void submit()} />
        <SecondaryButton label="Huỷ" onPress={close} />
      </View>}>
      <Card className="gap-2">
        <Text className="text-sm font-bold text-slate-900">{document?.title}</Text>
        <Text className="text-xs font-semibold text-brand">{document?.code}{document?.type === 'CONTRACT' ? ' · Phiên bản ' + (document.versionNumber ?? '—') : ' · Phụ lục'}</Text>
        {document?.type === 'APPENDIX' ? <Text className="text-xs text-slate-500">Hợp đồng: {document.contractCode} · {document.contractTitle}</Text> : null}
        <Text className="text-xs text-slate-500">Tư cách ký: {signer.signerRole ?? signer.fullName}</Text>
        <Text selectable className="font-mono text-xs text-slate-600">{document?.fileHash}</Text>
      </Card>
      <Card><SigningDocumentViewer signerId={signer.id} onReadyChange={setReady} /></Card>
      <Card className="gap-3">
        <Text className="text-xs font-semibold text-slate-800">Ảnh chữ ký</Text>
        <Text className="text-xs text-slate-500">PNG hoặc JPEG, tối đa 5 MiB. Ảnh chữ ký dùng để hiển thị. Với tài liệu dùng chữ ký số, hệ thống tạo chữ ký PAdES bằng chứng thư CA nội bộ sau khi bạn xác nhận.</Text>
        <PrimaryButton label={choosing ? 'Đang chọn...' : signature?.name ?? 'Chọn ảnh chữ ký'} disabled={!ready || busy || choosing} onPress={() => void pick()} />
        {signature ? <><Image source={{ uri: signature.uri }} resizeMode="contain" style={{ height: 130, width: '100%' }} /><SecondaryButton label="Bỏ ảnh chữ ký" onPress={() => { if (!busy) setSignature(undefined); }} /></> : null}
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: consent, disabled: !ready || busy }} disabled={!ready || busy} onPress={() => setConsent(value => !value)} className="flex-row items-start gap-3">
          <View className={`mt-0.5 h-5 w-5 items-center justify-center rounded border ${consent ? 'border-brand bg-brand' : 'border-slate-300 bg-white'}`}>{consent ? <Check size={14} color="#fff" /> : null}</View>
          <Text className="flex-1 text-xs leading-relaxed text-slate-700">Tôi đồng ý gắn chữ ký này với đúng tài liệu đã được đóng băng và ghi nhận thời gian, phương thức xác thực cùng bằng chứng kỹ thuật.</Text>
        </Pressable>
        <Text className="text-[11px] text-slate-500">Không thể ký lại lượt ký sau khi được ghi nhận thành công.</Text>
        {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
      </Card>
    </Screen>
  </Modal>;
}

