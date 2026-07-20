import type { CompositeScreenProps } from '@react-navigation/native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  ChevronLeft,
  ChevronRight,
  Package,
  ShieldCheck,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  Zap,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, View } from 'react-native';

import { EmptyState, ErrorState, LoadingState } from '../../../../components/feedback';
import { BottomActionBar, Screen } from '../../../../components/layout';
import { AnimatedEntrance } from '../../../../components/motion';
import {
  AppText,
  Badge,
  Button,
  Card,
  ProductCard,
  RemoteImage,
  SearchField,
} from '../../../../components/ui';
import type { Product, ProductCategoryCode } from '../../../../domain';
import type { CustomerStackParamList, MainTabParamList } from '../../../../navigation/types';
import { useProductQuery, useProductsQuery } from '../../../../services/queries';
import { useCartStore } from '../../../../store/cartStore';
import { useAppTheme } from '../../../../theme/useAppTheme';
import { useSession } from '../../../auth/session/SessionProvider';

type ProductsProps = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Products'>,
  NativeStackScreenProps<CustomerStackParamList>
>;
type ProductDetailProps = NativeStackScreenProps<CustomerStackParamList, 'ProductDetail'>;
type SortCode = 'popular' | 'newest' | 'rating' | 'price_asc' | 'price_desc';

const categories: { code?: ProductCategoryCode; label: string }[] = [
  { label: 'Semua' },
  { code: 'jacket', label: 'Jaket' },
  { code: 'cap', label: 'Topi' },
  { code: 'uniform', label: 'Seragam' },
  { code: 'emblem', label: 'Emblem' },
  { code: 'bag', label: 'Tas' },
];

const sortOptions: { code: SortCode; label: string }[] = [
  { code: 'popular', label: 'Terlaris' },
  { code: 'newest', label: 'Terbaru' },
  { code: 'rating', label: 'Rating' },
  { code: 'price_asc', label: 'Termurah' },
  { code: 'price_desc', label: 'Termahal' },
];

const rupiah = (value: number) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
}).format(value);

const discountLabel = (product: Product) => product.originalPrice
  ? `-${Math.round((1 - product.price / product.originalPrice) * 100)}%`
  : undefined;

function CatalogHeader({
  category,
  count,
  onCategoryChange,
  onQueryChange,
  onSortChange,
  query,
  sort,
}: {
  category?: ProductCategoryCode;
  count: number;
  onCategoryChange: (value?: ProductCategoryCode) => void;
  onQueryChange: (value: string) => void;
  onSortChange: (value?: SortCode) => void;
  query: string;
  sort?: SortCode;
}) {
  const { colors, radii, spacing } = useAppTheme();
  const [showSort, setShowSort] = useState(false);
  const activeSort = sortOptions.find((option) => option.code === sort);

  return (
    <View>
      <View style={{ backgroundColor: colors.brandSurface, paddingVertical: spacing[3] }}>
        <FlatList
          contentContainerStyle={{ gap: spacing[2], paddingHorizontal: spacing[3] }}
          data={categories}
          horizontal
          keyExtractor={(item) => item.code ?? 'all'}
          renderItem={({ item }) => {
            const selected = category === item.code;
            return (
              <Pressable
                accessibilityRole="button"
                onPress={() => onCategoryChange(item.code)}
                style={({ pressed }) => ({
                  backgroundColor: selected ? colors.accent : 'rgba(255,255,255,0.13)',
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.82 : 1,
                  paddingHorizontal: spacing[4],
                  paddingVertical: spacing[2],
                })}
              >
                <AppText style={{ color: selected ? colors.onBrand : 'rgba(255,255,255,0.74)' }} variant="caption">
                  {item.label}
                </AppText>
              </Pressable>
            );
          }}
          showsHorizontalScrollIndicator={false}
        />
      </View>

      <View style={{ gap: spacing[3], padding: spacing[3] }}>
        <SearchField onChangeText={onQueryChange} placeholder="Cari produk bordir..." value={query} />
        <View style={{ alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText tone="muted" variant="caption">{count} produk</AppText>
          <Pressable
            accessibilityRole="button"
            onPress={() => setShowSort((value) => !value)}
            style={({ pressed }) => ({
              alignItems: 'center',
              backgroundColor: showSort ? colors.warningSurface : colors.surfaceMuted,
              borderColor: showSort ? colors.accent : colors.border,
              borderRadius: radii.md,
              borderWidth: 1,
              flexDirection: 'row',
              gap: spacing[2],
              opacity: pressed ? 0.82 : 1,
              paddingHorizontal: spacing[3],
              paddingVertical: spacing[2],
            })}
          >
            <SlidersHorizontal color={showSort ? colors.accent : colors.textMuted} size={16} />
            <AppText tone={showSort ? 'accent' : 'muted'} variant="caption">
              {activeSort?.label ?? 'Urutkan'}
            </AppText>
          </Pressable>
        </View>

        {showSort ? (
          <Card style={{ padding: 0 }}>
            {sortOptions.map((option) => (
              <Pressable
                accessibilityRole="button"
                key={option.code}
                onPress={() => {
                  onSortChange(sort === option.code ? undefined : option.code);
                  setShowSort(false);
                }}
                style={({ pressed }) => ({
                  backgroundColor: sort === option.code ? colors.warningSurface : pressed ? colors.surfaceMuted : colors.surface,
                  borderBottomColor: colors.border,
                  borderBottomWidth: option.code === 'price_desc' ? 0 : 1,
                  paddingHorizontal: spacing[4],
                  paddingVertical: spacing[3],
                })}
              >
                <AppText tone={sort === option.code ? 'accent' : 'default'} variant="label">
                  {option.label}
                </AppText>
              </Pressable>
            ))}
          </Card>
        ) : null}

        {query ? (
          <View style={{ backgroundColor: colors.warningSurface, borderRadius: radii.md, padding: spacing[3] }}>
            <AppText variant="caption">Hasil pencarian: <AppText tone="accent" variant="caption">{query}</AppText></AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

export function ProductsScreen({ navigation }: ProductsProps) {
  const { spacing } = useAppTheme();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ProductCategoryCode>();
  const [sort, setSort] = useState<SortCode>();
  const products = useProductsQuery({ category, query });
  const sortedProducts = useMemo(() => {
    const result = [...(products.data ?? [])];
    if (sort === 'popular') return result.sort((a, b) => b.soldCount - a.soldCount);
    if (sort === 'newest') return result.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    if (sort === 'rating') return result.sort((a, b) => b.rating - a.rating);
    if (sort === 'price_asc') return result.sort((a, b) => a.price - b.price);
    if (sort === 'price_desc') return result.sort((a, b) => b.price - a.price);
    return result;
  }, [products.data, sort]);

  if (products.isPending) return <Screen><LoadingState label="Memuat katalog..." /></Screen>;
  if (products.isError) return <Screen><ErrorState message="Katalog belum dapat dimuat." onRetry={() => products.refetch()} /></Screen>;

  return (
    <Screen edges={['right', 'bottom', 'left']}>
      <FlatList
        ListEmptyComponent={(
          <EmptyState
            actionLabel="Reset filter"
            message="Coba ubah kategori, urutan, atau kata kunci."
            onAction={() => { setCategory(undefined); setQuery(''); setSort(undefined); }}
            title="Produk tidak ditemukan"
          />
        )}
        ListHeaderComponent={(
          <CatalogHeader
            category={category}
            count={sortedProducts.length}
            onCategoryChange={setCategory}
            onQueryChange={setQuery}
            onSortChange={setSort}
            query={query}
            sort={sort}
          />
        )}
        columnWrapperStyle={{ gap: spacing[3], paddingHorizontal: spacing[3] }}
        contentContainerStyle={{ gap: spacing[3], paddingBottom: spacing[8] }}
        data={sortedProducts}
        keyExtractor={(item) => item.id}
        numColumns={2}
        renderItem={({ item }) => (
          <ProductCard
            badgeLabel={item.isBestSeller ? 'TERLARIS' : item.isNew ? 'BARU' : undefined}
            discountLabel={discountLabel(item)}
            imageUrl={item.imageUrls[0]}
            name={item.name}
            onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
            originalPriceLabel={item.originalPrice ? rupiah(item.originalPrice) : undefined}
            priceLabel={rupiah(item.price)}
            ratingLabel={`${item.rating} · ${item.soldCount} terjual`}
            style={{ flex: 1, minWidth: 0 }}
          />
        )}
      />
    </Screen>
  );
}

function RatingStars({ rating, size = 13 }: { rating: number; size?: number }) {
  const { colors } = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          color={colors.accent}
          fill={index < Math.floor(rating) ? colors.accent : 'transparent'}
          key={index}
          size={size}
        />
      ))}
    </View>
  );
}

export function ProductDetailScreen({ navigation, route }: ProductDetailProps) {
  const { colors, radii, spacing } = useAppTheme();
  const { state } = useSession();
  const product = useProductQuery(route.params.productId);
  const relatedProducts = useProductsQuery();
  const addItem = useCartStore((store) => store.addItem);
  const [imageIndex, setImageIndex] = useState(0);
  const [tab, setTab] = useState<'description' | 'reviews'>('description');

  if (product.isPending) return <Screen><LoadingState label="Memuat detail produk..." /></Screen>;
  if (product.isError || !product.data) return <Screen><ErrorState message="Produk tidak ditemukan." onRetry={() => product.refetch()} /></Screen>;

  const item = product.data;
  const images = item.imageUrls.length > 0 ? item.imageUrls : [undefined];
  const related = (relatedProducts.data ?? [])
    .filter((candidate) => candidate.category === item.category && candidate.id !== item.id)
    .slice(0, 4);
  const addToCart = () => {
    addItem({
      productId: item.id,
      quantity: 1,
      embroideryType: 'standard',
      embroiderySize: '6_10_cm',
      unitPriceSnapshot: item.price,
    });
    navigation.navigate('Cart');
  };
  const startOrder = () => {
    if (state.status !== 'authenticated') {
      navigation.navigate('Auth');
      return;
    }
    navigation.navigate('OrderForm', { productId: item.id });
  };

  return (
    <Screen edges={['right', 'left']}>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing[5] }} showsVerticalScrollIndicator={false}>
        <AnimatedEntrance style={{ backgroundColor: '#111111' }} variant="fade">
          <View style={{ backgroundColor: '#111111', position: 'relative' }}>
          <RemoteImage
            accessibilityLabel={`Foto ${item.name}`}
            contentFit="cover"
            style={{ width: '100%', aspectRatio: 1.54 }}
            uri={images[imageIndex]}
          />
          {images.length > 1 ? (
            <>
              <Pressable
                accessibilityLabel="Foto sebelumnya"
                onPress={() => setImageIndex((value) => (value - 1 + images.length) % images.length)}
                style={{ alignItems: 'center', backgroundColor: colors.overlay, borderRadius: radii.pill, height: 34, justifyContent: 'center', left: spacing[3], position: 'absolute', top: '44%', width: 34 }}
              >
                <ChevronLeft color={colors.onBrand} size={19} />
              </Pressable>
              <Pressable
                accessibilityLabel="Foto berikutnya"
                onPress={() => setImageIndex((value) => (value + 1) % images.length)}
                style={{ alignItems: 'center', backgroundColor: colors.overlay, borderRadius: radii.pill, height: 34, justifyContent: 'center', position: 'absolute', right: spacing[3], top: '44%', width: 34 }}
              >
                <ChevronRight color={colors.onBrand} size={19} />
              </Pressable>
            </>
          ) : null}
          <View style={{ bottom: spacing[3], flexDirection: 'row', gap: 5, justifyContent: 'center', left: 0, position: 'absolute', right: 0 }}>
            {images.map((_, index) => (
              <Pressable
                accessibilityLabel={`Tampilkan foto ${index + 1}`}
                key={index}
                onPress={() => setImageIndex(index)}
                style={{ backgroundColor: imageIndex === index ? colors.accent : 'rgba(255,255,255,0.56)', borderRadius: radii.pill, height: 6, width: imageIndex === index ? 20 : 6 }}
              />
            ))}
          </View>
          </View>
        </AnimatedEntrance>

        <FlatList
          contentContainerStyle={{ gap: spacing[2], padding: spacing[3] }}
          data={images}
          horizontal
          keyExtractor={(_, index) => String(index)}
          renderItem={({ item: image, index }) => (
            <Pressable
              accessibilityLabel={`Pilih foto ${index + 1}`}
              onPress={() => setImageIndex(index)}
              style={{ borderColor: index === imageIndex ? colors.accent : colors.border, borderRadius: radii.md, borderWidth: 2, overflow: 'hidden' }}
            >
              <RemoteImage contentFit="cover" style={{ height: 54, width: 54 }} uri={image} />
            </Pressable>
          )}
          showsHorizontalScrollIndicator={false}
          style={{ backgroundColor: colors.surface }}
        />

        <AnimatedEntrance delay={60} style={{ backgroundColor: colors.surface, gap: spacing[3], padding: spacing[4] }}>
          {item.isBestSeller ? <Badge label="BEST SELLER" tone="warning" /> : null}
          <AppText variant="heading">{item.name}</AppText>
          <View style={{ alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
            <RatingStars rating={item.rating} />
            <AppText tone="accent" variant="label">{item.rating}</AppText>
            <AppText tone="muted" variant="caption">({item.reviewCount} ulasan)</AppText>
            <AppText tone="muted" variant="caption">· {item.soldCount} terjual</AppText>
          </View>
          <View style={{ alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] }}>
            <AppText tone="accent" variant="title">{rupiah(item.price)}</AppText>
            {item.originalPrice ? <AppText style={{ textDecorationLine: 'line-through' }} tone="muted">{rupiah(item.originalPrice)}</AppText> : null}
            {discountLabel(item) ? <Badge label={discountLabel(item) ?? ''} tone="danger" /> : null}
          </View>
        </AnimatedEntrance>

        <View style={{ backgroundColor: colors.surface, flexDirection: 'row', gap: spacing[2], marginTop: spacing[2], padding: spacing[3] }}>
          {[
            { Icon: Package, label: 'Min. 1 Pcs' },
            { Icon: ShieldCheck, label: 'Kualitas Terjamin' },
            { Icon: Zap, label: 'Proses Cepat' },
          ].map(({ Icon, label }) => (
            <View key={label} style={{ alignItems: 'center', backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderRadius: radii.md, borderWidth: 1, flex: 1, gap: spacing[1], minHeight: 72, justifyContent: 'center', padding: spacing[2] }}>
              <Icon color={colors.accent} size={18} />
              <AppText align="center" tone="muted" variant="caption">{label}</AppText>
            </View>
          ))}
        </View>

        <AnimatedEntrance delay={110} style={{ backgroundColor: colors.surface, marginTop: spacing[2] }}>
          <View style={{ borderBottomColor: colors.border, borderBottomWidth: 1, flexDirection: 'row' }}>
            {([
              { code: 'description', label: 'Deskripsi' },
              { code: 'reviews', label: `Ulasan (${item.reviewCount})` },
            ] as const).map((entry) => (
              <Pressable
                accessibilityRole="tab"
                key={entry.code}
                onPress={() => setTab(entry.code)}
                style={{ alignItems: 'center', borderBottomColor: tab === entry.code ? colors.accent : 'transparent', borderBottomWidth: 3, flex: 1, padding: spacing[3] }}
              >
                <AppText tone={tab === entry.code ? 'accent' : 'muted'} variant="label">{entry.label}</AppText>
              </Pressable>
            ))}
          </View>
          <View style={{ gap: spacing[4], padding: spacing[4] }}>
            {tab === 'description' ? (
              <AppText tone="muted">{item.description}</AppText>
            ) : item.reviews.length === 0 ? (
              <EmptyState message="Jadilah pelanggan pertama yang memberikan ulasan." title="Belum ada ulasan" />
            ) : item.reviews.map((review) => (
              <View key={review.id} style={{ flexDirection: 'row', gap: spacing[3] }}>
                <RemoteImage
                  fallbackLabel={review.userName.slice(0, 1)}
                  style={{ borderRadius: 18, height: 36, width: 36 }}
                  uri={review.avatarUrl}
                />
                <View style={{ flex: 1, gap: spacing[1] }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <AppText variant="label">{review.userName}</AppText>
                    <AppText tone="muted" variant="caption">{new Date(review.createdAt).toLocaleDateString('id-ID')}</AppText>
                  </View>
                  <RatingStars rating={review.rating} size={11} />
                  <AppText tone="muted" variant="caption">{review.comment}</AppText>
                </View>
              </View>
            ))}
          </View>
        </AnimatedEntrance>

        {related.length > 0 ? (
          <View style={{ gap: spacing[3], paddingTop: spacing[4] }}>
            <AppText style={{ paddingHorizontal: spacing[4] }} variant="heading">Produk Serupa</AppText>
            <FlatList
              contentContainerStyle={{ gap: spacing[3], paddingHorizontal: spacing[4] }}
              data={related}
              horizontal
              keyExtractor={(relatedItem) => relatedItem.id}
              renderItem={({ item: relatedItem }) => (
                <ProductCard
                  imageUrl={relatedItem.imageUrls[0]}
                  name={relatedItem.name}
                  onPress={() => navigation.push('ProductDetail', { productId: relatedItem.id })}
                  priceLabel={rupiah(relatedItem.price)}
                  ratingLabel={`${relatedItem.rating} · ${relatedItem.soldCount} terjual`}
                  style={{ width: 164 }}
                />
              )}
              showsHorizontalScrollIndicator={false}
            />
          </View>
        ) : null}
      </ScrollView>

      <BottomActionBar>
        <View style={{ flexDirection: 'row', gap: spacing[2] }}>
          <Button
            accessibilityLabel="Tambah produk ke keranjang"
            label="Keranjang"
            leftIcon={<ShoppingCart color={colors.primary} size={21} />}
            onPress={addToCart}
            variant="secondary"
          />
          <Button fullWidth label="Pesan Sekarang" onPress={startOrder} style={{ flex: 1 }} />
        </View>
      </BottomActionBar>
    </Screen>
  );
}
