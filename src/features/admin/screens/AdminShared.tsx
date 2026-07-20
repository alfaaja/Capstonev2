import type { PropsWithChildren } from 'react';
import { StyleSheet } from 'react-native';

import { ErrorState, LoadingState } from '../../../components/feedback';
import { AppText, Badge, Card } from '../../../components/ui';
import { useSession } from '../../auth/session/SessionProvider';
import { useServiceContext } from '../../../services/ServiceProvider';
import { useAppTheme } from '../../../theme/useAppTheme';

export const formatRupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

export function AdminAccessBoundary({ children }: PropsWithChildren) {
  const { state } = useSession();

  if (state.status !== 'authenticated' || state.session.role !== 'admin') {
    return <ErrorState message="Sesi ini tidak mempunyai peran admin." title="Akses admin tidak tersedia" />;
  }

  return <>{children}</>;
}

export function AdminDataNotice() {
  const { mode } = useServiceContext();
  const { colors, spacing } = useAppTheme();

  return (
    <Card style={[styles.notice, { backgroundColor: colors.surfaceMuted, marginBottom: spacing[3] }]}>
      <AppText variant="caption" tone="muted">
        {mode === 'mock'
          ? 'Mode mock: data operasional ini dapat diubah untuk pengujian.'
          : 'Adapter admin masih memakai mock sampai schema dan RLS backend disetujui.'}
      </AppText>
      <AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">
        Tampilan role bukan mekanisme keamanan; otorisasi harus diverifikasi oleh backend/RLS.
      </AppText>
    </Card>
  );
}

export function QueryState({
  error,
  isLoading,
  isEmpty,
  onRetry,
  emptyMessage,
}: {
  error: Error | null;
  isLoading: boolean;
  isEmpty: boolean;
  onRetry: () => void;
  emptyMessage: string;
}) {
  if (isLoading) return <LoadingState label="Memuat data admin..." />;
  if (error) return <ErrorState message={error.message} onRetry={onRetry} />;
  if (isEmpty) return <ErrorState message={emptyMessage} title="Belum ada data" />;
  return null;
}

export function OrderStatusBadge({ label }: { label: string }) {
  const tone = label === 'Selesai' ? 'success' : label === 'Dibatalkan' ? 'danger' : label === 'Diproses' ? 'primary' : 'warning';
  return <Badge label={label} tone={tone} />;
}

const styles = StyleSheet.create({
  notice: { gap: 2 },
});
