import { FlatList, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback';
import { Screen } from '../../../components/layout';
import { AppText, Button, Card } from '../../../components/ui';
import { orderStatusLabels, type OrderStatusCode } from '../../../domain';
import type { AdminStackParamList } from '../../../navigation/types';
import { useAdminOrdersQuery, useOrderQuery, useUpdateOrderStatusMutation } from '../../../services/queries';
import { useAppTheme } from '../../../theme/useAppTheme';
import { AdminAccessBoundary, AdminDataNotice, formatRupiah, OrderStatusBadge } from './AdminShared';

type ListProps = NativeStackScreenProps<AdminStackParamList, 'AdminOrders'>;
type DetailProps = NativeStackScreenProps<AdminStackParamList, 'AdminOrderDetail'>;

export function AdminOrdersScreen({ navigation }: ListProps) {
  const query = useAdminOrdersQuery();
  const { spacing } = useAppTheme();

  return <AdminAccessBoundary><Screen edges={['right', 'bottom', 'left']} contentContainerStyle={{ padding: spacing[4] }}>
    <AdminDataNotice />
    {query.isLoading ? <LoadingState label="Memuat pesanan..." /> : query.error ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : !query.data?.length ? <EmptyState message="Pesanan baru akan muncul di sini." title="Belum ada pesanan" /> : (
      <FlatList
        data={query.data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: spacing[3], paddingBottom: spacing[5] }}
        ListHeaderComponent={<AppText style={{ marginBottom: spacing[1] }} tone="muted" variant="caption">{query.data.length} pesanan operasional</AppText>}
        renderItem={({ item }) => <Card accessibilityLabel={`Detail ${item.id}`} onPress={() => navigation.navigate('AdminOrderDetail', { orderId: item.id })} elevated>
          <View style={styles.row}><View style={styles.grow}><AppText variant="label">{item.id}</AppText><AppText style={{ marginTop: 3 }} tone="muted" variant="caption">{item.customerName} · {new Date(item.createdAt).toLocaleDateString('id-ID')}</AppText></View><OrderStatusBadge label={orderStatusLabels[item.status]} /></View>
          <AppText style={{ marginTop: spacing[2] }} tone="accent" variant="label">{formatRupiah(item.totalAmount)}</AppText>
        </Card>}
      />
    )}
  </Screen></AdminAccessBoundary>;
}

export function AdminOrderDetailScreen({ route }: DetailProps) {
  const query = useOrderQuery(route.params.orderId);
  const update = useUpdateOrderStatusMutation();
  const { spacing } = useAppTheme();
  const transitions: OrderStatusCode[] = ['awaiting_verification', 'processing', 'shipped', 'completed', 'cancelled'];

  if (query.isLoading) return <Screen edges={['right', 'bottom', 'left']}><LoadingState label="Memuat detail pesanan..." /></Screen>;
  if (query.error || !query.data) return <Screen edges={['right', 'bottom', 'left']}><ErrorState message={query.error?.message ?? 'Pesanan tidak ditemukan.'} onRetry={() => void query.refetch()} /></Screen>;
  const order = query.data;
  return <AdminAccessBoundary><Screen scroll edges={['right', 'bottom', 'left']} contentContainerStyle={{ padding: spacing[4], gap: spacing[3] }}>
    <AdminDataNotice />
    <Card elevated><AppText variant="heading">{order.id}</AppText><View style={{ marginTop: spacing[2], alignSelf: 'flex-start' }}><OrderStatusBadge label={orderStatusLabels[order.status]} /></View><AppText style={{ marginTop: spacing[3] }} tone="accent" variant="title">{formatRupiah(order.totalAmount)}</AppText></Card>
    <Card><AppText variant="label">Pelanggan</AppText><AppText style={{ marginTop: spacing[1] }}>{order.customerName}</AppText><AppText tone="muted" variant="caption">{order.customerPhone}</AppText><AppText style={{ marginTop: spacing[2] }} tone="muted" variant="caption">{order.addressLabel ?? 'Alamat belum tersedia'}</AppText></Card>
    <Card><AppText variant="label">Ubah status</AppText><AppText style={{ marginTop: spacing[1], marginBottom: spacing[3] }} tone="muted" variant="caption">Aksi ini hanya berjalan lewat adapter yang telah diotorisasi backend. Pada konfigurasi saat ini masih mock.</AppText><View style={{ gap: spacing[2] }}>{transitions.map((status) => <Button disabled={status === order.status || update.isPending} key={status} label={orderStatusLabels[status]} loading={update.isPending && status !== order.status} onPress={() => update.mutate({ id: order.id, input: { status } })} variant={status === 'cancelled' ? 'danger' : 'secondary'} />)}</View>{update.error ? <AppText style={{ marginTop: spacing[2] }} tone="danger" variant="caption">{update.error.message}</AppText> : null}</Card>
  </Screen></AdminAccessBoundary>;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 }, grow: { flex: 1 } });
