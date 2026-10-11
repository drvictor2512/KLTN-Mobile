import { useLocalSearchParams } from 'expo-router';
import { AppendixFormScreen } from '@/components/appendices/appendix-form-screen';
export default function EditAppendixScreen() {
  const { id, appendixId } = useLocalSearchParams<{ id: string; appendixId: string }>();
  return <AppendixFormScreen key={id + appendixId} contractId={id} appendixId={appendixId} />;
}
