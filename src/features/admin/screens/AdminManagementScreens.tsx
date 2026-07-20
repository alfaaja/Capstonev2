import { useState } from 'react';
import { FlatList, StyleSheet, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback';
import { Screen } from '../../../components/layout';
import { AppText, Button, Card, RemoteImage } from '../../../components/ui';
import type { AdminStackParamList } from '../../../navigation/types';
import { useConversationsQuery, useMessagesQuery, useProductQuery, useProductsQuery, useSendMessageMutation, useStoreQuery, useAdminUsersQuery } from '../../../services/queries';
import { useAppTheme } from '../../../theme/useAppTheme';
import { AdminAccessBoundary, AdminDataNotice, formatRupiah } from './AdminShared';

type Props<RouteName extends keyof AdminStackParamList> = NativeStackScreenProps<AdminStackParamList, RouteName>;

export function AdminProductsScreen({ navigation }: Props<'AdminProducts'>) {
  const query = useProductsQuery(); const { spacing } = useAppTheme();
  return <AdminAccessBoundary><Screen edges={['right', 'bottom', 'left']} contentContainerStyle={{ padding: spacing[4] }}><AdminDataNotice />
    {query.isLoading ? <LoadingState label="Memuat produk..." /> : query.error ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : !query.data?.length ? <EmptyState message="Produk akan tampil di sini." title="Belum ada produk" /> : <FlatList data={query.data} keyExtractor={(item) => item.id} contentContainerStyle={{ gap: spacing[3], paddingBottom: spacing[5] }} ListHeaderComponent={<Button label="Tambah produk" onPress={() => navigation.navigate('AdminProductForm')} variant="secondary" style={{ marginBottom: spacing[3] }} />} renderItem={({ item }) => <Card onPress={() => navigation.navigate('AdminProductForm', { productId: item.id })} elevated><View style={styles.row}><RemoteImage style={styles.productImage} uri={item.imageUrls[0]} /><View style={styles.grow}><AppText numberOfLines={2} variant="label">{item.name}</AppText><AppText style={{ marginTop: 3 }} tone="muted" variant="caption">{item.category} · {item.soldCount} terjual</AppText><AppText style={{ marginTop: spacing[1] }} tone="accent" variant="label">{formatRupiah(item.price)}</AppText></View></View></Card>} />}
  </Screen></AdminAccessBoundary>;
}

export function AdminProductFormScreen({ route }: Props<'AdminProductForm'>) {
  const query = useProductQuery(route.params?.productId); const { spacing } = useAppTheme();
  const isNew = !route.params?.productId;
  if (isNew) return <AdminAccessBoundary><Screen scroll edges={['right', 'bottom', 'left']} contentContainerStyle={{ padding: spacing[4], gap: spacing[3] }}><AdminDataNotice /><Card><AppText variant="heading">Tambah produk</AppText><AppText style={{ marginTop: spacing[2] }} tone="muted">Kontrak mutasi produk dan policy admin belum disetujui. Form tulis sengaja belum diaktifkan.</AppText></Card></Screen></AdminAccessBoundary>;
  if (query.isLoading) return <Screen><LoadingState label="Memuat produk..." /></Screen>;
  if (query.error || !query.data) return <Screen><ErrorState message={query.error?.message ?? 'Produk tidak ditemukan.'} onRetry={() => void query.refetch()} /></Screen>;
  const product = query.data;
  return <AdminAccessBoundary><Screen scroll edges={['right', 'bottom', 'left']} contentContainerStyle={{ padding: spacing[4], gap: spacing[3] }}><AdminDataNotice /><RemoteImage style={styles.detailImage} uri={product.imageUrls[0]} /><Card><AppText variant="heading">{product.name}</AppText><AppText style={{ marginTop: spacing[2] }} tone="accent" variant="title">{formatRupiah(product.price)}</AppText><AppText style={{ marginTop: spacing[3] }} tone="muted">{product.description}</AppText></Card><Card><AppText variant="label">Status form</AppText><AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">Read-only sampai schema produk, audit trail, dan RLS mutasi disetujui tim backend.</AppText></Card></Screen></AdminAccessBoundary>;
}

export function AdminUsersScreen() {
  const query = useAdminUsersQuery(); const { spacing } = useAppTheme();
  return <AdminAccessBoundary><Screen edges={['right', 'bottom', 'left']} contentContainerStyle={{ padding: spacing[4] }}><AdminDataNotice />{query.isLoading ? <LoadingState label="Memuat pengguna..." /> : query.error ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : !query.data?.length ? <EmptyState message="Pengguna akan tampil di sini." title="Belum ada pengguna" /> : <FlatList data={query.data} keyExtractor={(item) => item.id} contentContainerStyle={{ gap: spacing[3], paddingBottom: spacing[5] }} renderItem={({ item }) => <Card elevated><View style={styles.row}><RemoteImage fallbackLabel={item.name.slice(0, 1)} style={styles.avatar} uri={item.avatarUrl} /><View style={styles.grow}><AppText variant="label">{item.name}</AppText><AppText tone="muted" variant="caption">{item.email}</AppText><AppText tone="muted" variant="caption">{item.phone}</AppText></View><AppText tone={item.role === 'admin' ? 'accent' : 'muted'} variant="caption">{item.role}</AppText></View></Card>} />}</Screen></AdminAccessBoundary>;
}

export function AdminStoreSettingsScreen() {
  const query = useStoreQuery(); const { spacing } = useAppTheme();
  return <AdminAccessBoundary><Screen scroll edges={['right', 'bottom', 'left']} contentContainerStyle={{ padding: spacing[4], gap: spacing[3] }}><AdminDataNotice />{query.isLoading ? <LoadingState label="Memuat profil toko..." /> : query.error ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : query.data ? <Card elevated><AppText variant="heading">{query.data.name}</AppText><AppText style={{ marginTop: spacing[1] }} tone="muted">{query.data.tagline}</AppText><AppText style={{ marginTop: spacing[3] }}>{query.data.description}</AppText><AppText style={{ marginTop: spacing[3] }} variant="label">{query.data.address}</AppText><AppText tone="muted">{query.data.phone} · {query.data.email}</AppText><AppText style={{ marginTop: spacing[3] }} tone="muted" variant="caption">Pengubahan profil toko menunggu kontrak mutasi backend.</AppText></Card> : null}</Screen></AdminAccessBoundary>;
}

export function AdminConversationsScreen({ navigation }: Props<'AdminConversations'>) {
  const query = useConversationsQuery(); const { spacing } = useAppTheme();
  return <AdminAccessBoundary><Screen edges={['right', 'bottom', 'left']} contentContainerStyle={{ padding: spacing[4] }}><AdminDataNotice />{query.isLoading ? <LoadingState label="Memuat percakapan..." /> : query.error ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : !query.data?.length ? <EmptyState message="Pesan pelanggan akan tampil di sini." title="Belum ada percakapan" /> : <FlatList data={query.data} keyExtractor={(item) => item.id} contentContainerStyle={{ gap: spacing[3], paddingBottom: spacing[5] }} renderItem={({ item }) => <Card onPress={() => navigation.navigate('AdminChat', { conversationId: item.id })} elevated><AppText variant="label">{item.participantName}</AppText><AppText numberOfLines={1} style={{ marginTop: spacing[1] }} tone="muted" variant="caption">{item.lastMessage?.text ?? 'Belum ada pesan'}</AppText></Card>} />}</Screen></AdminAccessBoundary>;
}

export function AdminChatScreen({ route }: Props<'AdminChat'>) {
  const query = useMessagesQuery(route.params.conversationId); const send = useSendMessageMutation(); const { colors, radii, spacing } = useAppTheme();
  const [text, setText] = useState('');
  const submit = () => { const value = text.trim(); if (!value) return; send.mutate({ conversationId: route.params.conversationId, text: value }, { onSuccess: () => setText('') }); };
  return <AdminAccessBoundary><Screen edges={['right', 'bottom', 'left']} contentContainerStyle={{ padding: spacing[4], gap: spacing[3] }}><AdminDataNotice />{query.isLoading ? <LoadingState label="Memuat pesan..." /> : query.error ? <ErrorState message={query.error.message} onRetry={() => void query.refetch()} /> : <><FlatList data={query.data ?? []} keyExtractor={(item) => item.id} contentContainerStyle={{ gap: spacing[2], paddingBottom: spacing[2] }} ListEmptyComponent={<EmptyState message="Kirim pesan pertama untuk memulai." title="Belum ada pesan" />} renderItem={({ item }) => <View style={[styles.message, { alignSelf: item.isAdmin ? 'flex-end' : 'flex-start', backgroundColor: item.isAdmin ? colors.primary : colors.surfaceMuted, borderRadius: radii.md }]}><AppText tone={item.isAdmin ? 'inverse' : 'default'}>{item.text}</AppText></View>} /><TextInput accessibilityLabel="Balasan admin" multiline onChangeText={setText} placeholder="Tulis balasan..." placeholderTextColor={colors.textSubtle} style={[styles.input, { borderColor: colors.border, borderRadius: radii.md, color: colors.text }]} value={text} /><Button label="Kirim" loading={send.isPending} onPress={submit} /></>}</Screen></AdminAccessBoundary>;
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', alignItems: 'center', gap: 12 }, grow: { flex: 1 }, productImage: { width: 64, height: 64, borderRadius: 12 }, detailImage: { width: '100%', height: 220, borderRadius: 16 }, avatar: { width: 44, height: 44, borderRadius: 22 }, message: { maxWidth: '80%', padding: 10 }, input: { minHeight: 48, borderWidth: 1, padding: 12, textAlignVertical: 'top' } });
