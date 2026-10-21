import { DocumentLifecyclePanel } from '@/components/contracts/document-lifecycle-panel';
﻿import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ArrowRight, CalendarDays, ChevronRight, Clock, Copy, FileText, Link2, Pencil, Plus, SquarePen, Trash2, Users } from 'lucide-react-native';

import { BackBar, ContractTabs } from '@/components/contracthub/headers';
import { Card, Screen, SecondaryButton, StatusBadge } from '@/components/contracthub/ui';
import { getContract, deleteContract } from '@/lib/contracts/api';
import { useContractResource, errorMessage } from '@/lib/contracts/use-contract-resource';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { FinalArtifactCard } from '@/components/contracts/final-artifact-card';
import { navigate } from '@/lib/navigate';

export default function ContractDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useContractResource(useCallback(() => getContract(id), [id]));
  const [deleting, setDeleting] = useState(false);
  const deleteLock = useRef(false);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  if (!resource.data) return <ContractApiState error={resource.error} retry={resource.retry} />;
  const contract = resource.data;
  const isDraft = contract.status === 'DRAFT' && !contract.archivedAt;

  const confirmDelete = () => !deleteLock.current && isDraft &&
    Alert.alert('Xoá hợp đồng', `Bạn có chắc muốn xoá ${contract.title}?`, [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Xoá', style: 'destructive', onPress: async () => {
        if (deleteLock.current || !mounted.current) return;
        deleteLock.current = true;
        setDeleting(true);
        try {
          await deleteContract(id);
          if (mounted.current) router.dismissTo('/contracts');
        } catch (error) { if (mounted.current) Alert.alert('Không thể xoá', errorMessage(error)); }
        finally { deleteLock.current = false; if (mounted.current) setDeleting(false); }
      } },
    ]);

  return (
    <Screen
      header={
        <View>
          <View className="border-b border-slate-200 bg-white px-4 pb-3 pt-3">
            <BackBar
              label="Danh sách hợp đồng"
              fallback="/contracts"
              right={isDraft ?
                <View className="flex-row items-center gap-1.5">
                  <Pressable onPress={() => navigate(`/contracts/${id}/edit`)} accessibilityLabel="Chỉnh sửa" className="rounded-lg p-2 active:bg-slate-200">
                    <SquarePen size={16} color="#475569" />
                  </Pressable>
                  <Pressable disabled={deleting} accessibilityLabel="Xoá hợp đồng" onPress={confirmDelete} className="rounded-lg p-2 active:bg-rose-100">
                    <Trash2 size={16} color="#e11d48" />
                  </Pressable>
                </View> : null
              }
            />
            <View className="mt-2.5">
              <View className="flex-row items-center gap-2">
                <Text className="shrink text-xl font-bold leading-snug tracking-tight text-slate-900">{contract.title}</Text>
                <StatusBadge status={contract.status} />
              </View>
              <Text className="mt-1 text-xs text-slate-500">
                Mã {contract.code} • Cập nhật {contract.updatedAt ? new Date(contract.updatedAt).toLocaleDateString('vi-VN') : '—'}
              </Text>
            </View>
            {isDraft ? <View className="mt-3 flex-row items-center gap-2">
              <SecondaryButton
                label="Thêm phiên bản"
                icon={Plus}
                onPress={() => navigate(`/contracts/${contract.id}/versions/new`)}
                className="flex-1 rounded-lg px-3 py-2"
              />
              <SecondaryButton label="Chỉnh sửa" onPress={() => navigate(`/contracts/${id}/edit`)} icon={Pencil} className="rounded-lg px-3 py-2" />
            </View> : null}
          </View>
          <ContractTabs active="overview" contractId={contract.id} />
        </View>
      }
      contentClassName="p-4 gap-4 pb-8">
      {isDraft ? <View className="overflow-hidden rounded-2xl border border-blue-100 bg-white p-4 shadow-sm">
        <View className="flex-row items-start gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
            <Link2 size={20} color="#0052cc" />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold text-slate-900">Chuẩn bị quy trình ký</Text>
            <Text className="mt-1 text-xs leading-relaxed text-slate-600">
              {contract.versionCount ? 'Tài liệu đã sẵn sàng. Tiếp tục thiết lập người ký.' : 'Tải tài liệu đầu tiên để tiếp tục.'}
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => navigate(`/contracts/${contract.id}/${contract.versionCount ? "signers" : "versions/new"}`)}
          className="mt-3.5 flex-row items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 shadow shadow-blue-500/20 active:opacity-80">
          <Text className="text-xs font-semibold text-white">{contract.versionCount ? 'Thiết lập người ký' : 'Tải tài liệu'}</Text>
          <ArrowRight size={16} color="#fff" />
        </Pressable>
      </View> : null}

      <Card>
        <Text className="text-sm font-bold text-slate-900">Tổng quan hợp đồng</Text>
        <Text className="mt-0.5 text-xs text-slate-500">Các mốc thời gian và đối tác được liên kết với hợp đồng.</Text>
        <View className="mt-3.5 gap-2.5">
          <View className="flex-row items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
            <View className="rounded-lg border border-slate-200/60 bg-white p-2">
              <Users size={16} color="#64748b" />
            </View>
            <View>
              <Text className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Đối tác</Text>
              <Text className="mt-0.5 text-xs font-semibold text-slate-700">{contract.partner?.name ?? 'Chưa chọn đối tác'}</Text>
            </View>
          </View>
          <View className="flex-row items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
            <View className="rounded-lg border border-slate-200/60 bg-white p-2">
              <CalendarDays size={16} color="#64748b" />
            </View>
            <View>
              <Text className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Ngày hiệu lực</Text>
              <Text className="mt-0.5 text-xs font-semibold text-slate-900">{contract.effectiveDate ? new Date(contract.effectiveDate).toLocaleDateString('vi-VN') : '—'}</Text>
            </View>
          </View>
          <View className="flex-row gap-2.5">
            <View className="flex-1 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
              <View className="mb-1 flex-row items-center gap-1.5">
                <Clock size={14} color="#64748b" />
                <Text className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Ngày hết hạn</Text>
              </View>
              <Text className="text-xs font-semibold text-slate-900">{contract.expiryDate ? new Date(contract.expiryDate).toLocaleDateString('vi-VN') : '—'}</Text>
            </View>
            <View className="flex-1 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
              <View className="mb-1 flex-row items-center gap-1.5">
                <Plus size={14} color="#64748b" />
                <Text className="text-[11px] font-medium uppercase tracking-wide text-slate-500">Ngày tạo</Text>
              </View>
              <Text className="text-xs font-semibold text-slate-900">{contract.createdAt ? new Date(contract.createdAt).toLocaleDateString('vi-VN') : '—'}</Text>
            </View>
          </View>
        </View>
      </Card>

      <Card>
        <Text className="text-sm font-bold text-slate-900">Thành phần hồ sơ</Text>
        <Text className="mt-0.5 text-xs text-slate-500">Mở nhanh tài liệu và phụ lục của hợp đồng.</Text>
        <View className="mt-3.5 gap-2.5">
          <Pressable
            onPress={() => navigate(`/contracts/${contract.id}/versions`)}
            className="flex-row items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 active:bg-slate-100">
            <View className="flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-lg border border-blue-100 bg-blue-50">
                <FileText size={16} color="#0052cc" />
              </View>
              <View>
                <Text className="text-base font-bold leading-none text-slate-900">{contract.versionCount}</Text>
                <Text className="text-[11px] font-medium text-slate-500">Phiên bản</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#94a3b8" />
          </Pressable>
          <Pressable
            onPress={() => navigate(`/contracts/${contract.id}/appendix`)}
            className="flex-row items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 active:bg-slate-100">
            <View className="flex-row items-center gap-3">
              <View className="h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-100">
                <Copy size={16} color="#475569" />
              </View>
              <View>
                <Text className="text-base font-bold leading-none text-slate-900">{contract.appendixCount}</Text>
                <Text className="text-[11px] font-medium text-slate-500">Phụ lục</Text>
              </View>
            </View>
            <ChevronRight size={16} color="#94a3b8" />
          </Pressable>
        </View>
      </Card>
      <DocumentLifecyclePanel document={contract} kind="contract" />
      {contract.finalizationStatus !== 'NOT_STARTED' ? <FinalArtifactCard key={contract.id} targetType="contract" documentId={contract.id} documentLabel={'hợp đồng ' + contract.code} finalizationStatus={contract.finalizationStatus} finalizationAttempts={contract.finalizationAttempts} finalizationError={contract.finalizationError} onGenerationSettled={resource.retry} /> : null}
    </Screen>
  );
}

