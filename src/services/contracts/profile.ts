import type { Profile } from '../../domain/account';

export type ProfilePatch = Partial<Pick<Profile, 'name' | 'phone' | 'avatarUrl'>>;

export interface ProfileRepository {
  getMine(): Promise<Profile>;
  /** Hanya tersedia bagi peran yang telah diotorisasi oleh backend. */
  listAll(): Promise<Profile[]>;
  updateMine(patch: ProfilePatch): Promise<Profile>;
}
