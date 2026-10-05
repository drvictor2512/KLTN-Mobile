import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { FileText, Users, Clock, Plus } from 'lucide-react-native';

export default function DashboardScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Xin chào,</Text>
            <Text style={styles.userName}>Trần Thắng</Text>
          </View>
          <View style={styles.headerRight}>
            <Text style={styles.time}>9:41</Text>
            <Text style={styles.brand}>ContractHub</Text>
          </View>
        </View>

        {/* Notice */}
        <View style={styles.notice}>
          <Text style={styles.noticeText}>
            🔒 Không gian làm việc được bảo vệ
          </Text>
        </View>

        {/* Create Contract CTA */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push('/contracts/create')}
        >
          <Plus size={24} color="#FFFFFF" />
          <Text style={styles.createButtonText}>Tạo hợp đồng mới</Text>
        </TouchableOpacity>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <FileText size={32} color="#208AEF" />
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Hợp đồng</Text>
          </View>
          <View style={styles.statCard}>
            <Users size={32} color="#208AEF" />
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Đối tác</Text>
          </View>
          <View style={styles.statCard}>
            <Clock size={32} color="#208AEF" />
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Chờ ký</Text>
          </View>
        </View>

        {/* Recent Contracts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Hợp đồng gần đây</Text>
          <View style={styles.emptyState}>
            <FileText size={48} color="#CCC" />
            <Text style={styles.emptyStateText}>Chưa có hợp đồng</Text>
            <Text style={styles.emptyStateSubtext}>
              Tạo hợp đồng đầu tiên của bạn
            </Text>
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thao tác nhanh</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/contracts/create')}
            >
              <FileText size={24} color="#208AEF" />
              <Text style={styles.actionButtonText}>Tạo hợp đồng</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/partners/add')}
            >
              <Users size={24} color="#208AEF" />
              <Text style={styles.actionButtonText}>Thêm đối tác</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/signing/enter-code')}
            >
              <Clock size={24} color="#208AEF" />
              <Text style={styles.actionButtonText}>Ký với lời mời</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/(tabs)/to-sign')}
            >
              <FileText size={24} color="#208AEF" />
              <Text style={styles.actionButtonText}>Tài liệu cần ký</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  greeting: {
    fontSize: 14,
    color: '#666',
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  time: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  brand: {
    fontSize: 16,
    fontWeight: '600',
    color: '#208AEF',
  },
  notice: {
    backgroundColor: '#FFF9E6',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#FFE999',
  },
  noticeText: {
    fontSize: 14,
    color: '#856404',
  },
  createButton: {
    backgroundColor: '#208AEF',
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A1A1A',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 32,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginTop: 16,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginTop: 8,
    textAlign: 'center',
  },
});
