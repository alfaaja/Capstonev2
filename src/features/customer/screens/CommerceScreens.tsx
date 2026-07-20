import * as DocumentPicker from 'expo-document-picker';
import { zodResolver } from '@hookform/resolvers/zod';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { z } from 'zod';
import { CheckCircle2, ChevronRight, Circle, Clock3, CreditCard, FileText, MapPin, Minus, Package, Plus, Store, Trash2, Truck, UploadCloud, X, XCircle, Zap } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';

import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback';
import { BottomActionBar, Screen } from '../../../components/layout';
import { AnimatedEntrance } from '../../../components/motion';
import { AppText, Badge, Button, Card, Chip, Divider, GradientSurface, RemoteImage, TextField } from '../../../components/ui';
import { clothingSizeLabels, embroiderySizeLabels, embroideryTypeLabels, orderStatusLabels, type CartLine, type ClothingSizeCode, type EmbroiderySizeCode, type EmbroideryTypeCode, type LocalUpload, type OrderStatusCode } from '../../../domain';
import { resolvePickedDesignUpload, resolvePickedUpload } from '../../../lib/uploadValidation';
import type { CustomerStackParamList } from '../../../navigation/types';
import { useAddressesQuery, useCreateOrderMutation, useOrderQuery, useOrdersQuery, useProductQuery, useProductsQuery, useSubmitPaymentProofMutation } from '../../../services/queries';
import { selectCartSubtotal, useCartStore } from '../../../store/cartStore';
import { useAppTheme } from '../../../theme/useAppTheme';
import { useSession } from '../../auth/session/SessionProvider';

type Props<Name extends keyof CustomerStackParamList> = NativeStackScreenProps<CustomerStackParamList, Name>;
const rupiah = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value);
const orderSchema = z.object({ quantity: z.coerce.number().int().min(1, 'Jumlah minimal 1.'), notes: z.string().max(300, 'Catatan maksimal 300 karakter.').optional() });
const checkoutSchema = z.object({ addressId: z.string().min(1, 'Pilih alamat pengiriman.'), shippingMethodId: z.string().min(1), paymentMethodId: z.string().min(1) });
const shippingChoices = [
  { id: 'pickup', name: 'Ambil Sendiri', duration: 'Sesuai jam operasional', cost: 0, Icon: Store },
  { id: 'jne', name: 'JNE Regular', duration: '2–3 hari', cost: 15000, Icon: Truck },
  { id: 'jt', name: 'J&T Express', duration: '2–3 hari', cost: 13000, Icon: Package },
  { id: 'sicepat', name: 'SiCepat', duration: '1–2 hari', cost: 12000, Icon: Zap },
] as const;
const paymentChoices = [
  { id: 'bni', name: 'Transfer Bank BNI', description: 'Verifikasi melalui bukti transfer' },
  { id: 'qris', name: 'QRIS', description: 'Bayar melalui aplikasi pembayaran' },
  { id: 'mandiri', name: 'Transfer Bank Mandiri', description: 'Verifikasi melalui bukti transfer' },
] as const;

export function OrderFormScreen({ navigation, route }: Props<'OrderForm'>) {
  const { colors, radii, spacing } = useAppTheme(); const product = useProductQuery(route.params.productId); const addItem = useCartStore((state) => state.addItem);
  const form = useForm<z.input<typeof orderSchema>, undefined, z.output<typeof orderSchema>>({ resolver: zodResolver(orderSchema), defaultValues: { quantity: 1, notes: '' } });
  const [type, setType] = useState<EmbroideryTypeCode>('standard');
  const [size, setSize] = useState<EmbroiderySizeCode>('6_10_cm');
  const [clothingSize, setClothingSize] = useState<ClothingSizeCode>('M');
  const [designFile, setDesignFile] = useState<LocalUpload>();
  const [uploadMessage, setUploadMessage] = useState<string>();
  const [uploading, setUploading] = useState(false);
  const quantity = Number(useWatch({ control: form.control, name: 'quantity' }) || 1);
  if (product.isPending) return <Screen><LoadingState label="Memuat produk..." /></Screen>; if (product.isError || !product.data) return <Screen><ErrorState message="Produk tidak ditemukan." onRetry={() => product.refetch()} /></Screen>;
  const item = product.data;
  const needsClothingSize = item.category === 'jacket' || item.category === 'uniform';
  const addConfiguredItem = (values: z.infer<typeof orderSchema>) => {
    addItem({ productId: item.id, quantity: values.quantity, embroideryType: type, embroiderySize: size, clothingSize: needsClothingSize ? clothingSize : undefined, designFile, notes: values.notes, unitPriceSnapshot: item.price });
  };
  const pickDesign = async () => {
    setUploading(true); setUploadMessage(undefined);
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: ['image/*', 'application/pdf', 'application/postscript'], copyToCacheDirectory: true });
      const resolved = resolvePickedDesignUpload(result);
      if (resolved.kind === 'success') setDesignFile(resolved.file);
      else if (resolved.kind === 'invalid') setUploadMessage(resolved.message);
    } finally { setUploading(false); }
  };
  return (
    <Screen edges={['right', 'left']}>
      <ScrollView contentContainerStyle={{ gap: spacing[4], padding: spacing[4], paddingBottom: spacing[5] }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <GradientSurface style={{ gap: spacing[1], padding: spacing[4] }}><AppText style={{ color: 'rgba(255,255,255,0.62)' }} variant="caption">DETAIL PESANAN</AppText><AppText tone="inverse" variant="heading">{item.name}</AppText><AppText tone="accent" variant="label">{rupiah(item.price)} / pcs</AppText></GradientSurface>
        <Card elevated><AppText style={{ marginBottom: spacing[3] }} variant="heading">Jenis Bordir</AppText><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>{(Object.keys(embroideryTypeLabels) as EmbroideryTypeCode[]).map((value) => <Chip key={value} label={embroideryTypeLabels[value]} onPress={() => setType(value)} selected={type === value} />)}</View></Card>
        <Card elevated><AppText style={{ marginBottom: spacing[3] }} variant="heading">Ukuran Bordir</AppText><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>{(Object.keys(embroiderySizeLabels) as EmbroiderySizeCode[]).map((value) => <Chip key={value} label={embroiderySizeLabels[value]} onPress={() => setSize(value)} selected={size === value} />)}</View></Card>
        {needsClothingSize ? <Card elevated><AppText style={{ marginBottom: spacing[3] }} variant="heading">Ukuran Pakaian</AppText><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>{(Object.keys(clothingSizeLabels) as ClothingSizeCode[]).map((value) => <Chip key={value} label={clothingSizeLabels[value]} onPress={() => setClothingSize(value)} selected={clothingSize === value} />)}</View></Card> : null}
        <Card elevated><View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}><AppText variant="heading">Jumlah Pesanan</AppText><Controller control={form.control} name="quantity" render={({ field }) => <View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[3] }}><Pressable accessibilityLabel="Kurangi jumlah" onPress={() => field.onChange(Math.max(1, Number(field.value) - 1))} style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, height: 36, justifyContent: 'center', width: 36 }}><Minus color={colors.textMuted} size={16} /></Pressable><AppText variant="heading">{String(field.value ?? 1)}</AppText><Pressable accessibilityLabel="Tambah jumlah" onPress={() => field.onChange(Number(field.value) + 1)} style={{ alignItems: 'center', backgroundColor: colors.accent, borderRadius: radii.md, height: 36, justifyContent: 'center', width: 36 }}><Plus color={colors.onBrand} size={16} /></Pressable></View>} /></View><View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing[3] }}><AppText tone="muted" variant="caption">Estimasi harga</AppText><AppText tone="accent" variant="title">{rupiah(item.price * quantity)}</AppText></View></Card>
        <Card elevated><AppText variant="heading">Upload Desain</AppText><AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">JPG, PNG, AI, CDR, PDF, atau SVG · maksimal 10 MB</AppText>{designFile ? <View style={{ alignItems: 'center', backgroundColor: colors.successSurface, borderColor: colors.success, borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', gap: spacing[2], marginTop: spacing[3], padding: spacing[3] }}><FileText color={colors.success} size={20} /><AppText numberOfLines={1} style={{ flex: 1 }} variant="label">{designFile.name}</AppText><Pressable accessibilityLabel="Hapus file desain" onPress={() => setDesignFile(undefined)}><X color={colors.textMuted} size={18} /></Pressable></View> : <Pressable accessibilityRole="button" onPress={() => void pickDesign()} style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderColor: colors.borderStrong, borderRadius: radii.md, borderStyle: 'dashed', borderWidth: 1.5, gap: spacing[2], marginTop: spacing[3], paddingVertical: spacing[5] }}><UploadCloud color={colors.accent} size={28} /><AppText variant="label">{uploading ? 'Menyiapkan pemilih file…' : 'Pilih file desain'}</AppText><AppText tone="muted" variant="caption">Ketuk untuk mengunggah desain bordir</AppText></Pressable>}{uploadMessage ? <AppText style={{ marginTop: spacing[2] }} tone="danger" variant="caption">{uploadMessage}</AppText> : null}</Card>
        <Card elevated><Controller control={form.control} name="notes" render={({ field, fieldState }) => <TextField errorText={fieldState.error?.message} label="Catatan Tambahan" multiline numberOfLines={4} onBlur={field.onBlur} onChangeText={field.onChange} placeholder="Contoh: warna benang, posisi desain, dan detail lainnya" value={field.value} />}/></Card>
        <GradientSurface style={{ gap: spacing[2], padding: spacing[4] }}><AppText style={{ color: 'rgba(255,255,255,0.72)' }} variant="label">Ringkasan Estimasi Harga</AppText><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><AppText style={{ color: 'rgba(255,255,255,0.62)' }} variant="caption">Harga bordir</AppText><AppText tone="inverse" variant="caption">{rupiah(item.price)}</AppText></View><View style={{ borderTopColor: 'rgba(255,255,255,0.16)', borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing[1], paddingTop: spacing[3] }}><AppText tone="inverse" variant="label">Total Estimasi</AppText><AppText tone="accent" variant="heading">{rupiah(item.price * (quantity || 1))}</AppText></View><AppText style={{ color: 'rgba(255,255,255,0.46)' }} variant="caption">Harga dapat berubah setelah konfirmasi dengan admin.</AppText></GradientSurface>
      </ScrollView>
      <BottomActionBar><View style={{ flexDirection: 'row', gap: spacing[2] }}><Button label="Keranjang" onPress={form.handleSubmit((values) => { addConfiguredItem(values); navigation.navigate('Cart'); })} style={{ flex: 1 }} variant="secondary" /><Button label={`Pesan · ${rupiah(item.price * (quantity || 1))}`} onPress={form.handleSubmit((values) => { addConfiguredItem(values); navigation.navigate('Checkout'); })} style={{ flex: 1.6 }} /></View></BottomActionBar>
    </Screen>
  );
}

export function CartScreen({ navigation }: Props<'Cart'>) {
  const { colors, spacing } = useAppTheme(); const items = useCartStore((state) => state.items); const updateQuantity = useCartStore((state) => state.updateQuantity); const removeItem = useCartStore((state) => state.removeItem); const products = useProductsQuery(); const subtotal = useCartStore(selectCartSubtotal);
  const productById = new Map((products.data ?? []).map((product) => [product.id, product]));
  if (items.length === 0) return <Screen><EmptyState actionLabel="Cari produk" message="Keranjang Anda masih kosong." onAction={() => navigation.navigate('MainTabs', { screen: 'Products' })} title="Belum ada pesanan" /></Screen>;
  return <Screen edges={['right', 'left']}><FlatList contentContainerStyle={{ gap: spacing[3], padding: spacing[4] }} data={items} keyExtractor={(item) => item.id} renderItem={({ item }) => { const product = productById.get(item.productId); return <Card elevated><View style={{ flexDirection: 'row', gap: spacing[3] }}><RemoteImage style={{ width: 72, height: 72, borderRadius: 12 }} uri={product?.imageUrls[0]} /><View style={{ flex: 1, gap: 2 }}><AppText numberOfLines={2} variant="label">{product?.name ?? 'Produk custom'}</AppText><AppText tone="muted" variant="caption">{embroideryTypeLabels[item.embroideryType]} · {embroiderySizeLabels[item.embroiderySize]}</AppText><AppText tone="accent" variant="label">{rupiah((item.unitPriceSnapshot ?? 0) * item.quantity)}</AppText></View><Pressable accessibilityLabel="Hapus dari keranjang" accessibilityRole="button" onPress={() => removeItem(item.id)}><Trash2 color={colors.danger} size={20} /></Pressable></View><View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[3], marginTop: spacing[3] }}><Pressable accessibilityLabel="Kurangi jumlah" accessibilityRole="button" onPress={() => updateQuantity(item.id, item.quantity - 1)}><Minus color={colors.primary} size={20} /></Pressable><AppText variant="label">{item.quantity}</AppText><Pressable accessibilityLabel="Tambah jumlah" accessibilityRole="button" onPress={() => updateQuantity(item.id, item.quantity + 1)}><Plus color={colors.primary} size={20} /></Pressable></View></Card>; }} /><BottomActionBar><View style={{ gap: spacing[2] }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><AppText tone="muted">Subtotal</AppText><AppText variant="heading">{rupiah(subtotal)}</AppText></View><Button fullWidth label="Lanjut checkout" onPress={() => navigation.navigate('Checkout')} /></View></BottomActionBar></Screen>;
}

export function CheckoutScreen({ navigation }: Props<'Checkout'>) {
  const { colors, radii, spacing } = useAppTheme();
  const { state } = useSession();
  const items = useCartStore((store) => store.items);
  const subtotal = useCartStore(selectCartSubtotal);
  const clear = useCartStore((store) => store.clear);
  const addresses = useAddressesQuery();
  const create = useCreateOrderMutation();
  const [showAddressPicker, setShowAddressPicker] = useState(false);
  const form = useForm<z.input<typeof checkoutSchema>>({ resolver: zodResolver(checkoutSchema), defaultValues: { addressId: '', shippingMethodId: 'pickup', paymentMethodId: '' } });
  const shippingMethodId = useWatch({ control: form.control, name: 'shippingMethodId' });
  const shippingCost = shippingChoices.find((choice) => choice.id === shippingMethodId)?.cost ?? 0;
  const total = subtotal + shippingCost;

  useEffect(() => {
    if (!form.getValues('addressId')) {
      const defaultAddress = addresses.data?.find((address) => address.isDefault) ?? addresses.data?.[0];
      if (defaultAddress) form.setValue('addressId', defaultAddress.id);
    }
  }, [addresses.data, form]);

  if (state.status !== 'authenticated') return <Screen><EmptyState actionLabel="Masuk untuk checkout" message="Keranjang Anda tetap tersimpan. Masuk atau daftar untuk memilih alamat dan membuat pesanan." onAction={() => navigation.navigate('Auth')} title="Checkout perlu akun" /></Screen>;
  if (items.length === 0) return <Screen><EmptyState actionLabel="Kembali ke keranjang" message="Tambahkan produk sebelum checkout." onAction={() => navigation.goBack()} title="Keranjang kosong" /></Screen>; if (addresses.isPending) return <Screen><LoadingState label="Memuat alamat..." /></Screen>;
  const addressList = addresses.data ?? [];
  return (
    <Screen edges={['right', 'left']}>
      <ScrollView contentContainerStyle={{ gap: spacing[4], padding: spacing[4] }} keyboardShouldPersistTaps="handled">
        <Card elevated>
          <View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[2], marginBottom: spacing[3] }}>
            <MapPin color={colors.accent} size={18} />
            <AppText variant="heading">Alamat Pengiriman</AppText>
          </View>
          <Controller
            control={form.control}
            name="addressId"
            render={({ field, fieldState }) => {
              const selected = addressList.find((address) => address.id === field.value);
              return (
                <View style={{ gap: spacing[2] }}>
                  {selected && !showAddressPicker ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => setShowAddressPicker(true)}
                      style={{ backgroundColor: colors.warningSurface, borderColor: colors.accent, borderRadius: radii.md, borderWidth: 1, padding: spacing[3] }}
                    >
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                        <AppText tone="accent" variant="caption">{selected.label}</AppText>
                        <AppText tone="accent" variant="caption">Ganti</AppText>
                      </View>
                      <AppText variant="label">{selected.recipientName} · {selected.recipientPhone}</AppText>
                      <AppText tone="muted" variant="caption">{selected.detail}, {selected.village}, {selected.district}</AppText>
                    </Pressable>
                  ) : (
                    <View style={{ gap: spacing[2] }}>
                      {addressList.map((address) => {
                        const active = field.value === address.id;
                        return (
                          <Pressable
                            accessibilityRole="button"
                            key={address.id}
                            onPress={() => { field.onChange(address.id); setShowAddressPicker(false); }}
                            style={{ backgroundColor: active ? colors.warningSurface : colors.surfaceMuted, borderColor: active ? colors.accent : colors.border, borderRadius: radii.md, borderWidth: active ? 2 : 1, padding: spacing[3] }}
                          >
                            <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
                              <View style={{ flex: 1 }}>
                                <View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}>
                                  <AppText variant="label">{address.label}</AppText>
                                  {address.isDefault ? <Badge label="Utama" tone="warning" /> : null}
                                </View>
                                <AppText tone="muted" variant="caption">{address.detail}, {address.village}, {address.district}</AppText>
                              </View>
                              {active ? <CheckCircle2 color={colors.accent} size={19} /> : null}
                            </View>
                          </Pressable>
                        );
                      })}
                      <Button fullWidth label="Tambah alamat baru" onPress={() => navigation.navigate('AddressForm')} variant="secondary" />
                    </View>
                  )}
                  {fieldState.error ? <AppText tone="danger" variant="caption">{fieldState.error.message}</AppText> : null}
                </View>
              );
            }}
          />
        </Card>

        <Card elevated>
          <View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[2], marginBottom: spacing[3] }}>
            <Truck color={colors.accent} size={18} />
            <AppText variant="heading">Metode Pengiriman</AppText>
          </View>
          <Controller
            control={form.control}
            name="shippingMethodId"
            render={({ field }) => (
              <View style={{ gap: spacing[2] }}>
                {shippingChoices.map(({ Icon, ...choice }) => {
                  const active = field.value === choice.id;
                  return (
                    <Pressable
                      accessibilityRole="radio"
                      key={choice.id}
                      onPress={() => field.onChange(choice.id)}
                      style={{ alignItems: 'center', backgroundColor: active ? colors.warningSurface : colors.surfaceMuted, borderColor: active ? colors.accent : colors.border, borderRadius: radii.md, borderWidth: active ? 2 : 1, flexDirection: 'row', gap: spacing[3], padding: spacing[3] }}
                    >
                      <View style={{ alignItems: 'center', backgroundColor: active ? colors.warningSurface : colors.background, borderRadius: radii.md, height: 38, justifyContent: 'center', width: 38 }}>
                        <Icon color={active ? colors.accent : colors.textMuted} size={18} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <AppText variant="label">{choice.name}</AppText>
                        <AppText tone="muted" variant="caption">{choice.duration}</AppText>
                      </View>
                      <AppText tone={active ? 'accent' : 'default'} variant="label">{choice.cost === 0 ? 'Gratis' : rupiah(choice.cost)}</AppText>
                      <View style={{ backgroundColor: active ? colors.accent : 'transparent', borderColor: active ? colors.accent : colors.borderStrong, borderRadius: radii.pill, borderWidth: 2, height: 18, width: 18 }} />
                    </Pressable>
                  );
                })}
              </View>
            )}
          />
        </Card>

        <Card elevated>
          <View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[2], marginBottom: spacing[3] }}>
            <CreditCard color={colors.accent} size={18} />
            <AppText variant="heading">Metode Pembayaran</AppText>
          </View>
          <Controller
            control={form.control}
            name="paymentMethodId"
            render={({ field, fieldState }) => (
              <View style={{ gap: spacing[2] }}>
                {paymentChoices.map((choice) => {
                  const active = field.value === choice.id;
                  return (
                    <Pressable
                      accessibilityRole="radio"
                      key={choice.id}
                      onPress={() => field.onChange(choice.id)}
                      style={{ alignItems: 'center', backgroundColor: active ? colors.warningSurface : colors.surfaceMuted, borderColor: active ? colors.accent : colors.border, borderRadius: radii.md, borderWidth: active ? 2 : 1, flexDirection: 'row', gap: spacing[3], padding: spacing[3] }}
                    >
                      <CreditCard color={active ? colors.accent : colors.textMuted} size={19} />
                      <View style={{ flex: 1 }}>
                        <AppText variant="label">{choice.name}</AppText>
                        <AppText tone="muted" variant="caption">{choice.description}</AppText>
                      </View>
                      <View style={{ backgroundColor: active ? colors.accent : 'transparent', borderColor: active ? colors.accent : colors.borderStrong, borderRadius: radii.pill, borderWidth: 2, height: 18, width: 18 }} />
                    </Pressable>
                  );
                })}
                {fieldState.error ? <AppText tone="danger" variant="caption">Pilih metode pembayaran.</AppText> : null}
              </View>
            )}
          />
        </Card>

        <GradientSurface style={{ gap: spacing[2], padding: spacing[4] }}>
          <AppText style={{ color: 'rgba(255,255,255,0.72)' }} variant="label">Ringkasan Pesanan</AppText>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText style={{ color: 'rgba(255,255,255,0.62)' }}>Subtotal produk</AppText>
            <AppText tone="inverse">{rupiah(subtotal)}</AppText>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText style={{ color: 'rgba(255,255,255,0.62)' }}>Ongkos kirim</AppText>
            <AppText tone="inverse">{shippingCost === 0 ? 'Gratis' : rupiah(shippingCost)}</AppText>
          </View>
          <View style={{ borderTopColor: 'rgba(255,255,255,0.16)', borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing[1], paddingTop: spacing[3] }}>
            <AppText tone="inverse" variant="label">Total</AppText>
            <AppText tone="accent" variant="heading">{rupiah(total)}</AppText>
          </View>
        </GradientSurface>
      </ScrollView>
      <BottomActionBar>
        <Button fullWidth label={`Buat Pesanan · ${rupiah(total)}`} loading={create.isPending} onPress={form.handleSubmit(async (values) => { const order = await create.mutateAsync({ userId: state.session.userId, items, ...values }); clear(); navigation.replace('Payment', { orderId: order.id }); })} size="lg" />
      </BottomActionBar>
    </Screen>
  );
}

export function PaymentScreen({ navigation, route }: Props<'Payment'>) {
  const { colors, radii, spacing } = useAppTheme(); const order = useOrderQuery(route.params.orderId); const submit = useSubmitPaymentProofMutation(); const [file, setFile] = useState<LocalUpload | undefined>(undefined); const [message, setMessage] = useState<string | undefined>(undefined);
  const pick = async () => { setMessage(undefined); const result = await DocumentPicker.getDocumentAsync({ type: ['image/jpeg', 'image/png', 'application/pdf'], copyToCacheDirectory: true }); const resolved = resolvePickedUpload(result); if (resolved.kind === 'cancelled') { setMessage('Pemilihan file dibatalkan.'); return; } if (resolved.kind === 'invalid') { setFile(undefined); setMessage(resolved.message); return; } setFile(resolved.file); };
  if (order.isPending) return <Screen><LoadingState label="Memuat pembayaran..." /></Screen>; if (order.isError || !order.data) return <Screen><ErrorState message="Pesanan tidak ditemukan." onRetry={() => order.refetch()} /></Screen>;
  const isQris = order.data.paymentMethod.id === 'qris';
  const accountName = isQris ? 'QRIS JA BORDIR SALATIGA' : order.data.paymentMethod.id === 'mandiri' ? 'JA BORDIR SALATIGA' : 'JA BORDIR SALATIGA';
  const accountNumber = isQris ? 'Scan kode QR di bawah' : order.data.paymentMethod.id === 'mandiri' ? '14200 8899 7711' : '0912 3456 7890';
  return (
    <Screen edges={['right', 'left']}>
      <ScrollView contentContainerStyle={{ gap: spacing[4], padding: spacing[4], paddingBottom: spacing[5] }} showsVerticalScrollIndicator={false}>
        <GradientSurface style={{ gap: spacing[2], padding: spacing[4] }}><AppText style={{ color: 'rgba(255,255,255,0.64)' }} variant="caption">TOTAL PEMBAYARAN</AppText><AppText tone="inverse" variant="title">{rupiah(order.data.totalAmount)}</AppText><AppText style={{ color: 'rgba(255,255,255,0.7)' }} variant="caption">{order.data.paymentMethod.name}</AppText></GradientSurface>
        <Card elevated><AppText variant="heading">Instruksi Pembayaran</AppText><AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">Selesaikan pembayaran sesuai metode berikut sebelum mengunggah bukti.</AppText><View style={{ backgroundColor: colors.warningSurface, borderColor: colors.accent, borderRadius: radii.md, borderWidth: 1, gap: spacing[1], marginTop: spacing[3], padding: spacing[3] }}><AppText tone="accent" variant="label">{isQris ? 'Pembayaran QRIS' : `Transfer ${order.data.paymentMethod.id === 'mandiri' ? 'Bank Mandiri' : 'Bank BNI'}`}</AppText><AppText variant="heading">{accountNumber}</AppText><AppText tone="muted" variant="caption">a.n. {accountName}</AppText>{!isQris ? <Button label="Lihat nomor rekening" onPress={() => Alert.alert('Nomor rekening', accountNumber)} size="sm" style={{ alignSelf: 'flex-start', marginTop: spacing[2] }} variant="secondary" /> : null}</View>{isQris ? <View style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, gap: spacing[2], marginTop: spacing[3], padding: spacing[4] }}><View style={{ alignItems: 'center', backgroundColor: colors.onBrand, borderColor: colors.borderStrong, borderWidth: 1, height: 128, justifyContent: 'center', width: 128 }}><AppText style={{ color: colors.primary, letterSpacing: 2 }} variant="heading">QRIS</AppText><AppText tone="muted" variant="caption">JA BORDIR</AppText></View><AppText tone="muted" variant="caption">Gunakan aplikasi e-wallet atau mobile banking.</AppText></View> : null}</Card>
        <Card elevated><AppText variant="heading">Bukti Pembayaran</AppText><AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">JPG, PNG, atau PDF · maksimal 5 MB.</AppText><Pressable accessibilityRole="button" onPress={() => void pick()} style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderColor: colors.borderStrong, borderRadius: radii.md, borderStyle: 'dashed', borderWidth: 1.5, gap: spacing[2], marginTop: spacing[3], paddingVertical: spacing[5] }}><UploadCloud color={colors.accent} size={28} /><AppText variant="label">{file ? 'Ganti bukti pembayaran' : 'Pilih file bukti'}</AppText><AppText tone="muted" variant="caption">Ketuk untuk membuka file picker</AppText></Pressable>{file ? <View style={{ alignItems: 'center', backgroundColor: colors.successSurface, borderColor: colors.success, borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', gap: spacing[2], marginTop: spacing[3], padding: spacing[3] }}><FileText color={colors.success} size={20} /><AppText numberOfLines={1} style={{ flex: 1 }} variant="label">{file.name}</AppText></View> : null}{message ? <AppText tone={file ? 'muted' : 'danger'} variant="caption" style={{ marginTop: spacing[2] }}>{message}</AppText> : null}</Card>
      </ScrollView>
      <BottomActionBar><Button disabled={!file} fullWidth label="Kirim bukti pembayaran" loading={submit.isPending} onPress={async () => { if (!file) return; const updated = await submit.mutateAsync({ orderId: route.params.orderId, file }); navigation.replace('OrderDetail', { orderId: updated.id }); }} size="lg" /></BottomActionBar>
    </Screen>
  );
}

export function OrdersScreen({ navigation }: Props<'Orders'>) {
  const { colors, radii, spacing } = useAppTheme();
  const { state } = useSession();
  const orders = useOrdersQuery();
  const [activeTab, setActiveTab] = useState<'all' | 'waiting' | 'processing' | 'shipped' | 'completed'>('all');
  if (state.status !== 'authenticated') return <Screen><EmptyState actionLabel="Masuk untuk melihat pesanan" message="Riwayat pesanan tersedia setelah Anda masuk ke akun." onAction={() => navigation.navigate('Auth')} title="Pesanan saya" /></Screen>;
  if (orders.isPending) return <Screen><LoadingState label="Memuat pesanan..." /></Screen>;
  if (orders.isError) return <Screen><ErrorState message="Pesanan belum dapat dimuat." onRetry={() => orders.refetch()} /></Screen>;

  const tabs = [
    { code: 'all', label: 'Semua' },
    { code: 'waiting', label: 'Menunggu' },
    { code: 'processing', label: 'Proses' },
    { code: 'shipped', label: 'Dikirim' },
    { code: 'completed', label: 'Selesai' },
  ] as const;
  const matchesTab = (status: OrderStatusCode) => activeTab === 'all'
    || (activeTab === 'waiting' && (status === 'awaiting_payment' || status === 'awaiting_verification'))
    || status === activeTab;
  const filteredOrders = (orders.data ?? []).filter((order) => matchesTab(order.status));
  const statusAppearance = (status: OrderStatusCode) => {
    if (status === 'completed') return { Icon: CheckCircle2, color: colors.success, surface: colors.successSurface };
    if (status === 'cancelled') return { Icon: XCircle, color: colors.danger, surface: colors.dangerSurface };
    if (status === 'shipped') return { Icon: Truck, color: colors.info, surface: colors.infoSurface };
    if (status === 'processing') return { Icon: Package, color: colors.accent, surface: colors.warningSurface };
    return { Icon: Clock3, color: colors.info, surface: colors.infoSurface };
  };

  return (
    <Screen edges={['right', 'bottom', 'left']}>
      <FlatList
        ListEmptyComponent={(
          <EmptyState
            actionLabel="Lihat produk"
            message="Yuk mulai pesan bordir impian kamu!"
            onAction={() => navigation.navigate('MainTabs', { screen: 'Products' })}
            title="Belum ada pesanan"
          />
        )}
        ListHeaderComponent={(
          <View style={{ backgroundColor: colors.brandSurface, marginBottom: spacing[4], paddingVertical: spacing[2] }}>
            <FlatList
              contentContainerStyle={{ gap: spacing[2], paddingHorizontal: spacing[4] }}
              data={tabs}
              horizontal
              keyExtractor={(item) => item.code}
              renderItem={({ item }) => {
                const selected = activeTab === item.code;
                return (
                  <Pressable
                    accessibilityRole="tab"
                    onPress={() => setActiveTab(item.code)}
                    style={{ backgroundColor: selected ? colors.accent : 'rgba(255,255,255,0.12)', borderRadius: radii.pill, paddingHorizontal: spacing[4], paddingVertical: spacing[2] }}
                  >
                    <AppText style={{ color: selected ? colors.onBrand : 'rgba(255,255,255,0.72)' }} variant="caption">{item.label}</AppText>
                  </Pressable>
                );
              }}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        )}
        contentContainerStyle={{ gap: spacing[3], paddingBottom: spacing[8] }}
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const appearance = statusAppearance(item.status);
          const StatusIcon = appearance.Icon;
          return (
            <Card elevated style={{ marginHorizontal: spacing[4], padding: spacing[3] }}>
              <Pressable accessibilityRole="button" onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}>
                <View style={{ alignItems: 'flex-start', flexDirection: 'row', justifyContent: 'space-between' }}>
                  <View>
                    <AppText variant="label">{item.id}</AppText>
                    <AppText tone="muted" variant="caption">{new Date(item.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</AppText>
                  </View>
                  <View style={{ alignItems: 'center', backgroundColor: appearance.surface, borderRadius: radii.md, flexDirection: 'row', gap: spacing[1], paddingHorizontal: spacing[2], paddingVertical: spacing[1] }}>
                    <StatusIcon color={appearance.color} size={13} />
                    <AppText style={{ color: appearance.color }} variant="caption">{orderStatusLabels[item.status]}</AppText>
                  </View>
                </View>

                <View style={{ alignItems: 'center', borderBottomColor: colors.border, borderBottomWidth: 1, flexDirection: 'row', gap: spacing[3], marginVertical: spacing[3], paddingBottom: spacing[3] }}>
                  <View style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderRadius: radii.md, height: 42, justifyContent: 'center', width: 42 }}>
                    <Package color={colors.textMuted} size={21} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText variant="label">Pesanan Bordir Custom</AppText>
                    <AppText tone="muted" variant="caption">{item.items.length} item · {item.shippingMethod.name}</AppText>
                  </View>
                </View>
              </Pressable>

              <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
                <View>
                  <AppText tone="muted" variant="caption">Total Pembayaran</AppText>
                  <AppText tone="accent" variant="heading">{rupiah(item.totalAmount)}</AppText>
                </View>
                {item.status === 'awaiting_payment' ? <Button label="Bayar" onPress={() => navigation.navigate('Payment', { orderId: item.id })} size="sm" /> : null}
                {item.status === 'processing' || item.status === 'shipped' ? <Button label="Lacak" onPress={() => navigation.navigate('Tracking', { orderId: item.id })} size="sm" variant="secondary" /> : null}
              </View>
            </Card>
          );
        }}
      />
    </Screen>
  );
}

export function OrderDetailScreen({ navigation, route }: Props<'OrderDetail'>) {
  const { colors, radii, spacing } = useAppTheme();
  const order = useOrderQuery(route.params.orderId);
  const products = useProductsQuery();
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelOther, setCancelOther] = useState('');
  const [cancelSent, setCancelSent] = useState(false);
  const [preview, setPreview] = useState<'design' | 'proof' | undefined>();
  if (order.isPending) return <Screen><LoadingState label="Memuat detail pesanan..." /></Screen>;
  if (order.isError || !order.data) return <Screen><ErrorState message="Pesanan tidak ditemukan." onRetry={() => order.refetch()} /></Screen>;

  const data = order.data;
  const completedSteps = data.trackingSteps.filter((step) => step.done).length;
  const progress = data.trackingSteps.length > 0 ? completedSteps / data.trackingSteps.length : 0;
  const statusTone = data.status === 'completed' ? 'success' : data.status === 'cancelled' ? 'danger' : data.status === 'awaiting_payment' ? 'warning' : 'primary';
  const detailStatusLabel = data.status === 'processing' ? 'Sedang Diproses' : orderStatusLabels[data.status];
  const canCancel = data.status === 'awaiting_payment' || data.status === 'awaiting_verification';
  const cancelReasons = ['Ingin mengubah desain', 'Ingin mengubah jumlah pesanan', 'Harga tidak sesuai ekspektasi', 'Waktu pengerjaan terlalu lama', 'Ada kendala pembayaran', 'Salah pesan', 'Lainnya'];
  const itemProduct = (line: CartLine) => products.data?.find((product) => product.id === line.productId);
  const submitCancel = () => {
    if (!cancelReason) {
      Alert.alert('Alasan diperlukan', 'Pilih alasan pembatalan terlebih dahulu.');
      return;
    }
    setCancelSent(true);
    setShowCancelModal(false);
  };

  return (
    <Screen edges={['right', 'bottom', 'left']}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing[8] }} showsVerticalScrollIndicator={false}>
        <GradientSurface style={{ borderRadius: 0, paddingHorizontal: spacing[4], paddingVertical: spacing[4] }}>
          <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
            <View>
              <AppText style={{ color: 'rgba(255,255,255,0.66)' }} variant="caption">Nomor Pesanan</AppText>
              <AppText tone="inverse" variant="heading">{data.id}</AppText>
            </View>
            <Badge label={detailStatusLabel} tone={statusTone} />
          </View>
        </GradientSurface>

        <View style={{ gap: spacing[4], padding: spacing[4] }}>
          {cancelSent ? (
            <View style={{ backgroundColor: colors.warningSurface, borderColor: colors.warning, borderRadius: radii.md, borderWidth: 1, padding: spacing[3] }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ flex: 1, gap: spacing[1] }}>
                  <AppText variant="label">Permintaan Pembatalan Dikirim</AppText>
                  <AppText tone="muted" variant="caption">Menunggu persetujuan penjual (1–2 hari kerja).</AppText>
                </View>
                <Button label="Batalkan" onPress={() => { setCancelSent(false); setCancelReason(''); setCancelOther(''); }} size="sm" variant="secondary" />
              </View>
            </View>
          ) : null}

          <Card elevated>
            <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
              <AppText variant="heading">Progress Pesanan</AppText>
              <AppText tone="accent" variant="label">{completedSteps}/{data.trackingSteps.length}</AppText>
            </View>
            <View style={{ backgroundColor: colors.surfaceMuted, borderRadius: radii.pill, height: 7, marginTop: spacing[3], overflow: 'hidden' }}>
              <View style={{ backgroundColor: colors.accent, borderRadius: radii.pill, height: '100%', width: `${progress * 100}%` }} />
            </View>
            <AppText style={{ marginTop: spacing[2] }} tone="muted" variant="caption">Estimasi: {data.estimatedDays ?? 0} hari kerja</AppText>
            <Button fullWidth label="Lihat Tracking Detail" leftIcon={<Truck color={colors.primary} size={18} />} onPress={() => navigation.navigate('Tracking', { orderId: data.id })} style={{ marginTop: spacing[3] }} variant="secondary" />
          </Card>

          <Card elevated>
            <View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[2], marginBottom: spacing[3] }}>
              <MapPin color={colors.accent} size={18} />
              <AppText variant="heading">Info Pengiriman</AppText>
            </View>
            {[
              ['Penerima', data.customerName],
              ['No. HP', data.customerPhone],
              ['Alamat', data.addressLabel ?? (data.shippingMethod.id === 'pickup' ? 'Ambil di toko' : 'Alamat tersimpan')],
              ['Metode', data.shippingMethod.name],
            ].map(([label, value]) => (
              <View key={label} style={{ flexDirection: 'row', gap: spacing[3], marginBottom: spacing[2] }}>
                <AppText style={{ minWidth: 62 }} tone="muted" variant="caption">{label}</AppText>
                <AppText style={{ flex: 1 }} variant="caption">{value}</AppText>
              </View>
            ))}
          </Card>

          <Card elevated>
            <View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[2], marginBottom: spacing[3] }}>
              <CreditCard color={colors.accent} size={18} />
              <AppText variant="heading">Info Pembayaran</AppText>
            </View>
            {[
              ['Metode', data.paymentMethod.name],
              ['Ongkir', data.shippingCost === 0 ? 'Gratis' : rupiah(data.shippingCost)],
              ['Subtotal', rupiah(data.totalAmount - data.shippingCost)],
            ].map(([label, value]) => (
              <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing[2] }}>
                <AppText tone="muted" variant="caption">{label}</AppText>
                <AppText variant="caption">{value}</AppText>
              </View>
            ))}
            <Divider style={{ marginVertical: spacing[1] }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <AppText variant="label">Total</AppText>
              <AppText tone="accent" variant="heading">{rupiah(data.totalAmount)}</AppText>
            </View>
          </Card>

          <Card elevated>
            <AppText variant="heading">Item Pesanan</AppText>
            <View style={{ gap: spacing[3], marginTop: spacing[3] }}>
              {data.items.length === 0 ? <AppText tone="muted">Pesanan custom</AppText> : data.items.map((line) => {
                const product = itemProduct(line);
                return (
                  <View key={line.id} style={{ flexDirection: 'row', gap: spacing[3] }}>
                    <RemoteImage fallbackLabel="Produk" style={{ borderRadius: radii.md, height: 68, width: 68 }} uri={product?.imageUrls[0]} />
                    <View style={{ flex: 1, gap: spacing[1] }}>
                      <AppText numberOfLines={2} variant="label">{product?.name ?? 'Produk custom'}</AppText>
                      <AppText tone="muted" variant="caption">{line.quantity} pcs · {embroideryTypeLabels[line.embroideryType]} · {embroiderySizeLabels[line.embroiderySize]}</AppText>
                      {line.notes ? <AppText tone="muted" variant="caption">Catatan: {line.notes}</AppText> : null}
                      <AppText tone="accent" variant="label">{rupiah((line.unitPriceSnapshot ?? 0) * line.quantity)}</AppText>
                    </View>
                  </View>
                );
              })}
            </View>
          </Card>

          <Card elevated>
            <AppText variant="heading">File Desain</AppText>
            <View style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', gap: spacing[3], marginTop: spacing[3], padding: spacing[3] }}>
              <View style={{ alignItems: 'center', backgroundColor: colors.warningSurface, borderRadius: radii.md, height: 38, justifyContent: 'center', width: 38 }}>
                <Package color={colors.accent} size={18} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="label">{data.items.some((line) => line.designFile) ? 'File desain pesanan' : 'Belum ada file desain'}</AppText>
                <AppText tone="muted" variant="caption">JPG, PNG, PDF, AI, CDR, atau SVG</AppText>
              </View>
              <Button label="Lihat" onPress={() => setPreview('design')} size="sm" variant="secondary" />
            </View>
          </Card>

          {data.paymentProof ? (
            <Card elevated>
              <AppText variant="heading">Bukti Pembayaran</AppText>
              <View style={{ alignItems: 'center', backgroundColor: colors.successSurface, borderColor: colors.success, borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', gap: spacing[3], marginTop: spacing[3], padding: spacing[3] }}>
                <CheckCircle2 color={colors.success} size={20} />
                <View style={{ flex: 1 }}>
                  <AppText variant="label">Bukti sudah diunggah</AppText>
                  <AppText tone="muted" variant="caption">Menunggu verifikasi admin</AppText>
                </View>
                <Button label="Lihat" onPress={() => setPreview('proof')} size="sm" variant="secondary" />
              </View>
            </Card>
          ) : null}

          <View style={{ gap: spacing[3] }}>
            {data.status === 'awaiting_payment' ? <Button fullWidth label="Bayar Sekarang" onPress={() => navigation.navigate('Payment', { orderId: data.id })} size="lg" /> : null}
            {data.status === 'processing' || data.status === 'shipped' ? <Button fullWidth label="Lacak Pesanan" onPress={() => navigation.navigate('Tracking', { orderId: data.id })} size="lg" variant="secondary" /> : null}
            {canCancel && !cancelSent ? <Button fullWidth label="Ajukan Pembatalan" onPress={() => setShowCancelModal(true)} variant="danger" /> : null}
          </View>
        </View>
      </ScrollView>

      <Modal animationType="slide" onRequestClose={() => setShowCancelModal(false)} transparent visible={showCancelModal}>
        <View style={{ backgroundColor: 'rgba(0,0,0,0.56)', flex: 1, justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.surface, borderTopLeftRadius: radii.xl, borderTopRightRadius: radii.xl, gap: spacing[3], padding: spacing[5] }}>
            <View style={{ alignSelf: 'center', backgroundColor: colors.borderStrong, borderRadius: radii.pill, height: 4, width: 38 }} />
            <AppText variant="heading">Ajukan Pembatalan</AppText>
            <AppText tone="muted" variant="caption">Pilih alasan pembatalan. Permintaan perlu disetujui penjual.</AppText>
            {cancelReasons.map((reason) => (
              <Pressable key={reason} onPress={() => setCancelReason(reason)} style={{ alignItems: 'center', borderColor: cancelReason === reason ? colors.accent : colors.border, borderRadius: radii.md, borderWidth: 1, flexDirection: 'row', gap: spacing[3], padding: spacing[3] }}>
                <View style={{ backgroundColor: cancelReason === reason ? colors.accent : 'transparent', borderColor: cancelReason === reason ? colors.accent : colors.borderStrong, borderRadius: radii.pill, borderWidth: 2, height: 17, width: 17 }} />
                <AppText tone={cancelReason === reason ? 'accent' : 'default'}>{reason}</AppText>
              </Pressable>
            ))}
            {cancelReason === 'Lainnya' ? <TextInput multiline onChangeText={setCancelOther} placeholder="Jelaskan alasan lainnya..." style={{ backgroundColor: colors.inputBackground, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, color: colors.text, minHeight: 72, padding: spacing[3], textAlignVertical: 'top' }} value={cancelOther} /> : null}
            <View style={{ flexDirection: 'row', gap: spacing[3] }}>
              <Button fullWidth label="Batal" onPress={() => setShowCancelModal(false)} style={{ flex: 1 }} variant="secondary" />
              <Button fullWidth label="Kirim Permintaan" onPress={submitCancel} style={{ flex: 1 }} variant="danger" />
            </View>
          </View>
        </View>
      </Modal>

      <Modal animationType="fade" onRequestClose={() => setPreview(undefined)} transparent visible={Boolean(preview)}>
        <View style={{ alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.72)', flex: 1, justifyContent: 'center', padding: spacing[5] }}>
          <Card style={{ gap: spacing[3], width: '100%' }}>
            <AppText variant="heading">{preview === 'proof' ? 'Bukti Pembayaran' : 'Preview File Desain'}</AppText>
            <View style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderRadius: radii.md, gap: spacing[2], justifyContent: 'center', minHeight: 180, padding: spacing[4] }}>
              <Package color={colors.accent} size={34} />
              <AppText align="center" tone="muted">Preview file akan tersedia setelah upload file nyata.</AppText>
            </View>
            <Button fullWidth label="Tutup" onPress={() => setPreview(undefined)} />
          </Card>
        </View>
      </Modal>
    </Screen>
  );
}

export function TrackingScreen({ navigation, route }: Props<'Tracking'>) {
  const { colors, radii, spacing } = useAppTheme();
  const order = useOrderQuery(route.params.orderId);
  if (order.isPending) return <Screen><LoadingState label="Memuat pelacakan..." /></Screen>;
  if (order.isError || !order.data) return <Screen><ErrorState message="Pesanan tidak ditemukan." onRetry={() => order.refetch()} /></Screen>;
  const data = order.data;
  const completedCount = data.trackingSteps.filter((step) => step.done).length;
  const lastDoneIndex = data.trackingSteps.reduce((last, step, index) => step.done ? index : last, -1);
  const lastDone = lastDoneIndex >= 0 ? data.trackingSteps[lastDoneIndex] : undefined;
  const statusLabel = data.status === 'processing' ? 'Diproses' : orderStatusLabels[data.status];

  return (
    <Screen scroll edges={['right', 'bottom', 'left']} contentContainerStyle={{ paddingBottom: spacing[8] }}>
      <GradientSurface style={{ borderRadius: 0, gap: spacing[2], paddingHorizontal: spacing[4], paddingVertical: spacing[4] }}>
        <AppText style={{ color: 'rgba(255,255,255,0.62)' }} variant="caption">Nomor Pesanan</AppText>
        <AppText tone="inverse" variant="heading">{data.id}</AppText>
        <View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[3] }}><View style={{ alignItems: 'center', backgroundColor: 'rgba(249,115,22,0.18)', borderRadius: radii.md, flexDirection: 'row', gap: spacing[2], paddingHorizontal: spacing[3], paddingVertical: spacing[2] }}><Package color={colors.accent} size={15} /><AppText tone="accent" variant="caption">{statusLabel}</AppText></View><AppText style={{ color: 'rgba(255,255,255,0.62)' }} variant="caption">{completedCount}/{data.trackingSteps.length} tahap selesai</AppText></View>
      </GradientSurface>

      <View style={{ gap: spacing[4], padding: spacing[4] }}>
        {lastDone ? <AnimatedEntrance><View style={{ backgroundColor: colors.warningSurface, borderColor: colors.accent, borderRadius: radii.lg, borderWidth: 1, gap: spacing[1], padding: spacing[4] }}><AppText style={{ letterSpacing: 1 }} tone="accent" variant="caption">STATUS TERKINI</AppText><AppText variant="heading">{lastDone.label}</AppText><AppText tone="muted" variant="caption">{lastDone.description}</AppText>{lastDone.completedAt ? <AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">{lastDone.completedAt}</AppText> : null}</View></AnimatedEntrance> : null}

        <AnimatedEntrance delay={60}>
          <Card elevated><AppText style={{ marginBottom: spacing[4] }} variant="heading">Riwayat Proses</AppText>{data.trackingSteps.map((step, index) => { const current = index === lastDoneIndex; const isLast = index === data.trackingSteps.length - 1; return <View key={step.code} style={{ flexDirection: 'row', gap: spacing[3] }}><View style={{ alignItems: 'center', width: 32 }}><View style={{ alignItems: 'center', backgroundColor: step.done ? current ? colors.accent : colors.warningSurface : colors.surfaceMuted, borderColor: current ? 'rgba(249,115,22,0.35)' : step.done ? colors.warningSurface : colors.border, borderRadius: radii.pill, borderWidth: current ? 3 : step.done ? 0 : 2, height: 32, justifyContent: 'center', width: 32 }}>{step.done ? <CheckCircle2 color={current ? colors.onAccent : colors.accent} size={17} /> : <Circle color={colors.textMuted} size={14} />}</View>{!isLast ? <View style={{ backgroundColor: index < lastDoneIndex ? colors.accent : colors.border, flex: 1, minHeight: 34, width: 2 }} /> : null}</View><View style={{ flex: 1, paddingBottom: isLast ? 0 : spacing[4], paddingTop: spacing[1] }}><AppText tone={step.done ? 'default' : 'muted'} variant="label">{step.label}</AppText><AppText style={{ marginTop: spacing[1] }} tone="muted" variant="caption">{step.description}</AppText>{step.completedAt ? <AppText style={{ marginTop: spacing[1] }} tone="accent" variant="caption">{step.completedAt}</AppText> : null}</View></View>; })}</Card>
        </AnimatedEntrance>

        <Card elevated><View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[2] }}><Clock3 color={colors.accent} size={17} /><AppText variant="heading">Estimasi Proses</AppText></View><View style={{ alignItems: 'center', flexDirection: 'row', gap: spacing[3], marginTop: spacing[3] }}><View style={{ alignItems: 'center', backgroundColor: colors.warningSurface, borderRadius: radii.md, flex: 1, padding: spacing[3] }}><AppText tone="accent" variant="display">{data.estimatedDays ?? 0}</AppText><AppText tone="muted" variant="caption">Hari Kerja</AppText></View><AppText style={{ flex: 1.7 }} tone="muted" variant="caption">Estimasi selesai tergantung kompleksitas desain dan antrian produksi. Admin akan menghubungi jika ada perubahan.</AppText></View></Card>

        <Pressable accessibilityRole="button" onPress={() => navigation.navigate('Chat')} style={({ pressed }) => ({ alignItems: 'center', backgroundColor: colors.infoSurface, borderColor: colors.info, borderRadius: radii.lg, borderWidth: 1, flexDirection: 'row', gap: spacing[3], opacity: pressed ? 0.82 : 1, padding: spacing[4] })}><View style={{ alignItems: 'center', backgroundColor: colors.brandSurface, borderRadius: radii.md, height: 38, justifyContent: 'center', width: 38 }}><Truck color={colors.onBrand} size={20} /></View><View style={{ flex: 1 }}><AppText variant="label">Ada pertanyaan?</AppText><AppText tone="muted" variant="caption">Hubungi admin via chat atau WhatsApp</AppText></View><ChevronRight color={colors.textMuted} size={18} /></Pressable>
      </View>
    </Screen>
  );
}
