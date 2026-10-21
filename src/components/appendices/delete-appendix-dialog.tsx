import { useEffect, useRef, useState } from 'react';
import { Modal, Text, View } from 'react-native';
import { PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { deleteAppendix } from '@/lib/appendices/api';
import { appendixError, canChangeAppendix } from '@/lib/appendices/utils';
import type { Appendix } from '@/lib/appendices/types';
import type { ContractStatus } from '@/lib/contracts/types';
import Toast from 'react-native-toast-message';

export function DeleteAppendixDialog({ appendix, contractStatus, onClose, onDeleted }: {
  appendix: Appendix; contractStatus: ContractStatus; onClose: () => void; onDeleted: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const close = () => { if (!lock.current) onClose(); };
  const confirm = async () => {
    if (lock.current) return;
    if (!canChangeAppendix(contractStatus, appendix.status, appendix.parentArchivedAt, appendix.archivedAt)) { setError('Chỉ có thể xoá phụ lục bản nháp khi trạng thái hợp đồng cho phép.'); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      await deleteAppendix(appendix.id, appendix.contractId);
      if (mounted.current) { Toast.show({ type: 'success', text1: 'Đã xoá phụ lục ' + appendix.code }); onDeleted(); }
    } catch (cause) { if (mounted.current) setError(appendixError(cause)); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  return <Modal visible transparent animationType="fade" onRequestClose={close}><View className="flex-1 items-center justify-center bg-black/40 px-5"><View accessibilityViewIsModal className="w-full max-w-md gap-4 rounded-2xl bg-white p-5">
    <Text className="text-base font-bold text-slate-900">Xoá phụ lục {appendix.code}?</Text>
    <Text className="text-xs text-slate-600">Phụ lục bản nháp và dữ liệu trực thuộc sẽ bị xoá vĩnh viễn. Thao tác này không thể hoàn tác.</Text>
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <PrimaryButton label={busy ? 'Đang xoá...' : 'Xác nhận xoá'} className="bg-rose-600" disabled={busy || !canChangeAppendix(contractStatus, appendix.status)} onPress={() => void confirm()} />
    <SecondaryButton label="Huỷ" onPress={close} />
  </View></View></Modal>;
}
