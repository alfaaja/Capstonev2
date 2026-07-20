import { selectCartCount, selectCartSubtotal, useCartStore } from '../src/store/cartStore';

describe('cart store', () => {
  beforeEach(() => useCartStore.getState().clear());

  it('merges matching customization and calculates cart values', () => {
    const cart = useCartStore.getState();
    cart.addItem({ productId: 'j1', quantity: 1, embroideryType: 'standard', embroiderySize: '6_10_cm', unitPriceSnapshot: 450000 });
    cart.addItem({ productId: 'j1', quantity: 2, embroideryType: 'standard', embroiderySize: '6_10_cm', unitPriceSnapshot: 450000 });

    const state = useCartStore.getState();
    expect(state.items).toHaveLength(1);
    expect(selectCartCount(state)).toBe(3);
    expect(selectCartSubtotal(state)).toBe(1350000);
  });

  it('removes a line when quantity becomes zero', () => {
    const cart = useCartStore.getState();
    cart.addItem({ productId: 't1', quantity: 1, embroideryType: 'standard', embroiderySize: '6_10_cm', unitPriceSnapshot: 95000 });
    const id = useCartStore.getState().items[0]?.id;
    if (!id) throw new Error('Cart line harus dibuat.');

    useCartStore.getState().updateQuantity(id, 0);
    expect(useCartStore.getState().items).toEqual([]);
  });
});
