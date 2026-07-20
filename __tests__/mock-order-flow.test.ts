import { MockOrderRepository } from '../src/services/mock/adapters';

describe('mock order happy path', () => {
  it('creates an order, accepts payment proof, and progresses status', async () => {
    const orders = new MockOrderRepository({ delayMs: 0 });
    const order = await orders.create({
      userId: 'user1',
      items: [{ id: 'line-1', productId: 'j1', quantity: 1, embroideryType: 'standard', embroiderySize: '6_10_cm', unitPriceSnapshot: 450000 }],
      shippingMethodId: 'jne',
      paymentMethodId: 'bni',
      addressId: 'addr1',
    });

    expect(order.shippingMethod.name).toBe('JNE Regular');
    expect(order.shippingCost).toBe(15000);
    expect(order.paymentMethod.name).toBe('Transfer Bank BNI');
    expect(order.totalAmount).toBe(465000);

    await orders.uploadPaymentProof({ orderId: order.id, file: { uri: 'file:///proof.jpg', name: 'proof.jpg', mimeType: 'image/jpeg', sizeBytes: 1024 } });
    const verified = await orders.updateStatus(order.id, { status: 'awaiting_verification' });
    const processing = await orders.updateStatus(order.id, { status: 'processing' });

    expect(verified.paymentProof?.bucket).toBe('mock-payments');
    expect(processing.status).toBe('processing');
  });
});
