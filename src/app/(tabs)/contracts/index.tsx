import { useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Eye, FileText, Plus, SquarePen, Trash2 } from 'lucide-react-native';

import { MainHeader } from '@/components/contracthub/headers';
import { EmptyState, PageTitle, Screen, SearchField, SelectField, StatusBadge } from '@/components/contracthub/ui';
import { contracts, type Contract } from '@/data/mock';
import { navigate } from '@/lib/navigate';

const statusOptions = ['Tất cả trạng thái', 'Bản nháp', 'Chờ ký', 'Đã ký', 'Đã hoàn thành'];
const partnerOptions = ['Tất cả đối tác', 'Chưa chọn', 'Công ty TNHH A', 'Tập đoàn B'];

const statusLabel: Record<Contract['status'], string> = { draft: 'Bản nháp', signed: 'Đã ký' };

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <View className="w-1/2 pb-1.5 pr-2">
      <Text className="text-[10px] text-slate-400">{label}</Text>
      <Text className="text-[11px] font-medium text-slate-700">{value}</Text>
    </View>
  );
}

function ContractCard({ contract, onDelete }: { contract: Contract; onDelete: () => void }) {
  const isDraft = contract.status === 'draft';
  return (
    <View className="gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 gap-0.5 pr-2">
          <Text className="text-[11px] font-bold text-blue-600">{contract.code}</Text>
          <Text className="text-sm font-semibold leading-tight text-slate-900">{contract.name}</Text>
        </View>
        <StatusBadge status={contract.status} />
      </View>
      <View className="flex-row flex-wrap rounded-lg border border-slate-100 bg-slate-50/70 p-2.5 pb-1">
        <InfoCell label="Đối tác" value={contract.partner} />
        <InfoCell label="Cập nhật" value={contract.updatedAt} />
        <InfoCell label="Hiệu lực" value={contract.startDate} />
        <InfoCell label="Hết hạn" value={contract.endDate} />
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
            <Pressable onPress={() => navigate(`/contracts/${contract.id}`)} className="rounded-md p-1.5 active:bg-slate-50">
              <SquarePen size={16} color="#94a3b8" />
            </Pressable>
            <Pressable onPress={onDelete} className="rounded-md p-1.5 active:bg-slate-50">
              <Trash2 size={16} color="#94a3b8" />
            </Pressable>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export default function ContractsScreen() {
  const [items, setItems] = useState(contracts);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState(statusOptions[0]);
  const [partner, setPartner] = useState(partnerOptions[0]);

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        const text = `${item.code} ${item.name}`.toLowerCase();
        const matchQuery = text.includes(query.trim().toLowerCase());
        const matchStatus = status === statusOptions[0] || statusLabel[item.status] === status;
        const matchPartner = partner === partnerOptions[0] || item.partner === partner;
        return matchQuery && matchStatus && matchPartner;
      }),
    [items, query, status, partner],
  );

  const confirmDelete = (contract: Contract) =>
    Alert.alert('Xoá hợp đồng', `Bạn có chắc muốn xoá ${contract.name}?`, [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Xoá', style: 'destructive', onPress: () => setItems((prev) => prev.filter((item) => item.id !== contract.id)) },
    ]);

  return (
    <Screen header={<MainHeader variant="contracts" />} contentClassName="px-4 pt-4 pb-6 gap-4">
      <PageTitle
        eyebrow="TÀI LIỆU"
        title="Hợp đồng"
        description="Tìm kiếm, theo dõi trạng thái và mở không gian làm việc của từng hợp đồng."
      />

      <View className="gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <SearchField placeholder="Tìm theo mã hoặc tên hợp đồng..." value={query} onChangeText={setQuery} />
        <View className="flex-row gap-2">
          <SelectField compact className="flex-1" options={statusOptions} value={status} onChange={setStatus} />
          <SelectField compact className="flex-1" options={partnerOptions} value={partner} onChange={setPartner} />
        </View>
        {filtered.length > 0 ? (
          <View className="flex-row items-center justify-between border-t border-slate-100 pt-2">
            <Text className="text-[11px] text-slate-500">Kết quả lọc:</Text>
            <Text className="text-[11px] font-semibold text-slate-700">{filtered.length} hợp đồng</Text>
          </View>
        ) : (
          <View className="items-end pt-1">
            <Text className="text-[11px] font-medium text-slate-400">0 hợp đồng</Text>
          </View>
        )}
      </View>

      {filtered.length > 0 ? (
        <View className="gap-3">
          {filtered.map((contract) => (
            <ContractCard key={contract.id} contract={contract} onDelete={() => confirmDelete(contract)} />
          ))}
        </View>
      ) : (
        <EmptyState
          icon={FileText}
          title="Chưa có hợp đồng"
          description="Tạo hợp đồng bản nháp để bắt đầu quản lý tài liệu và phiên bản."
          actionLabel="Tạo hợp đồng đầu tiên"
          actionIcon={Plus}
          onAction={() => navigate('/contracts/create')}
        />
      )}
    </Screen>
  );
}
