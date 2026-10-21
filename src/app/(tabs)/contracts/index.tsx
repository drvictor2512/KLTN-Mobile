import { archiveOptions, archiveScopes } from '@/lib/document-lifecycle/utils';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Eye, FileText, Plus, SquarePen, Trash2 } from 'lucide-react-native';

import { MainHeader } from '@/components/contracthub/headers';
import { EmptyState, PageTitle, Screen, SearchField, SelectField, StatusBadge } from '@/components/contracthub/ui';
import { listContracts, listContractPartners, deleteContract } from '@/lib/contracts/api';
import { statusLabels, type Contract, type ContractStatus, type Partner } from '@/lib/contracts/types';
import { useContractResource, errorMessage } from '@/lib/contracts/use-contract-resource';
import { navigate } from '@/lib/navigate';
import { onDeletion, removeDeletedPageItem } from '@/lib/api/deletion-events';

const statuses = Object.keys(statusLabels) as ContractStatus[];
const statusOptions = ['Tất cả trạng thái', ...statuses.map(value => statusLabels[value])];

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <View className="w-1/2 pb-1.5 pr-2">
      <Text className="text-[10px] text-slate-400">{label}</Text>
      <Text className="text-[11px] font-medium text-slate-700">{value}</Text>
    </View>
  );
}

function ContractCard({ contract, onDelete, deleting }: { contract: Contract; onDelete: () => void; deleting: boolean }) {
  const isDraft = contract.status === 'DRAFT' && !contract.archivedAt;
  return (
    <View className="gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 gap-0.5 pr-2">
          <Text className="text-[11px] font-bold text-blue-600">{contract.code}</Text>
          <Text className="text-sm font-semibold leading-tight text-slate-900">{contract.title}</Text>
        </View>
        <View className="items-end gap-1"><StatusBadge status={contract.status} />{contract.archivedAt ? <Text className="text-[10px] text-slate-500">Đã lưu trữ</Text> : null}</View>
      </View>
      <View className="flex-row flex-wrap rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 pb-1">
        <InfoCell label="Đối tác" value={contract.partner?.name ?? 'Chưa chọn'} />
        <InfoCell label="Cập nhật" value={contract.updatedAt ? new Date(contract.updatedAt).toLocaleDateString('vi-VN') : '—'} />
        <InfoCell label="Hiệu lực" value={contract.effectiveDate ? new Date(contract.effectiveDate).toLocaleDateString('vi-VN') : '—'} />
        <InfoCell label="Hết hạn" value={contract.expiryDate ? new Date(contract.expiryDate).toLocaleDateString('vi-VN') : '—'} />
      </View>
      <View className={`flex-row items-center pt-1 ${isDraft ? 'justify-between' : 'justify-end'}`}>
        <Pressable
          onPress={() => navigate(`/contracts/${contract.id}`)}
          className="flex-row items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 shadow-sm active:bg-slate-100">
          <Eye size={14} color="#64748b" />
          <Text className="text-xs font-semibold text-slate-700">Xem</Text>
        </Pressable>
        {isDraft ? (
          <View className="flex-row items-center gap-2">
            <Pressable onPress={() => navigate(`/contracts/${contract.id}/edit`)} className="rounded-md p-1.5 active:bg-slate-50">
              <SquarePen size={16} color="#94a3b8" />
            </Pressable>
            <Pressable disabled={deleting} onPress={onDelete} className="rounded-md p-1.5 active:bg-slate-50">
              <Trash2 size={16} color="#94a3b8" />
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export default function ContractsScreen() {
  const [archive, setArchive] = useState('Đang làm việc');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(statusOptions[0]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [partner, setPartner] = useState('Tất cả đối tác');
  const [partnerError, setPartnerError] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(false);
  const deleteLock = useRef(false);
  const partnerRequest = useRef<AbortController | null>(null);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useFocusEffect(useCallback(() => {
    const controller = new AbortController();
    partnerRequest.current = controller;
    setPartnerError('');
    void listContractPartners(controller.signal).then(values => {
      if (controller.signal.aborted) return;
      setPartners(values);
      setPartner(current => {
        const selected = values.find(item => item.id === current.split(' · ').pop());
        return selected ? selected.name + ' · ' + selected.id : 'Tất cả đối tác';
      });
    }).catch(cause => { if (!controller.signal.aborted) setPartnerError(errorMessage(cause)); });
    return () => controller.abort();
  }, []));
  const partnerOptions = ['Tất cả đối tác', ...partners.map(item => item.name + ' · ' + item.id)];
  const load = useCallback(() => listContracts({
    archive: archiveScopes[archiveOptions.indexOf(archive)] ?? 'working',
    page, limit: 10, search: query.trim() || undefined,
    status: statuses.find(value => statusLabels[value] === status),
    partnerId: partners.find(item => item.name + ' · ' + item.id === partner)?.id,
  }), [page, query, status, partner, partners, archive]);
  const resource = useContractResource(load);
  const { updateData, retry } = resource;
  useEffect(() => onDeletion(event => {
    if (event.entity === 'contract') {
      updateData(previous => removeDeletedPageItem(previous, event.id));
      retry();
    } else if (event.entity === 'partner') {
      partnerRequest.current?.abort();
      setPartners(previous => previous.filter(item => item.id !== event.id));
      setPartner(previous => previous.split(' · ').pop() === event.id ? 'Tất cả đối tác' : previous);
      updateData(previous => previous ? { ...previous, data: previous.data.map(contract => contract.partnerId === event.id ? { ...contract, partnerId: null, partner: null } : contract) } : previous);
      retry();
    }
  }), [updateData, retry]);
  useEffect(() => {
    if (resource.data && page > Math.max(1, resource.data.totalPages)) setPage(Math.max(1, resource.data.totalPages));
  }, [resource.data, page]);
  const filtered = resource.data?.data ?? [];
  const confirmDelete = (contract: Contract) => {
    if (deleteLock.current || contract.status !== 'DRAFT') return;
    Alert.alert('Xoá hợp đồng', 'Bạn có chắc muốn xoá ' + contract.title + '?', [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Xoá', style: 'destructive', onPress: async () => {
        if (deleteLock.current || !mounted.current) return;
        deleteLock.current = true;
        setDeleting(true);
        try { await deleteContract(contract.id); }
        catch (error) { if (mounted.current) Alert.alert('Không thể xoá', errorMessage(error)); }
        finally { deleteLock.current = false; if (mounted.current) setDeleting(false); }
      } },
    ]);
  };

  return (
    <Screen header={<MainHeader variant="contracts" />} contentClassName="px-4 pt-4 pb-6 gap-4">
      <PageTitle
        eyebrow="TÀI LIỆU"
        title="Hợp đồng"
        description="Tìm kiếm, theo dõi trạng thái và mở không gian làm việc của từng hợp đồng."
      />

      <View className="gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <SelectField compact options={archiveOptions} value={archive} onChange={value => { setArchive(value); setPage(1); }} />
        <SearchField placeholder="Tìm theo mã hoặc tên hợp đồng..." value={query} onChangeText={value => { setQuery(value); setPage(1); }} />
        <View className="flex-row gap-2">
          <SelectField compact className="flex-1" options={statusOptions} value={status} onChange={value => { setStatus(value); setPage(1); }} />
          <SelectField compact className="flex-1" options={partnerOptions} value={partner} onChange={value => { setPartner(value); setPage(1); }} />
        </View>
        {filtered.length > 0 ? (
          <View className="flex-row items-center justify-between border-t border-slate-100 pt-2">
            <Text className="text-[11px] text-slate-500">Kết quả lọc:</Text>
            <Text className="text-[11px] font-semibold text-slate-700">{resource.data?.total ?? 0} hợp đồng</Text>
          </View>
        ) : (
          <View className="items-end pt-1">
            <Text className="text-[11px] font-medium text-slate-400">0 hợp đồng</Text>
          </View>
        )}
      </View>

      {partnerError ? <Text className="text-xs text-rose-600">{partnerError}</Text> : null}
      {resource.error ? (
        <Pressable onPress={resource.retry}><Text className="text-xs text-rose-600">{resource.error} · Thử lại</Text></Pressable>
      ) : null}
      {resource.loading && !resource.data ? <Text className="text-xs text-slate-500">Đang tải...</Text> : filtered.length > 0 ? (
        <View className="gap-3">
          {filtered.map((contract) => (
            <ContractCard key={contract.id} contract={contract} deleting={deleting} onDelete={() => confirmDelete(contract)} />
          ))}
        </View>
      ) : resource.data ? (
        <EmptyState
          icon={FileText}
          title="Chưa có hợp đồng"
          description="Tạo hợp đồng bản nháp để bắt đầu quản lý tài liệu và phiên bản."
          actionLabel="Tạo hợp đồng đầu tiên"
          actionIcon={Plus}
          onAction={() => navigate('/contracts/create')}
        />
      ) : null}
      {resource.data && resource.data.totalPages > 1 ? <View className="flex-row items-center justify-between">
        <Pressable disabled={page <= 1 || resource.loading} onPress={() => setPage(page - 1)}><Text>Trang trước</Text></Pressable>
        <Text>{page}/{resource.data.totalPages}</Text>
        <Pressable disabled={page >= resource.data.totalPages || resource.loading} onPress={() => setPage(page + 1)}><Text>Trang sau</Text></Pressable>
      </View> : null}
    </Screen>
  );
}

