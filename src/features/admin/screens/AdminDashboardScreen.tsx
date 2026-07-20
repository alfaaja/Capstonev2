import type { ReactNode } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { MessageCircle, Package, ShoppingBag, Users } from 'lucide-react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { Card, AppText, Button } from '../../../components/ui';
import { Screen } from '../../../components/layout';
import type { AdminStackParamList } from '../../../navigation/types';
import { useServiceContext } from '../../../services/ServiceProvider';
import { useAdminOrdersQuery, useAdminUsersQuery, useConversationsQuery, useProductsQuery } from '../../../services/queries';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useSession } from '../../auth/session/SessionProvider';
import { AdminAccessBoundary, AdminDataNotice, formatRupiah, QueryState } from './AdminShared';

type Props = NativeStackScreenProps<AdminStackParamList, 'AdminDashboard'>;
type Destination = { label: string; route: keyof Pick<AdminStackParamList, 'AdminOrders' | 'AdminProducts' | 'AdminUsers' | 'AdminConversations' | 'AdminStoreSettings'> };

const destinations: Destination[] = [
  { label: 'Kelola pesanan', route: 'AdminOrders' },
  { label: 'Kelola produk', route: 'AdminProducts' },
  { label: 'Pengguna', route: 'AdminUsers' },
  { label: 'Percakapan', route: 'AdminConversations' },
  { label: 'Profil toko', route: 'AdminStoreSettings' },
];

export function AdminDashboardScreen({ navigation }: Props) {
  const orders = useAdminOrdersQuery();
  const users = useAdminUsersQuery();
  const products = useProductsQuery();
  const conversations = useConversationsQuery();
  const { colors, iconSizes, spacing } = useAppTheme();
  const { mode } = useServiceContext();
  const { signOut, switchMockRole } = useSession();
  const hasError = orders.error ?? users.error ?? products.error ?? conversations.error;
  const isLoading = orders.isLoading || users.isLoading || products.isLoading || conversations.isLoading;
  const completedRevenue = (orders.data ?? []).filter((order) => order.status === 'completed').reduce((total, order) => total + order.totalAmount, 0);
  const pending = (orders.data ?? []).filter((order) => order.status === 'awaiting_verification').length;

  return (
    <AdminAccessBoundary>
      <Screen contentContainerStyle={{ padding: spacing[4] }}>
        <AppText variant="heading">Dashboard operasional</AppText>
        <AppText style={{ marginTop: spacing[1], marginBottom: spacing[3] }} tone="muted">
          Ringkasan saat ini dari kontrak repository bersama.
        </AppText>
        <AdminDataNotice />
        <QueryState emptyMessage="Belum ada ringkasan untuk ditampilkan." error={hasError ?? null} isEmpty={false} isLoading={isLoading} onRetry={() => void Promise.all([orders.refetch(), users.refetch(), products.refetch(), conversations.refetch()])} />
        {!isLoading && !hasError ? (
          <FlatList
            data={destinations}
            keyExtractor={(item) => item.route}
            contentContainerStyle={{ gap: spacing[3], paddingBottom: spacing[5] }}
            ListHeaderComponent={
              <View style={{ gap: spacing[3], marginBottom: spacing[1] }}>
                <View style={styles.kpiGrid}>
                  <KpiCard icon={<Users color={colors.primary} size={iconSizes.lg} />} label="Pengguna" value={String(users.data?.length ?? 0)} />
                  <KpiCard icon={<ShoppingBag color={colors.accent} size={iconSizes.lg} />} label="Produk" value={String(products.data?.length ?? 0)} />
                  <KpiCard icon={<Package color={colors.success} size={iconSizes.lg} />} label="Pesanan" value={String(orders.data?.length ?? 0)} />
                  <KpiCard icon={<MessageCircle color={colors.primary} size={iconSizes.lg} />} label="Pendapatan selesai" value={formatRupiah(completedRevenue)} compact />
                </View>
                {pending > 0 ? <Card onPress={() => navigation.navigate('AdminOrders')}><AppText tone="accent" variant="label">{pending} pesanan menunggu verifikasi</AppText><AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">Buka daftar pesanan untuk memprosesnya.</AppText></Card> : null}
              </View>
            }
            renderItem={({ item }) => <Card accessibilityLabel={item.label} onPress={() => navigation.navigate(item.route)} elevated><AppText variant="label">{item.label}</AppText><AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">Buka daftar dan detail</AppText></Card>}
            ListFooterComponent={<View style={{ gap: spacing[2], marginTop: spacing[2] }}>{mode === 'mock' ? <Button label="Uji ganti role ke pelanggan" onPress={() => switchMockRole('customer')} variant="secondary" /> : null}<Button label="Keluar dan reset navigasi" onPress={() => void signOut()} variant="danger" /></View>}
          />
        ) : null}
      </Screen>
    </AdminAccessBoundary>
  );
}

function KpiCard({ compact = false, icon, label, value }: { compact?: boolean; icon: ReactNode; label: string; value: string }) {
  const { spacing } = useAppTheme();
  return <Card style={styles.kpiCard}><View style={{ marginBottom: spacing[2] }}>{icon}</View><AppText numberOfLines={1} variant={compact ? 'label' : 'heading'}>{value}</AppText><AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">{label}</AppText></Card>;
}

const styles = StyleSheet.create({
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  kpiCard: { width: '47%', minHeight: 116 },
});
