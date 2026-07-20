export type RootFlowSession =
  | { status: 'restoring' }
  | { status: 'anonymous' }
  | { status: 'authenticated'; session: { role: 'customer' | 'admin' } };

export type RootFlow = 'Bootstrap' | 'Customer' | 'Admin';

export function selectRootFlow(state: RootFlowSession): RootFlow {
  if (state.status === 'restoring') return 'Bootstrap';
  return state.status === 'authenticated' && state.session.role === 'admin'
    ? 'Admin'
    : 'Customer';
}
