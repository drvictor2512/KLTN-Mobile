import { useLocalSearchParams } from 'expo-router';
import { PartnerFormScreen } from '@/components/partners/partner-form-screen';

export default function EditPartnerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PartnerFormScreen partnerId={id} />;
}

