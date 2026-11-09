import { AiChatButton } from '@/components/ai-chat/chat-button';
﻿import { useCallback } from 'react';
import { Alert, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ExternalLink } from 'lucide-react-native';
import { BackBar, ContractTabs } from '@/components/contracthub/headers';
import { Card, PageTitle, Screen, SecondaryButton, StatusBadge } from '@/components/contracthub/ui';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { ContractVersionBlockchain } from '@/components/contracts/contract-version-blockchain';
import { PublicVerificationPanel } from '@/components/qr/public-verification-panel';
import { ContractExtractionPanel } from '@/components/contracts/contract-extraction-panel';
import { getContract, getContractVersion, openDocument } from '@/lib/contracts/api';
import { errorMessage, useContractResource } from '@/lib/contracts/use-contract-resource';

export default function VersionDetailScreen() {
  const { id, versionId } = useLocalSearchParams<{ id: string; versionId: string }>();
  const resource = useContractResource(useCallback(async () => {
    const [contract, version] = await Promise.all([getContract(id), getContractVersion(id, versionId)]);
    if (version.contractId !== contract.id) throw new Error('Phiên bản không thuộc hợp đồng này.');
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
    <AiChatButton documentRef={{ contractId: contract.id, documentType: 'CONTRACT_VERSION', documentId: version.id }} documentLabel={'phiên bản ' + version.versionNumber + ' · ' + contract.code} />
    <ContractExtractionPanel key={'ai-' + version.id + '-' + version.fileHash} contract={contract} version={version} />
    {contract.signingVersionId === version.id ? <ContractVersionBlockchain key={version.id} contract={contract} version={version} /> : null}
    {contract.signingVersionId === version.id ? <PublicVerificationPanel key={'qr-' + version.id} type="CONTRACT_VERSION" documentId={version.id} documentLabel={'phiên bản ' + version.versionNumber} /> : null}
  </Screen>;
}

