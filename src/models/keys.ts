import type { PageEnvelope } from './common.js';

/** An API signing key, without its secret. */
export interface Key {
  sid: string | null;
  friendly_name: string | null;
  date_created: string | null;
  date_updated: string | null;
}

/** A newly created signing key. The secret is returned only by this response. */
export interface NewKey extends Key {
  secret: string | null;
}

export interface KeyList extends PageEnvelope {
  keys: Key[];
}

export interface CreateKeyRequest {
  FriendlyName?: string;
}

export interface UpdateKeyRequest {
  FriendlyName?: string;
}

export interface ListKeysParams {
  Page?: number;
  PageSize?: number;
  PageToken?: string;
}
