import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Linking, Modal, Platform, Text, View } from 'react-native';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { ScanLine } from 'lucide-react-native';
import { Card, PrimaryButton, Screen, SecondaryButton } from '@/components/contracthub/ui';
import { readVerificationCode } from '@/lib/qr/utils';
import { PublicBackButton } from '@/components/contracthub/public-back-button';

export function VerificationQrScanner({ onCode, onClose }: {
  onCode: (code: string) => void;
  onClose: () => void;
}) {
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [foreground, setForeground] = useState(AppState.currentState !== 'background' && AppState.currentState !== 'inactive');
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const mounted = useRef(false);
  const handled = useRef(false);
  const permissionLock = useRef(false);

  useEffect(() => {
    mounted.current = true;
    const subscription = AppState.addEventListener('change', state => {
      setForeground(state === 'active');
      setReady(false);
      if (state === 'active') {
        void getPermission().catch(() => {
          if (mounted.current) setError('Không thể kiểm tra quyền camera. Hãy mở lại màn quét hoặc nhập mã.');
        });
      }
    });
    return () => {
      mounted.current = false;
      subscription.remove();
    };
  }, [getPermission]);

  const allowCamera = async () => {
    if (permissionLock.current) return;
    permissionLock.current = true; setRequesting(true); setError('');
    try {
      if (permission && !permission.canAskAgain) {
        if (Platform.OS === 'web') {
          setError('Hãy cho phép camera trong cài đặt quyền của trình duyệt, rồi mở lại màn quét.');
        } else await Linking.openSettings();
      } else await requestPermission();
    } catch {
      if (mounted.current) setError('Không thể yêu cầu quyền camera. Bạn vẫn có thể nhập mã xác minh.');
    } finally {
      permissionLock.current = false;
      if (mounted.current) setRequesting(false);
    }
  };

  const scan = ({ data }: BarcodeScanningResult) => {
    if (!mounted.current || handled.current || !foreground || !ready) return;
    handled.current = true;
    try {
      const code = readVerificationCode(data);
      onCode(code);
    } catch (cause) {
      setReady(false);
      setError(cause instanceof Error ? cause.message : 'Mã QR xác minh không hợp lệ.');
    }
  };

  return <Modal visible animationType="slide" onRequestClose={onClose}>
    <Screen
      header={<View className="flex-row items-center gap-2 border-b border-slate-200 bg-white px-4 py-3"><PublicBackButton onPress={onClose} /><Text className="flex-1 text-lg font-bold text-slate-900">Quét QR xác minh tài liệu</Text></View>}
      footer={<View className="border-t border-slate-200 px-4 py-3"><SecondaryButton label="Đóng và nhập mã" onPress={onClose} /></View>}
      contentClassName="gap-4 px-4 py-5"
    >
      <Text className="text-xs text-slate-600">Đưa mã QR xác minh vào khung camera. Không cần đăng nhập để kiểm tra tài liệu hoặc đối chiếu file.</Text>
      {!permission ? <ActivityIndicator color="#0052cc" /> : !permission.granted ? <Card className="gap-3">
        <Text className="text-sm font-semibold text-slate-900">Cho phép dùng camera</Text>
        <Text className="text-xs text-slate-500">Camera chỉ dùng để đọc mã QR xác minh tài liệu.</Text>
        <PrimaryButton label={requesting ? 'Đang xử lý...' : permission.canAskAgain ? 'Cho phép camera' : Platform.OS === 'web' ? 'Hướng dẫn cấp quyền' : 'Mở cài đặt camera'} disabled={requesting} onPress={() => void allowCamera()} />
      </Card> : !error && foreground ? <View className="overflow-hidden rounded-2xl bg-black" style={{ height: 320 }}>
        <CameraView
          key={attempt}
          style={{ flex: 1 }}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onCameraReady={() => { if (mounted.current) setReady(true); }}
          onMountError={() => { if (mounted.current) { setReady(false); setError('Không thể mở camera. Hãy thử lại hoặc nhập mã xác minh.'); } }}
          onBarcodeScanned={ready ? scan : undefined}
        />
        <View pointerEvents="none" style={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 230, height: 230, borderWidth: 2, borderColor: '#ffffff', borderRadius: 16 }} />
        </View>
      </View> : !error ? <Text className="text-xs text-slate-500">Camera sẽ tiếp tục khi bạn quay lại ứng dụng.</Text> : null}
      {error ? <Card className="gap-3">
        <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text>
        {permission?.granted ? <PrimaryButton icon={ScanLine} label="Quét lại" onPress={() => { handled.current = false; setReady(false); setError(''); setAttempt(value => value + 1); }} /> : null}
      </Card> : null}
    </Screen>
  </Modal>;
}
