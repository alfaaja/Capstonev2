import type { SupabaseClient, User } from '@supabase/supabase-js';

import { AppError, type AuthSession, type SignInInput, type SignUpInput, type UserRole } from '../../domain';
import type { AuthService } from '../contracts';

type ProfileRoleRow = { role: string | null };

export class SupabaseAuthService implements AuthService {
  public constructor(private readonly client: SupabaseClient) {}

  private async resolveRole(user: User): Promise<UserRole> {
    const metadataRole = user.app_metadata.role;
    if (metadataRole === 'admin' || metadataRole === 'customer') return metadataRole;

    const { data, error } = await this.client.from('profiles').select('role').eq('id', user.id).maybeSingle<ProfileRoleRow>();
    if (error) throw new AppError('UNKNOWN', `Gagal membaca role profile: ${error.message}`);
    return data?.role === 'admin' ? 'admin' : 'customer';
  }

  private async toSession(user: User, accessToken?: string): Promise<AuthSession> {
    return { userId: user.id, role: await this.resolveRole(user), accessToken };
  }

  public async getSession(): Promise<AuthSession | null> {
    const { data, error } = await this.client.auth.getSession();
    if (error) throw new AppError('UNAUTHORIZED', error.message);
    if (!data.session) return null;
    return this.toSession(data.session.user, data.session.access_token);
  }

  public async signIn(input: SignInInput): Promise<AuthSession> {
    const { data, error } = await this.client.auth.signInWithPassword(input);
    if (error || !data.session) throw new AppError('UNAUTHORIZED', error?.message ?? 'Sesi login tidak tersedia.');
    return this.toSession(data.user, data.session.access_token);
  }

  public async signUp(input: SignUpInput): Promise<AuthSession> {
    const { data, error } = await this.client.auth.signUp({
      email: input.email,
      password: input.password,
      options: { data: { name: input.name, phone: input.phone } },
    });
    if (error) throw new AppError('VALIDATION', error.message);
    if (!data.session || !data.user) throw new AppError('UNAUTHORIZED', 'Periksa email untuk mengonfirmasi akun sebelum masuk.');
    return this.toSession(data.user, data.session.access_token);
  }

  public async signOut(): Promise<void> {
    const { error } = await this.client.auth.signOut();
    if (error) throw new AppError('UNKNOWN', error.message);
  }

  public subscribe(listener: (session: AuthSession | null) => void): () => void {
    const { data } = this.client.auth.onAuthStateChange((_event, session) => {
      setTimeout(() => {
        if (!session) listener(null);
        else void this.toSession(session.user, session.access_token).then(listener).catch(() => listener(null));
      }, 0);
    });
    return () => data.subscription.unsubscribe();
  }
}
