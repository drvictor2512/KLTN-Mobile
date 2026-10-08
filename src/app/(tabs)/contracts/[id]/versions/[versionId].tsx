import { useCallback } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ExternalLink } from 'lucide-react-native';
import { BackBar, ContractTabs } from '@/components/contracthub/headers';
import { Card, PageTitle, Screen, SecondaryButton, StatusBadge } from '@/components/contracthub/ui';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { getContract, getContractVersion, openDocument } from '@/lib/contracts/api';
import { errorMessage, useContractResource } from '@/lib/contracts/use-contract-resource';

export default function VersionDetailScreen() {
  const { id, versionId } = useLocalSearchParams<{ id: string; versionId: string }>();
  const resource = useContractResource(useCallback(async () => {
    const [contract, version] = await Promise.all([getContract(id), getContractVersion(id, versionId)]);
    return { contract, version };
  }, [id, versionId]));
  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} fallback={'/contracts/' + id + '/versions'} />;
  const { contract, version } = resource.data;
  return <Screen header={<View><View className="px-4 py-3"><BackBar label="Danh sách phiên bản" fallback={'/contracts/' + id + '/versions'} /></View><ContractTabs active="versions" contractId={id} /></View>}>
    <PageTitle title={'Phiên bản ' + version.versionNumber} description={contract.code + ' · ' + contract.title} />
    <StatusBadge status={contract.status} />
    {contract.signingVersionId === version.id ? <Text className="text-xs font-semibold text-brand">Phiên bản ký đã cố định</Text> : null}
    <Card className="gap-3">
      <Text className="text-sm font-bold text-slate-900">Thông tin phiên bản</Text>
      <Text className="text-xs text-slate-500">Ngày tạo: {new Date(version.createdAt).toLocaleString('vi-VN')}</Text>
      <Text className="text-xs text-slate-700">{version.changeNote ?? 'Không có ghi chú.'}</Text>
      <Text className="text-xs font-semibold text-slate-500">SHA-256 tài liệu</Text>
      <Text selectable className="font-mono text-xs text-slate-700">{version.fileHash}</Text>
      <Text selectable className="text-xs text-brand">{version.fileUrl}</Text>
      <SecondaryButton label="Mở tài liệu" icon={ExternalLink} onPress={() => void openDocument(version.fileUrl).catch(cause => Alert.alert('Không thể mở file', errorMessage(cause)))} />
    </Card>
  </Screen>;
}

