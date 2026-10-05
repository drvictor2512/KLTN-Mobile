import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Plus, Users, Mail, Phone } from 'lucide-react-native';

const MOCK_PARTNERS = [
  {
    id: '1',
    name: 'Công ty TNHH Phát triển phần mềm ABC',
    email: 'contact@abc-software.com',
    phone: '0901234567',
  },
  {
    id: '2',
    name: 'Tập đoàn Viễn thông & Công nghệ DEF',
    email: 'info@def-telecom.vn',
    phone: '0912345678',
  },
];

export default function PartnersScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Đối tác</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/partners/add')}
        >
          <Plus size={20} color="#fff" />
          <Text style={styles.addButtonText}>Thêm</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          Danh sách chỉ bao gồm đối tác thuộc tài khoản hiện tại.
        </Text>
      </View>

      <ScrollView style={styles.content}>
        <Text style={styles.resultCount}>{MOCK_PARTNERS.length} đối tác</Text>

        {MOCK_PARTNERS.length === 0 ? (
          <View style={styles.emptyState}>
            <Users size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>Chưa có đối tác</Text>
            <Text style={styles.emptyDescription}>
              Thêm đối tác để sử dụng khi tạo và quản lý hợp đồng.
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => router.push('/partners/add')}
            >
              <Text style={styles.emptyButtonText}>Tạo đối tác đầu tiên</Text>
            </TouchableOpacity>
          </View>
        ) : (
          MOCK_PARTNERS.map((partner) => (
            <TouchableOpacity
              key={partner.id}
              style={styles.partnerCard}
            >
              <View style={styles.partnerIcon}>
                <Users size={24} color="#3B82F6" />
              </View>
              <View style={styles.partnerInfo}>
                <Text style={styles.partnerName}>{partner.name}</Text>
                <View style={styles.contactRow}>
                  <Mail size={14} color="#6B7280" />
                  <Text style={styles.contactText}>{partner.email}</Text>
                </View>
                <View style={styles.contactRow}>
                  <Phone size={14} color="#6B7280" />
                  <Text style={styles.contactText}>{partner.phone}</Text>
                </View>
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  infoBox: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#DBEAFE',
  },
  infoText: {
    fontSize: 13,
    color: '#1E40AF',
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
  partnerCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  partnerIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  partnerInfo: {
    flex: 1,
    gap: 6,
  },
  partnerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  contactText: {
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
