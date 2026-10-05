import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { FileSignature, Clock, Mail } from 'lucide-react-native';

const MOCK_DOCUMENTS = [
  {
    id: '1',
    contractName: 'Hợp đồng cung cấp dịch vụ',
    sender: 'Công ty Cổ phần XYZ',
    expiresAt: '10/10/2026',
    status: 'pending',
  },
  {
    id: '2',
    contractName: 'Hợp đồng hợp tác kinh doanh',
    sender: 'Tập đoàn ABC',
    expiresAt: '15/10/2026',
    status: 'pending',
  },
];

export default function ToSignScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cần ký</Text>
        <TouchableOpacity
          style={styles.inviteButton}
          onPress={() => router.push('/signing/enter-code')}
        >
          <Mail size={18} color="#3B82F6" />
          <Text style={styles.inviteButtonText}>Nhập mã mời</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.resultCount}>{MOCK_DOCUMENTS.length} tài liệu cần ký</Text>

        {MOCK_DOCUMENTS.length === 0 ? (
          <View style={styles.emptyState}>
            <FileSignature size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>Không có tài liệu cần ký</Text>
            <Text style={styles.emptyDescription}>
              Các tài liệu chờ chữ ký của bạn sẽ xuất hiện ở đây
            </Text>
          </View>
        ) : (
          MOCK_DOCUMENTS.map((doc) => (
            <TouchableOpacity
              key={doc.id}
              style={styles.documentCard}
              onPress={() => router.push(`/signing/sign-document?id=${doc.id}` as any)}
            >
              <View style={styles.documentIcon}>
                <FileSignature size={24} color="#F59E0B" />
              </View>
              <View style={styles.documentInfo}>
                <Text style={styles.documentName}>{doc.contractName}</Text>
                <View style={styles.metaRow}>
                  <Mail size={14} color="#6B7280" />
                  <Text style={styles.metaText}>Từ: {doc.sender}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Clock size={14} color="#6B7280" />
                  <Text style={styles.metaText}>Hết hạn: {doc.expiresAt}</Text>
                </View>
              </View>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>Chờ ký</Text>
              </View>
            </TouchableOpacity>
          ))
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
  inviteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  inviteButtonText: {
    color: '#3B82F6',
    fontSize: 14,
    fontWeight: '600',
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
  documentCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'flex-start',
  },
  documentIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
    gap: 6,
  },
  documentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaText: {
    fontSize: 13,
    color: '#6B7280',
  },
  statusBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#F59E0B',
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
  },
});
