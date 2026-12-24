/**
 * Canonical 0.9.20 SIP Credential provisioning-code revocation. This VoiceML
 * extension deletes one activation grant without a request body.
 */

import { describe, expect, it } from 'vitest';

import { Client, NotFoundError } from '../src/index.js';
import { ACCOUNT_SID, API_KEY, BASIC, BASE, json, scriptedFetch } from './helpers.js';

const CL = 'CL' + '2'.repeat(32);
const CR = 'CR' + '3'.repeat(32);
const PC = 'PG' + '7'.repeat(32);
const PATH = `/2010-04-01/Accounts/${ACCOUNT_SID}/SIP/CredentialLists/${CL}/Credentials/${CR}/ProvisionCodes/${PC}.json`;

function client(responses: Response[]): {
  c: Client;
  calls: ReturnType<typeof scriptedFetch>['calls'];
} {
  const { fetch, calls } = scriptedFetch(responses);
  return { c: new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 }), calls };
}

describe('OpenAPI 0.9.20 SIP Credential provisioning-code revocation', () => {
  it('deletes the exact grant route with no body and resolves the 204 response', async () => {
    const { c, calls } = client([new Response(null, { status: 204 })]);

    const result = await c.sip.credentialLists.credentials(CL).deleteProvisionCode(CR, PC);

    expect(result).toBeUndefined();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(`${BASE}${PATH}`);
    expect(calls[0]?.init.method).toBe('DELETE');
    expect(calls[0]?.init.body).toBeUndefined();
    expect(calls[0]?.body).toBeNull();
    expect(calls[0]?.headers.Authorization).toBe(BASIC);
    expect(calls[0]?.headers).not.toHaveProperty('Content-Type');
    expect(calls[0]?.headers).not.toHaveProperty('Idempotency-Key');
  });

  it('surfaces the canonical not-found error for an unknown or revoked grant', async () => {
    const error = {
      code: 20404,
      message: 'The requested provisioning code was not found',
      more_info: 'https://www.twilio.com/docs/errors/20404',
      status: 404,
    };
    const { c, calls } = client([json(error, 404)]);

    const request = c.sip.credentialLists.credentials(CL).deleteProvisionCode(CR, PC);

    await expect(request).rejects.toMatchObject({
      name: 'NotFoundError',
      statusCode: 404,
      code: 20404,
      message: error.message,
      moreInfo: error.more_info,
      body: error,
    } satisfies Partial<NotFoundError>);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.init.method).toBe('DELETE');
    expect(calls[0]?.init.body).toBeUndefined();
  });
});
