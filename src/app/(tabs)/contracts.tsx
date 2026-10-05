import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Search, Plus, FileText, Clock, CheckCircle, FileEdit } from 'lucide-react-native';

const MOCK_CONTRACTS = [
  {
    id: '1',
    code: 'MX-XEHONDA',
    name: 'Hợp đồng mua xe',
    partner: 'Công ty TNHH ABC',
    status: 'draft',
    updatedAt: '4 thg 10, 2026',
  },
  {
    id: '2',
    code: 'HD-DICHVU-001',
    name: 'Hợp đồng cung cấp dịch vụ',
    partner: 'Công ty Cổ phần XYZ',
    status: 'pending',
    updatedAt: '3 thg 10, 2026',
  },
  {
    id: '3',
    code: 'HD-MUABAN-2026',
    name: 'Hợp đồng mua bán hàng hóa',
    partner: 'Công ty TNHH DEF',
    status: 'completed',
    updatedAt: '1 thg 10, 2026',
  },
];

type ContractStatus = 'all' | 'draft' | 'pending' | 'completed';

export default function ContractsScreen() {
  const [statusFilter, setStatusFilter] = useState<ContractStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredContracts = MOCK_CONTRACTS.filter(contract => {
    const matchesStatus = statusFilter === 'all' || contract.status === statusFilter;
    const matchesSearch = contract.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          contract.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return '#9CA3AF';
      case 'pending': return '#F59E0B';
      case 'completed': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'draft': return 'Bản nháp';
      case 'pending': return 'Chờ ký';
      case 'completed': return 'Hoàn tất';
      default: return status;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return FileEdit;
      case 'pending': return Clock;
      case 'completed': return CheckCircle;
      default: return FileText;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hợp đồng</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push('/contracts/create')}
        >
          <Plus size={20} color="#fff" />
          <Text style={styles.createButtonText}>Tạo mới</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Search size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Tìm kiếm hợp đồng..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterChip, statusFilter === 'all' && styles.filterChipActive]}
          onPress={() => setStatusFilter('all')}
        >
          <Text style={[styles.filterText, statusFilter === 'all' && styles.filterTextActive]}>
            Tất cả
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterChip, statusFilter === 'draft' && styles.filterChipActive]}
          onPress={() => setStatusFilter('draft')}
        >
          <Text style={[styles.filterText, statusFilter === 'draft' && styles.filterTextActive]}>
            Bản nháp
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterChip, statusFilter === 'pending' && styles.filterChipActive]}
          onPress={() => setStatusFilter('pending')}
        >
          <Text style={[styles.filterText, statusFilter === 'pending' && styles.filterTextActive]}>
            Chờ ký
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterChip, statusFilter === 'completed' && styles.filterChipActive]}
          onPress={() => setStatusFilter('completed')}
        >
          <Text style={[styles.filterText, statusFilter === 'completed' && styles.filterTextActive]}>
            Hoàn tất
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <ScrollView style={styles.content}>
        <Text style={styles.resultCount}>{filteredContracts.length} hợp đồng</Text>

        {filteredContracts.length === 0 ? (
          <View style={styles.emptyState}>
            <FileText size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>Chưa có hợp đồng</Text>
            <Text style={styles.emptyDescription}>
              Tạo hợp đồng đầu tiên để bắt đầu quản lý các giao dịch của bạn
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => router.push('/contracts/create')}
            >
              <Text style={styles.emptyButtonText}>Tạo hợp đồng đầu tiên</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredContracts.map((contract) => {
            const StatusIcon = getStatusIcon(contract.status);
            return (
              <TouchableOpacity
                key={contract.id}
                style={styles.contractCard}
                onPress={() => router.push(`/contracts/${contract.id}`)}
              >
                <View style={styles.contractHeader}>
                  <View style={styles.contractTitleContainer}>
                    <Text style={styles.contractName}>{contract.name}</Text>
                    <Text style={styles.contractCode}>{contract.code}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(contract.status)}20` }]}>
                    <StatusIcon size={14} color={getStatusColor(contract.status)} />
                    <Text style={[styles.statusText, { color: getStatusColor(contract.status) }]}>
                      {getStatusText(contract.status)}
                    </Text>
                  </View>
                </View>
                <View style={styles.contractMeta}>
                  <Text style={styles.metaText}>Đối tác: {contract.partner}</Text>
                  <Text style={styles.metaText}>Cập nhật: {contract.updatedAt}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111827',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  createButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
  },
  filterContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    marginRight: 8,
  },
  filterChipActive: {
    backgroundColor: '#3B82F6',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterTextActive: {
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  resultCount: {
    fontSize: 14,
    color: '#6B7280',
    marginVertical: 16,
  },
  contractCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  contractHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  contractTitleContainer: {
    flex: 1,
    marginRight: 12,
  },
  contractName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  contractCode: {
    fontSize: 13,
    color: '#6B7280',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  contractMeta: {
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: '#6B7280',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
