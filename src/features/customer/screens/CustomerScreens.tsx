import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import {
  AtSign,
  Award,
  Bell,
  Briefcase,
  Camera,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Edit3,
  ExternalLink,
  HardHat,
  Globe2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  Settings,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Truck,
  UserRound,
  X,
} from 'lucide-react-native';
import { Alert, Linking, Modal, Pressable, ScrollView, View } from 'react-native';

import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback';
import { Screen } from '../../../components/layout';
import { AnimatedEntrance } from '../../../components/motion';
import { AppText, Button, Card, Divider, GradientSurface, ProductCard, RemoteImage } from '../../../components/ui';
import type { ProductCategoryCode } from '../../../domain';
import type { CustomerStackParamList, MainTabParamList } from '../../../navigation/types';
import { useOrdersQuery, useProductsQuery, useProfileQuery, useStoreQuery } from '../../../services/queries';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useSession } from '../../auth/session/SessionProvider';

type TabProps<Name extends keyof MainTabParamList> = CompositeScreenProps<BottomTabScreenProps<MainTabParamList, Name>, NativeStackScreenProps<CustomerStackParamList>>;

const categories = [
  { code: 'jacket' as ProductCategoryCode, label: 'Bordir Jaket', Icon: Shirt, tone: 'brand' as const },
  { code: 'cap' as ProductCategoryCode, label: 'Bordir Topi', Icon: HardHat, tone: 'accent' as const },
  { code: 'uniform' as ProductCategoryCode, label: 'Bordir Seragam', Icon: Briefcase, tone: 'brand' as const },
  { code: 'emblem' as ProductCategoryCode, label: 'Bordir Emblem', Icon: Award, tone: 'accent' as const },
  { code: 'bag' as ProductCategoryCode, label: 'Bordir Tas', Icon: ShoppingBag, tone: 'brand' as const },
];
const rupiah = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);

const homeBanners = [
  { title: 'Bordir Custom Berkualitas', subtitle: 'Profesional & Terpercaya sejak 2015' },
  { title: 'Gratis Konsultasi Desain', subtitle: 'Tim ahli siap membantu wujudkan desain impian Anda' },
  { title: 'Pengiriman ke Seluruh Indonesia', subtitle: 'Proses cepat, hasil memuaskan, harga terjangkau' },
  { title: 'Minimal Order 1 Pcs', subtitle: 'Tidak perlu pesan banyak, satuan pun bisa!' },
];

const storePhotos = [
  'https://picsum.photos/seed/store1/800/400',
  'https://picsum.photos/seed/store2/800/400',
  'https://picsum.photos/seed/store3/800/400',
  'https://picsum.photos/seed/store4/800/400',
];

const storeServices = [
  { icon: Shirt, label: 'Bordir Jaket', description: 'Varsity, denim, windbreaker, almamater', category: 'jacket' as const, tone: 'brand' as const },
  { icon: HardHat, label: 'Bordir Topi', description: 'Baseball, trucker, bucket, beanie', category: 'cap' as const, tone: 'accent' as const },
  { icon: Briefcase, label: 'Bordir Seragam', description: 'Kantor, sekolah, olahraga, PDH/PDHL', category: 'uniform' as const, tone: 'brand' as const },
  { icon: Award, label: 'Bordir Emblem', description: 'Logo, shield, nama jabatan, bendera', category: 'emblem' as const, tone: 'accent' as const },
  { icon: ShoppingBag, label: 'Bordir Tas', description: 'Ransel, tote bag, goodie bag, pouch', category: 'bag' as const, tone: 'brand' as const },
];

export function HomeScreen({ navigation }: TabProps<'Home'>) {
  const { colors, radii, spacing } = useAppTheme();
  const products = useProductsQuery({ bestSellerOnly: true });
  const store = useStoreQuery();
  const [bannerIndex, setBannerIndex] = useState(0);
  const featuredProducts = (products.data ?? []).slice(0, 6);

  useEffect(() => {
    const timer = setInterval(() => setBannerIndex((index) => (index + 1) % homeBanners.length), 3500);
    return () => clearInterval(timer);
  }, []);

  const banner = homeBanners[bannerIndex];
  return (
    <Screen scroll edges={['right', 'bottom', 'left']} contentContainerStyle={{ paddingBottom: spacing[6] }}>
      <AnimatedEntrance style={{ flexDirection: 'row', gap: spacing[2], justifyContent: 'space-between', paddingHorizontal: spacing[4], paddingTop: spacing[4] }}>
        {categories.map(({ Icon, code, label, tone }) => (
          <Pressable accessibilityLabel={label} accessibilityRole="button" key={code} onPress={() => navigation.navigate('Products')} style={({ pressed }) => ({ alignItems: 'center', flex: 1, gap: spacing[1], opacity: pressed ? 0.8 : 1 })}>
            <GradientSurface style={{ alignItems: 'center', borderRadius: radii.lg, height: 54, justifyContent: 'center', width: 54 }} tone={tone}><Icon color={colors.onBrand} size={25} strokeWidth={1.8} /></GradientSurface>
            <AppText align="center" style={{ fontSize: 10, lineHeight: 13 }} variant="caption">{label}</AppText>
          </Pressable>
        ))}
      </AnimatedEntrance>

      <AnimatedEntrance delay={60} style={{ marginHorizontal: spacing[4], marginTop: spacing[3] }}>
        <GradientSurface style={{ height: 148, justifyContent: 'center', overflow: 'hidden', paddingHorizontal: spacing[5], paddingVertical: spacing[4] }} tone={bannerIndex === 1 ? 'accent' : 'brand'}>
          <AppText style={{ color: colors.onBrand }} variant="heading">{banner.title}</AppText>
          <AppText style={{ color: 'rgba(255,255,255,0.72)', marginTop: spacing[1] }} variant="caption">{banner.subtitle}</AppText>
          <Button label="Lihat Produk" onPress={() => navigation.navigate('Products')} size="sm" style={{ alignSelf: 'flex-start', marginTop: spacing[3] }} variant="secondary" />
          <View style={{ bottom: spacing[3], flexDirection: 'row', gap: 5, position: 'absolute', right: spacing[3] }}>
            {homeBanners.map((item, index) => <Pressable accessibilityLabel={`Tampilkan banner ${index + 1}`} key={item.title} onPress={() => setBannerIndex(index)} style={{ backgroundColor: index === bannerIndex ? colors.accent : 'rgba(255,255,255,0.4)', borderRadius: radii.pill, height: 6, width: index === bannerIndex ? 20 : 6 }} />)}
          </View>
        </GradientSurface>
      </AnimatedEntrance>

      <AnimatedEntrance delay={100} style={{ paddingHorizontal: spacing[4], paddingTop: spacing[5] }}>
        <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[3] }}><View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}><Sparkles color={colors.accent} size={17} /><AppText variant="heading">Produk Unggulan</AppText></View><Pressable accessibilityRole="button" onPress={() => navigation.navigate('Products')} style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[1] }}><AppText tone="accent" variant="caption">Lihat Semua</AppText><ChevronRight color={colors.accent} size={14} /></Pressable></View>
        {products.isPending ? <LoadingState label="Memuat produk unggulan..." /> : products.isError ? <ErrorState message="Produk tidak dapat dimuat." onRetry={() => products.refetch()} /> : featuredProducts.length === 0 ? <EmptyState message="Produk unggulan belum tersedia." title="Belum ada produk" /> : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[3] }}>{featuredProducts.map((item) => <ProductCard badgeLabel="TERLARIS" imageUrl={item.imageUrls[0]} key={item.id} name={item.name} onPress={() => navigation.navigate('ProductDetail', { productId: item.id })} priceLabel={rupiah(item.price)} ratingLabel={`${item.rating} (${item.soldCount})`} style={{ flexBasis: '47%', maxWidth: '48%' }} />)}</View>}
      </AnimatedEntrance>

      <View style={{ paddingHorizontal: spacing[4], paddingTop: spacing[5] }}>
        {store.isPending ? <LoadingState label="Memuat informasi toko..." /> : store.isError || !store.data ? <ErrorState message="Informasi toko belum dapat dimuat." onRetry={() => store.refetch()} /> : <Card accessibilityLabel="Lihat tentang JA Bordir" elevated onPress={() => navigation.navigate('AboutStore')} style={{ overflow: 'hidden', padding: 0 }}><GradientSurface style={{ alignItems: 'center', borderRadius: 0, flexDirection: 'row', gap: spacing[3], padding: spacing[4] }}><View style={{ alignItems: 'center', backgroundColor: colors.accent, borderRadius: radii.md, height: 42, justifyContent: 'center', width: 42 }}><Store color={colors.onBrand} size={22} /></View><View style={{ flex: 1 }}><AppText tone="inverse" variant="heading">{store.data.name}</AppText><AppText style={{ color: 'rgba(255,255,255,0.58)' }} variant="caption">{store.data.tagline}</AppText></View></GradientSurface><View style={{ gap: spacing[2], padding: spacing[4] }}><AppText numberOfLines={3} tone="muted" variant="caption">{store.data.description}</AppText><View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[1] }}><AppText tone="accent" variant="caption">Lihat Lebih Lengkap</AppText><ChevronRight color={colors.accent} size={14} /></View></View></Card>}
      </View>
    </Screen>
  );
}

export function AboutStoreScreen({ navigation }: TabProps<'AboutStore'>) {
  const { colors, radii, spacing } = useAppTheme(); const store = useStoreQuery(); const products = useProductsQuery();
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [viewingPortfolio, setViewingPortfolio] = useState<string | undefined>();
  const [showAllPortfolio, setShowAllPortfolio] = useState(false);
  if (store.isPending) return <Screen><LoadingState label="Memuat informasi toko..." /></Screen>; if (store.isError || !store.data) return <Screen><ErrorState message="Informasi toko belum tersedia." onRetry={() => store.refetch()} /></Screen>;
  const info = store.data;
  const open = async (url: string) => { const allowed = await Linking.canOpenURL(url); if (allowed) await Linking.openURL(url); else Alert.alert('Tidak dapat membuka tautan', url); };
  const contacts = [
    { icon: Phone, label: 'Telepon', value: info.phone, url: `tel:${info.phone.replace(/\D/g, '')}` },
    { icon: MessageCircle, label: 'WhatsApp', value: `+${info.whatsapp}`, url: `https://wa.me/${info.whatsapp}` },
    { icon: Mail, label: 'Email', value: info.email, url: `mailto:${info.email}` },
    { icon: AtSign, label: 'Instagram', value: info.instagram ?? '@jabordir', url: undefined },
    { icon: Globe2, label: 'Facebook', value: info.facebook ?? 'JA Bordir Salatiga', url: undefined },
  ];
  const portfolioPhotos = (products.data ?? []).map((product) => product.imageUrls[0]).filter(Boolean).slice(0, 20);
  const visiblePortfolio = portfolioPhotos.slice(0, 8);

  return (
    <Screen scroll edges={['right', 'bottom', 'left']} contentContainerStyle={{ paddingBottom: spacing[8] }}>
      <GradientSurface style={{ alignItems: 'center', borderRadius: 0, paddingHorizontal: spacing[4], paddingVertical: spacing[5] }}>
        <View style={{ alignItems: 'center', backgroundColor: colors.accent, borderRadius: radii.lg, elevation: 4, height: 76, justifyContent: 'center', shadowColor: colors.accent, shadowOpacity: 0.32, shadowRadius: 12, width: 76 }}>
          <AppText style={{ color: colors.onAccent, fontSize: 28 }} variant="display">JA</AppText>
        </View>
        <AppText style={{ color: colors.onBrand, marginTop: spacing[3] }} variant="title">{info.name}</AppText>
        <AppText align="center" style={{ color: 'rgba(255,255,255,0.66)', marginTop: spacing[1] }}>{info.tagline}</AppText>
        <View style={{ alignItems: 'center', backgroundColor: 'rgba(34,197,94,0.18)', borderRadius: radii.pill, flexDirection: 'row', gap: spacing[2], marginTop: spacing[3], paddingHorizontal: spacing[3], paddingVertical: spacing[1] }}>
          <View style={{ backgroundColor: colors.success, borderRadius: radii.pill, height: 7, width: 7 }} />
          <AppText style={{ color: colors.success }} variant="caption">Buka Sekarang</AppText>
        </View>
      </GradientSurface>

      <View style={{ height: 200, overflow: 'hidden', position: 'relative' }}>
        <RemoteImage accessibilityLabel="Foto Toko" style={{ height: '100%', width: '100%' }} uri={storePhotos[activePhotoIdx]} />
        <View style={{ bottom: spacing[3], flexDirection: 'row', gap: spacing[2], justifyContent: 'center', left: 0, position: 'absolute', right: 0 }}>
          {storePhotos.map((photo, index) => <Pressable accessibilityLabel={`Foto toko ${index + 1}`} accessibilityRole="button" key={photo} onPress={() => setActivePhotoIdx(index)} style={{ backgroundColor: index === activePhotoIdx ? colors.accent : 'rgba(255,255,255,0.58)', borderRadius: radii.pill, height: 6, width: index === activePhotoIdx ? 20 : 6 }} />)}
        </View>
      </View>

      <View style={{ gap: spacing[4], padding: spacing[4] }}>
        <Card elevated><AppText variant="heading">Tentang Toko</AppText><AppText tone="muted" style={{ lineHeight: 22, marginTop: spacing[3] }}>{info.description}</AppText></Card>

        <Card elevated>
          <AppText variant="heading">Layanan Kami</AppText>
          <View style={{ gap: spacing[3], marginTop: spacing[3] }}>
            {storeServices.map(({ description, icon: Icon, label, tone }) => (
              <Pressable accessibilityLabel={`${label} ${description}`} accessibilityRole="button" key={label} onPress={() => navigation.navigate('Products')} style={({ pressed }) => ({ alignItems: 'center', backgroundColor: pressed ? colors.surfaceMuted : colors.inputBackground, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', gap: spacing[3], padding: spacing[3] })}>
                <GradientSurface style={{ alignItems: 'center', borderRadius: radii.md, height: 40, justifyContent: 'center', width: 40 }} tone={tone}><Icon color={colors.onBrand} size={20} /></GradientSurface>
                <View style={{ flex: 1 }}><AppText variant="label">{label}</AppText><AppText tone="muted" variant="caption">{description}</AppText></View>
                <ChevronRight color={colors.textMuted} size={18} />
              </Pressable>
            ))}
          </View>
        </Card>

        <Card elevated>
          <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}><AppText variant="heading">Portofolio</AppText><Pressable accessibilityRole="button" onPress={() => setShowAllPortfolio(true)}><AppText tone="accent" variant="label">Lihat Semua</AppText></Pressable></View>
          {products.isPending ? <LoadingState label="Memuat portofolio..." /> : visiblePortfolio.length === 0 ? <EmptyState message="Portofolio belum tersedia." title="Belum ada karya" /> : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], marginTop: spacing[3] }}>{visiblePortfolio.map((photo, index) => <Pressable accessibilityLabel={`Lihat portofolio ${index + 1}`} accessibilityRole="button" key={`${photo}-${index}`} onPress={() => setViewingPortfolio(photo)}><RemoteImage style={{ borderRadius: radii.md, height: 82, width: 82 }} uri={photo} /></Pressable>)}</View>}
        </Card>

        <Card elevated>
          <AppText variant="heading">Lokasi & Jam Buka</AppText>
          <View style={{ gap: spacing[4], marginTop: spacing[3] }}>
            <View style={{ flexDirection: 'row', gap: spacing[3] }}><View style={{ alignItems: 'center', backgroundColor: colors.warningSurface, borderRadius: radii.md, height: 36, justifyContent: 'center', width: 36 }}><MapPin color={colors.accent} size={18} /></View><View style={{ flex: 1 }}><AppText variant="label">{info.address}</AppText><Pressable accessibilityRole="link" onPress={() => void open(info.mapsUrl)}><View style={{ alignItems: 'center', flexDirection: 'row', gap: 3 }}><AppText tone="accent" variant="caption">Buka di Google Maps</AppText><ExternalLink color={colors.accent} size={11} /></View></Pressable></View></View>
            <View style={{ flexDirection: 'row', gap: spacing[3] }}><View style={{ alignItems: 'center', backgroundColor: colors.warningSurface, borderRadius: radii.md, height: 36, justifyContent: 'center', width: 36 }}><Clock3 color={colors.accent} size={18} /></View><View style={{ flex: 1 }}><AppText variant="label">Jam Operasional</AppText><AppText tone="muted" variant="caption">{info.openHours}</AppText><AppText tone="muted" variant="caption">Minggu: Tutup</AppText></View></View>
          </View>
          <Pressable accessibilityLabel="Salatiga Jawa Tengah Buka Maps" accessibilityRole="button" onPress={() => void open(info.mapsUrl)} style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, gap: spacing[2], justifyContent: 'center', marginTop: spacing[3], minHeight: 130 }}><MapPin color={colors.textMuted} size={26} /><AppText tone="muted" variant="caption">Salatiga, Jawa Tengah</AppText><View style={{ backgroundColor: colors.accent, borderRadius: radii.md, paddingHorizontal: spacing[3], paddingVertical: spacing[2] }}><AppText style={{ color: colors.onAccent }} variant="label">Buka Maps</AppText></View></Pressable>
        </Card>

        <Card elevated><AppText variant="heading">Kontak Kami</AppText><View style={{ gap: spacing[2], marginTop: spacing[3] }}>{contacts.map(({ icon: Icon, label, url, value }) => <Pressable accessibilityLabel={`${label} ${value}`} accessibilityRole="link" key={label} onPress={() => url ? void open(url) : undefined} style={({ pressed }) => ({ alignItems: 'center', backgroundColor: pressed ? colors.surfaceMuted : colors.inputBackground, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', gap: spacing[3], padding: spacing[3] })}><View style={{ alignItems: 'center', backgroundColor: colors.warningSurface, borderRadius: radii.md, height: 34, justifyContent: 'center', width: 34 }}><Icon color={colors.accent} size={17} /></View><View style={{ flex: 1 }}><AppText tone="muted" variant="caption">{label}</AppText><AppText variant="label">{value}</AppText></View><ExternalLink color={colors.textMuted} size={15} /></Pressable>)}</View></Card>

        <Button fullWidth label="Hubungi Kami via Chat" leftIcon={<MessageCircle color={colors.onPrimary} size={20} />} onPress={() => navigation.navigate('Chat')} size="lg" />
      </View>

      <Modal animationType="fade" onRequestClose={() => setViewingPortfolio(undefined)} transparent visible={Boolean(viewingPortfolio)}>
        <Pressable onPress={() => setViewingPortfolio(undefined)} style={{ alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.84)', flex: 1, justifyContent: 'center', padding: spacing[4] }}><View style={{ maxWidth: 390, position: 'relative', width: '100%' }}><RemoteImage contentFit="contain" style={{ borderRadius: radii.lg, height: 340, width: '100%' }} uri={viewingPortfolio} /><Pressable accessibilityLabel="Tutup preview" accessibilityRole="button" onPress={() => setViewingPortfolio(undefined)} style={{ alignItems: 'center', backgroundColor: colors.surface, borderRadius: radii.pill, height: 34, justifyContent: 'center', position: 'absolute', right: -6, top: -6, width: 34 }}><X color={colors.text} size={18} /></Pressable></View></Pressable>
      </Modal>

      <Modal animationType="slide" onRequestClose={() => setShowAllPortfolio(false)} transparent visible={showAllPortfolio}>
        <View style={{ backgroundColor: colors.background, flex: 1, paddingTop: spacing[5] }}><View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing[4], paddingVertical: spacing[3] }}><AppText variant="title">Portofolio Lengkap</AppText><Button label="Tutup" onPress={() => setShowAllPortfolio(false)} size="sm" variant="secondary" /></View><ScrollView contentContainerStyle={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2], padding: spacing[4] }}>{portfolioPhotos.map((photo, index) => <Pressable accessibilityLabel={`Lihat portofolio ${index + 1}`} accessibilityRole="button" key={`${photo}-all-${index}`} onPress={() => setViewingPortfolio(photo)}><RemoteImage style={{ borderRadius: radii.md, height: 108, width: 108 }} uri={photo} /></Pressable>)}</ScrollView></View>
      </Modal>
    </Screen>
  );
}

export function AccountScreen({ navigation }: TabProps<'Account'>) {
  const { colors, radii, spacing } = useAppTheme(); const { signOut } = useSession(); const profile = useProfileQuery(); const orders = useOrdersQuery();
  const { state } = useSession();
  if (state.status !== 'authenticated') {
    return (
      <Screen edges={['right', 'bottom', 'left']} contentContainerStyle={{ alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing[5] }}>
        <AnimatedEntrance style={{ alignItems: 'center', gap: spacing[4], width: '100%' }}>
          <View style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderRadius: radii.pill, height: 108, justifyContent: 'center', width: 108 }}><UserRound color={colors.textMuted} size={52} /></View>
          <View style={{ alignItems: 'center', gap: spacing[2] }}><AppText align="center" variant="title">Belum Masuk</AppText><AppText align="center" tone="muted">Masuk untuk mengakses pesanan, riwayat transaksi, dan fitur lengkap lainnya.</AppText></View>
          <View style={{ gap: spacing[3], width: '100%' }}><Button fullWidth label="Masuk ke Akun" onPress={() => navigation.navigate('Auth', { screen: 'Login' })} size="lg" /><Button fullWidth label="Daftar Akun Baru" onPress={() => navigation.navigate('Auth', { screen: 'Register' })} size="lg" variant="secondary" /></View>
        </AnimatedEntrance>
      </Screen>
    );
  }
  if (profile.isPending || orders.isPending) return <Screen><LoadingState label="Memuat akun..." /></Screen>;
  if (profile.isError || !profile.data || orders.isError) return <Screen><ErrorState message="Profil belum dapat dimuat." onRetry={() => { void profile.refetch(); void orders.refetch(); }} /></Screen>;
  const user = profile.data;
  const orderList = orders.data ?? [];
  const orderSummary = [
    { label: 'Bayar', Icon: Clock3, color: colors.warning, count: orderList.filter((order) => order.status === 'awaiting_payment' || order.status === 'awaiting_verification').length },
    { label: 'Proses', Icon: Package, color: colors.accent, count: orderList.filter((order) => order.status === 'processing').length },
    { label: 'Kirim', Icon: Truck, color: colors.info, count: orderList.filter((order) => order.status === 'shipped').length },
    { label: 'Selesai', Icon: CheckCircle2, color: colors.success, count: orderList.filter((order) => order.status === 'completed').length },
  ];
  const menu = [
    { label: 'Edit Profil', Icon: Edit3, onPress: () => navigation.navigate('EditProfile') },
    { label: 'Daftar Alamat', hint: 'Kelola alamat pengiriman', Icon: MapPin, onPress: () => navigation.navigate('Addresses') },
    { label: 'Pesanan Saya', hint: 'Lihat semua pesanan', Icon: Package, onPress: () => navigation.navigate('Orders') },
    { label: 'Ubah Password', Icon: Lock, onPress: () => navigation.navigate('ChangePassword') },
    { label: 'Notifikasi', Icon: Bell, onPress: () => navigation.navigate('Notifications') },
    { label: 'Pengaturan', hint: 'Privasi, keamanan, tampilan', Icon: Settings, onPress: () => navigation.navigate('Settings') },
  ];
  return (
    <Screen scroll edges={['right', 'bottom', 'left']} contentContainerStyle={{ paddingBottom: spacing[6] }}>
      <GradientSurface style={{ borderRadius: 0, paddingBottom: spacing[8], paddingHorizontal: spacing[4], paddingTop: spacing[5] }}>
        <View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[4] }}><View style={{ position: 'relative' }}><RemoteImage accessibilityLabel={`Avatar ${user.name}`} style={{ borderColor: 'rgba(255,255,255,0.3)', borderRadius: 34, borderWidth: 3, height: 68, width: 68 }} uri={user.avatarUrl} /><Pressable accessibilityLabel="Ubah foto profil" accessibilityRole="button" onPress={() => navigation.navigate('EditProfile')} style={{ alignItems: 'center', backgroundColor: colors.accent, borderColor: colors.onBrand, borderRadius: radii.pill, borderWidth: 2, bottom: -2, height: 24, justifyContent: 'center', position: 'absolute', right: -2, width: 24 }}><Camera color={colors.onBrand} size={12} /></Pressable></View><View style={{ flex: 1 }}><AppText tone="inverse" variant="heading">{user.name}</AppText><AppText numberOfLines={1} style={{ color: 'rgba(255,255,255,0.58)' }} variant="caption">{user.email}</AppText><AppText style={{ color: 'rgba(255,255,255,0.58)' }} variant="caption">{user.phone}</AppText></View></View>
      </GradientSurface>
      <View style={{ marginTop: -spacing[5], paddingHorizontal: spacing[4] }}>
        <Card elevated><AppText variant="label">Status Pesanan</AppText><View style={{ flexDirection: 'row', gap: spacing[2], marginTop: spacing[3] }}>{orderSummary.map(({ Icon, color, count, label }) => <Pressable accessibilityLabel={`${count} ${label}`} accessibilityRole="button" key={label} onPress={() => navigation.navigate('Orders')} style={({ pressed }) => ({ alignItems: 'center', backgroundColor: pressed ? colors.warningSurface : colors.surfaceMuted, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, flex: 1, gap: spacing[1], minHeight: 80, justifyContent: 'center', padding: spacing[2] })}><Icon color={color} size={19} /><AppText variant="heading">{count}</AppText><AppText tone="muted" variant="caption">{label}</AppText></Pressable>)}</View></Card>
      </View>
      <View style={{ gap: spacing[3], paddingHorizontal: spacing[4], paddingTop: spacing[4] }}>
        <Card elevated style={{ padding: 0 }}>{menu.map(({ Icon, hint, label, onPress }, index) => <View key={label}><Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ alignItems: 'center', backgroundColor: pressed ? colors.surfaceMuted : 'transparent', flexDirection: 'row', gap: spacing[3], minHeight: hint ? 66 : 60, paddingHorizontal: spacing[4], paddingVertical: spacing[3] })}><View style={{ alignItems: 'center', backgroundColor: colors.warningSurface, borderRadius: radii.md, height: 34, justifyContent: 'center', width: 34 }}><Icon color={colors.accent} size={17} /></View><View style={{ flex: 1 }}><AppText variant="label">{label}</AppText>{hint ? <AppText tone="muted" variant="caption">{hint}</AppText> : null}</View><ChevronRight color={colors.textMuted} size={17} /></Pressable>{index < menu.length - 1 ? <Divider /> : null}</View>)}</Card>
        <Pressable accessibilityRole="button" onPress={() => void signOut()} style={({ pressed }) => ({ alignItems: 'center', backgroundColor: colors.dangerSurface, borderColor: colors.danger, borderRadius: radii.lg, borderWidth: 1, flexDirection: 'row', gap: spacing[3], opacity: pressed ? 0.8 : 1, padding: spacing[3] })}><View style={{ alignItems: 'center', backgroundColor: colors.dangerSurface, borderRadius: radii.md, height: 34, justifyContent: 'center', width: 34 }}><LogOut color={colors.danger} size={17} /></View><AppText style={{ color: colors.danger, flex: 1 }} variant="label">Keluar dari Akun</AppText></Pressable>
      </View>
    </Screen>
  );
}
