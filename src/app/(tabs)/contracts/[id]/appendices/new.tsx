import { useLocalSearchParams } from 'expo-router';
import { AppendixFormScreen } from '@/components/appendices/appendix-form-screen';
export default function CreateAppendixScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AppendixFormScreen key={id} contractId={id} />;
}
