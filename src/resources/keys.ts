import type {
  CreateKeyRequest,
  Key,
  KeyList,
  ListKeysParams,
  NewKey,
  UpdateKeyRequest,
} from '../models/index.js';
import { BaseResource } from './base.js';
import type { IdempotencyOptions } from '../transport.js';

/** API signing keys under `/2010-04-01/Accounts/{AccountSid}/Keys`. */
export class KeysResource extends BaseResource {
  async list(params: ListKeysParams = {}): Promise<KeyList> {
    return this.t.request<KeyList>({
      method: 'GET',
      path: this.path('Keys'),
      params,
    });
  }

  async create(body: CreateKeyRequest = {}, options: IdempotencyOptions = {}): Promise<NewKey> {
    return this.t.request<NewKey>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Keys'),
      form: body,
    });
  }

  async fetch(sid: string): Promise<Key> {
    return this.t.request<Key>({
      method: 'GET',
      path: this.path('Keys', sid),
    });
  }

  async update(
    sid: string,
    body: UpdateKeyRequest = {},
    options: IdempotencyOptions = {},
  ): Promise<Key> {
    return this.t.request<Key>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Keys', sid),
      form: body,
    });
  }

  async delete(sid: string): Promise<void> {
    await this.t.request<void>({
      method: 'DELETE',
      path: this.path('Keys', sid),
    });
  }
}
