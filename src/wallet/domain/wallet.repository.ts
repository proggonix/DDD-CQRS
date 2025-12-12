import { Wallet } from './wallet.aggregate';

export interface WalletRepositoryInterface {
  findById(walletId: string): Promise<Wallet | null>;
  save(options: { wallet: Wallet; idempotencyKey?: string; reason: string }): Promise<void>;
}
