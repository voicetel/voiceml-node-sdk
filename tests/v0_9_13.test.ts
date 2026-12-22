/**
 * Canonical 0.9.13 SIP Credential provisioning codes. This VoiceML extension mints
 * a single-use activation code from a required Domain form field.
 */

import { describe, expect, it } from 'vitest';

import { Client } from '../src/index.js';
import { ACCOUNT_SID, API_KEY, BASIC, BASE, json, scriptedFetch } from './helpers.js';

const CL = 'CL' + '2'.repeat(32);
const CR = 'CR' + '3'.repeat(32);
const PATH = `/2010-04-01/Accounts/${ACCOUNT_SID}/SIP/CredentialLists/${CL}/Credentials/${CR}/ProvisionCodes.json`;

const PROVISION_CODE = {
  sid: 'PG' + '7'.repeat(32),
  code: 'AB23-CDEF',
  expires_at: '2027-01-21T10:00:00Z',
};

function client(responses: Response[]): {
  c: Client;
  calls: ReturnType<typeof scriptedFetch>['calls'];
} {
  const { fetch, calls } = scriptedFetch(responses);
  return { c: new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 }), calls };
}

describe('OpenAPI 0.9.13 SIP Credential provisioning codes', () => {
  it('posts the exact route and Domain form, then decodes the 201 response', async () => {
    const { c, calls } = client([json(PROVISION_CODE, 201)]);

    const result = await c.sip.credentialLists.credentials(CL).provisionCode(
      CR,
      { Domain: 'acme' },
      { idempotencyKey: 'mint-1' },
    );

    expect(result).toEqual(PROVISION_CODE);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(`${BASE}${PATH}`);
    expect(calls[0]?.init.method).toBe('POST');
    expect(calls[0]?.init.body).toBeInstanceOf(URLSearchParams);
    expect(calls[0]?.body).toBe('Domain=acme');
    expect(calls[0]?.headers.Authorization).toBe(BASIC);
    expect(calls[0]?.headers['Idempotency-Key']).toBe('mint-1');
  });

  it('accepts a full provisioning domain and omits an unrequested idempotency header', async () => {
    const { c, calls } = client([json(PROVISION_CODE, 201)]);

    await c.sip.credentialLists.credentials(CL).provisionCode(CR, {
      Domain: 'acme.vml.voice.tel',
    });

    expect(calls[0]?.url).toBe(`${BASE}${PATH}`);
    expect(calls[0]?.body).toBe('Domain=acme.vml.voice.tel');
    expect(calls[0]?.headers).not.toHaveProperty('Idempotency-Key');
  });
});
