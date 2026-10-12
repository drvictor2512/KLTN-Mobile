import { useEffect, useRef, useState } from 'react';
import { Modal, Text, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { PrimaryButton, SecondaryButton } from '@/components/contracthub/ui';
import { useAuth } from '@/lib/auth/auth-context';
import { getRoleLabel } from '@/lib/auth/user-display';
import { updateAdminUserRole } from '@/lib/admin-users/api';
import { adminUserError, nextAccountRole } from '@/lib/admin-users/utils';
import type { AdminUser } from '@/lib/admin-users/types';

export function UpdateAccountRoleDialog({ user, onClose, onUpdated }: { user: AdminUser; onClose: () => void; onUpdated: (user: AdminUser) => void }) {
  const { status, user: currentUser } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  const nextRole = nextAccountRole(user.role);
  const promotion = nextRole === 'ADMIN';
  const allowed = status === 'authenticated' && currentUser?.role === 'ADMIN' && currentUser.id !== user.id;
  const close = () => { if (!lock.current) onClose(); };
  const confirm = async () => {
    if (lock.current) return;
    if (!allowed) { setError(currentUser?.id === user.id ? 'Bạn không thể tự thay đổi quyền của chính mình.' : 'Tài khoản hiện tại không có quyền quản trị.'); return; }
    lock.current = true; setBusy(true); setError('');
    try {
      const updated = await updateAdminUserRole(user.id, { role: nextRole });
      if (!mounted.current) return;
      Toast.show({ type: 'success', text1: 'Đã chuyển ' + updated.fullName + ' thành ' + getRoleLabel(updated.role).toLocaleLowerCase('vi') + '.' });
      onUpdated(updated);
    } catch (cause) { if (mounted.current) setError(adminUserError(cause)); }
    finally { lock.current = false; if (mounted.current) setBusy(false); }
  };
  return <Modal visible transparent animationType="fade" onRequestClose={close}><View className="flex-1 items-center justify-center bg-black/40 px-5"><View accessibilityViewIsModal className="w-full max-w-md gap-4 rounded-2xl bg-white p-5">
    <Text className="text-base font-bold text-slate-900">{promotion ? 'Cấp quyền quản trị' : 'Gỡ quyền quản trị'} cho {user.fullName}?</Text>
    <Text className="text-xs text-slate-600">{promotion ? 'Tài khoản này sẽ có quyền xem danh sách người dùng và thay đổi vai trò của các tài khoản khác.' : 'Tài khoản này sẽ mất quyền truy cập các chức năng quản trị. Dữ liệu tài khoản vẫn được giữ nguyên.'}</Text>
    <View className="gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3"><Text className="text-xs text-slate-600">Hiện tại: {getRoleLabel(user.role)}</Text><Text className="text-xs font-semibold text-slate-800">Sau thay đổi: {getRoleLabel(nextRole)}</Text></View>
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    <PrimaryButton label={busy ? 'Đang cập nhật...' : promotion ? 'Cấp quyền quản trị' : 'Gỡ quyền quản trị'} disabled={busy || !allowed} onPress={() => void confirm()} />
    <SecondaryButton label="Huỷ" onPress={close} />
  </View></View></Modal>;
}
