import { useLocalSearchParams } from 'expo-router';
import { ContractVersionFormScreen } from '@/components/contracts/contract-version-form-screen';

export default function CreateVersionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ContractVersionFormScreen key={id} contractId={id} />;
}

