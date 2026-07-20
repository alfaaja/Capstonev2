import { selectRootFlow } from '../src/navigation/rootFlow';
import { queryKeys } from '../src/services/queryKeys';

describe('navigation reset and query keys', () => {
  it('selects admin/customer/auth flow from session state', () => {
    expect(selectRootFlow({ status: 'authenticated', session: { role: 'admin' } })).toBe('Admin');
    expect(selectRootFlow({ status: 'authenticated', session: { role: 'customer' } })).toBe('Customer');
    expect(selectRootFlow({ status: 'anonymous' })).toBe('Customer');
  });

  it('keeps product filters and mock scenario in stable query keys', () => {
    expect(queryKeys.products.list({ query: 'jaket' }, 'error')).toEqual([
      'products', 'list', { query: 'jaket' }, { scenario: 'error' },
    ]);
  });
});
