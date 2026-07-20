import type { Address, AddressInput } from '../../domain/account';

export interface AddressRepository {
  listMine(): Promise<Address[]>;
  create(input: AddressInput): Promise<Address>;
  update(id: string, input: Partial<AddressInput>): Promise<Address>;
  remove(id: string): Promise<void>;
  setDefault(id: string): Promise<Address>;
}
