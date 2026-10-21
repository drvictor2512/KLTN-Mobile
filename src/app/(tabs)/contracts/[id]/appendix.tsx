import { archiveOptions, archiveScopes } from '@/lib/document-lifecycle/utils';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { FileText, Pencil, Plus, Trash2 } from 'lucide-react-native';
import { Avatar } from '@/components/contracthub/brand';
import { BackBar, ContractTabs } from '@/components/contracthub/headers';
import { Card, EmptyState, Screen, SearchField, SecondaryButton, SelectField, StatusBadge } from '@/components/contracthub/ui';
import { ContractApiState } from '@/components/contracthub/contract-api-state';
import { DeleteAppendixDialog } from '@/components/appendices/delete-appendix-dialog';
import { listAppendices } from '@/lib/appendices/api';
import { appendixStatusLabels, type Appendix, type AppendixStatus } from '@/lib/appendices/types';
import { appendixChangesDisabledReason, appendixDate, appendixError, canChangeAppendix } from '@/lib/appendices/utils';
import { useAppendixResource } from '@/lib/appendices/use-appendix-resource';
import { statusLabels } from '@/lib/contracts/types';
import { getContract, openDocument } from '@/lib/contracts/api';
import { navigate } from '@/lib/navigate';
import { onDeletion, removeDeletedPageItem } from '@/lib/api/deletion-events';

const statuses = Object.keys(appendixStatusLabels) as AppendixStatus[];
const statusOptions = ['Tất cả trạng thái', ...statuses.map(status => appendixStatusLabels[status])];
export default function ContractAppendixScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const contractResource = useAppendixResource(useCallback(() => getContract(id), [id]));
  const [archive, setArchive] = useState('Đang làm việc');
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AppendixStatus>();
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Appendix>();
  const [error, setError] = useState('');
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    const timer = setTimeout(() => { setSearch(query.trim()); setPage(1); }, 300);
    return () => clearTimeout(timer);
  }, [query]);
  const resource = useAppendixResource(useCallback(signal => listAppendices(id, { archive: archiveScopes[archiveOptions.indexOf(archive)] ?? 'working', page, limit: 20, ...(search ? { search } : {}), ...(status ? { status } : {}) }, signal), [id, page, search, status, archive]));
  const { updateData, retry } = resource;
  const retryContract = contractResource.retry;
  useEffect(() => onDeletion(event => {
    if (event.entity !== 'appendix' || (event.contractId && event.contractId !== id)) return;
    updateData(previous => removeDeletedPageItem(previous, event.id));
    retry(); retryContract();
  }), [id, updateData, retry, retryContract]);
  useEffect(() => {
    if (resource.data && page > Math.max(1, resource.data.totalPages)) setPage(Math.max(1, resource.data.totalPages));
  }, [resource.data, page]);
  if (!contractResource.data) return <ContractApiState error={contractResource.error} retry={contractResource.retry} />;
  const contract = contractResource.data;
  const disabledReason = appendixChangesDisabledReason(contract.status, contract.archivedAt);
  const canCreate = !disabledReason;
  const hasFilters = Boolean(search || status || archive !== 'Đang làm việc');
  const create = () => { if (canCreate) navigate('/contracts/' + id + '/appendices/new'); };
  const openFile = async (appendix: Appendix) => { try { await openDocument(appendix.fileUrl); } catch (cause) { if (mounted.current) setError(appendixError(cause)); } };
  return <Screen header={<View>
    <View className="border-b border-gray-100 bg-white px-4 pb-3 pt-2">
      <BackBar label="Danh sách hợp đồng" fallback="/contracts" right={<Avatar initials="T" className="border-2 border-blue-100" />} />
      <View className="mt-3 flex-row items-start justify-between"><View className="flex-1 pr-2"><Text className="text-xl font-bold leading-tight text-gray-900">Phụ lục hợp đồng</Text><Text className="mt-0.5 text-[13px] text-gray-500">{contract.code} · {contract.title}</Text><View className="mt-1.5 self-start rounded bg-gray-100 px-2 py-0.5"><Text className="text-[11px] font-medium text-gray-600">{statusLabels[contract.status]}</Text></View></View>
        {canCreate ? <Pressable onPress={create} className="flex-row items-center rounded-lg bg-brand px-3.5 py-2.5 shadow-sm shadow-blue-500/20 active:opacity-80"><Plus size={16} color="#fff" /><Text className="ml-1 text-xs font-semibold text-white">Tạo phụ lục</Text></Pressable> : null}
      </View>
    </View><ContractTabs active="appendix" contractId={id} variant="soft" />
  </View>} contentClassName="px-4 py-4 gap-4">
    <View className="gap-2.5 rounded-xl border border-gray-200/80 bg-white p-3 shadow-sm"><SelectField compact options={archiveOptions} value={archive} onChange={value => { setArchive(value); setPage(1); }} /><SearchField placeholder="Tìm theo mã hoặc tên phụ lục..." value={query} onChangeText={setQuery} />
      <View className="flex-row items-start justify-between gap-2 pt-0.5"><SelectField compact className="w-44" options={statusOptions} value={status ? appendixStatusLabels[status] : statusOptions[0]} onChange={label => { setStatus(statuses.find(value => appendixStatusLabels[value] === label)); setPage(1); }} /><Text className="pt-1.5 text-xs font-medium text-gray-400">{resource.data ? resource.data.total + ' phụ lục' : 'Đang tải...'}</Text></View>
    </View>
    {disabledReason ? <Text className="text-xs text-amber-700">{disabledReason}</Text> : null}
    {error ? <Text accessibilityRole="alert" className="text-xs text-rose-600">{error}</Text> : null}
    {resource.loading ? <ActivityIndicator color="#0052cc" /> : null}
    {resource.error ? <Card className="gap-3"><Text accessibilityRole="alert" className="text-xs text-rose-600">{resource.error}</Text><SecondaryButton label="Thử lại" onPress={resource.retry} /></Card> : null}
    {resource.data?.data.length === 0 ? <EmptyState icon={FileText} iconRound={false} title={hasFilters ? 'Không tìm thấy phụ lục' : 'Chưa có phụ lục'} description={hasFilters ? 'Thử thay đổi từ khoá hoặc trạng thái để tìm phụ lục.' : 'Tạo phụ lục để quản lý tài liệu bổ sung cho hợp đồng.'} actionLabel={hasFilters ? 'Xoá bộ lọc' : canCreate ? 'Tạo phụ lục đầu tiên' : undefined} actionIcon={hasFilters ? undefined : Plus} onAction={hasFilters ? () => { setQuery(''); setSearch(''); setStatus(undefined); setArchive('Đang làm việc'); setPage(1); } : create} className="border-2 border-blue-200" /> : null}
    {resource.data?.data.map(appendix => <Card key={appendix.id} className="gap-3">
      <Pressable onPress={() => navigate('/contracts/' + id + '/appendices/' + appendix.id)} className="gap-2"><View className="flex-row items-center justify-between"><Text className="font-mono text-xs font-semibold text-brand">{appendix.code}</Text><View className="items-end gap-1"><StatusBadge status={appendix.status} />{appendix.archivedAt ? <Text className="text-[10px] text-slate-500">Đã lưu trữ</Text> : null}</View></View><Text className="text-sm font-semibold text-slate-900">{appendix.title}</Text></Pressable>
      <Text className="text-xs text-slate-500">Ngày hiệu lực: {appendixDate(appendix.effectiveDate)}</Text><Text className="text-[11px] text-slate-500">Cập nhật: {new Date(appendix.updatedAt).toLocaleString('vi-VN')}</Text><Text numberOfLines={1} className="font-mono text-[10px] text-slate-500">SHA-256: {appendix.fileHash}</Text>
      <View className="flex-row flex-wrap gap-2"><SecondaryButton label="Chi tiết" onPress={() => navigate('/contracts/' + id + '/appendices/' + appendix.id)} /><SecondaryButton label="Mở file" onPress={() => void openFile(appendix)} />
        {canChangeAppendix(contract.status, appendix.status, contract.archivedAt, appendix.archivedAt) ? <><SecondaryButton label="Sửa" icon={Pencil} onPress={() => navigate('/contracts/' + id + '/appendices/' + appendix.id + '/edit')} /><SecondaryButton label="Xoá" icon={Trash2} onPress={() => setDeleteTarget(appendix)} /></> : null}
      </View>
    </Card>)}
    {resource.data ? <View className="flex-row items-center justify-between gap-2"><Pressable disabled={page <= 1 || resource.loading} onPress={() => setPage(value => value - 1)} className={`rounded-lg border border-slate-200 bg-white px-3 py-2 ${page <= 1 ? 'opacity-40' : ''}`}><Text className="text-xs text-slate-600">Trang trước</Text></Pressable><Text className="text-xs text-slate-500">{resource.data.page} / {Math.max(1, resource.data.totalPages)}</Text><Pressable disabled={page >= resource.data.totalPages || resource.loading} onPress={() => setPage(value => value + 1)} className={`rounded-lg border border-slate-200 bg-white px-3 py-2 ${page >= resource.data.totalPages ? 'opacity-40' : ''}`}><Text className="text-xs text-slate-600">Trang sau</Text></Pressable></View> : null}
    {deleteTarget ? <DeleteAppendixDialog appendix={deleteTarget} contractStatus={contract.status} onClose={() => setDeleteTarget(undefined)} onDeleted={() => setDeleteTarget(undefined)} /> : null}
  </Screen>;
}
