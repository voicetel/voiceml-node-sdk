/**
 * Canonical 0.9.22 SIP Domain MessageWaiting resource.
 */

import { describe, expect, it } from 'vitest';

import { Client, NotFoundError, type SipMessageWaiting } from '../src/index.js';
import { ACCOUNT_SID, API_KEY, BASIC, BASE, scriptedFetch, json } from './helpers.js';

const DOMAIN_SID = 'SD' + '1'.repeat(32);
const BASE_PATH = `/2010-04-01/Accounts/${ACCOUNT_SID}/SIP/Domains/${DOMAIN_SID}/MessageWaiting`;
const USERNAME = 'alice.1';

function payload(overrides: Partial<SipMessageWaiting> = {}): SipMessageWaiting {
  return {
    account_sid: ACCOUNT_SID,
    domain_sid: DOMAIN_SID,
    username: USERNAME,
    new_messages: 3,
    old_messages: 1,
    messages_waiting: true,
    date_updated: 'Sat, 26 Dec 2026 12:00:00 +0000',
    uri: `${BASE_PATH}/${USERNAME}.json`,
    ...overrides,
  };
}

function client(responses: Response[]) {
  const { fetch, calls } = scriptedFetch(responses);
  return {
    c: new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 }),
    calls,
  };
}

describe('OpenAPI 0.9.22 SIP Domain MessageWaiting', () => {
  it('fetch GETs the exact user route and decodes counts', async () => {
    const { c, calls } = client([json(payload())]);
    const out = await c.sip.domains.fetchMessageWaiting(DOMAIN_SID, USERNAME);
    expect(out).toEqual(payload());
    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(`${BASE}${BASE_PATH}/${USERNAME}.json`);
    expect(calls[0]?.init.method).toBe('GET');
    expect(calls[0]?.headers.Authorization).toBe(BASIC);
  });

  it('update POSTs form counts (201 first report) and omits unset fields', async () => {
    const { c, calls } = client([
      json(payload(), 201),
      json(payload({ new_messages: 4 })),
    ]);
    const first = await c.sip.domains.updateMessageWaiting(DOMAIN_SID, USERNAME, {
      NewMessages: 4,
      OldMessages: 2,
    });
    const second = await c.sip.domains.updateMessageWaiting(DOMAIN_SID, USERNAME, {
      OldMessages: 0,
    });
    expect(first.new_messages).toBe(3);
    expect(second.new_messages).toBe(4);
    expect(calls.map((x) => x.init.method)).toEqual(['POST', 'POST']);
    expect(calls.map((x) => x.url)).toEqual([
      `${BASE}${BASE_PATH}/${USERNAME}.json`,
      `${BASE}${BASE_PATH}/${USERNAME}.json`,
    ]);
    expect(calls[0]?.body).toBe('NewMessages=4&OldMessages=2');
    expect(calls[1]?.body).toBe('OldMessages=0');
    expect(calls[0]?.init.body).toBeInstanceOf(URLSearchParams);
  });

  it('delete sends DELETE and resolves 204', async () => {
    const { c, calls } = client([new Response(null, { status: 204 })]);
    await expect(c.sip.domains.deleteMessageWaiting(DOMAIN_SID, USERNAME)).resolves.toBeUndefined();
    expect(calls[0]?.init.method).toBe('DELETE');
    expect(calls[0]?.url).toBe(`${BASE}${BASE_PATH}/${USERNAME}.json`);
  });

  it('encodes the username path segment including a plus', async () => {
    const { c, calls } = client([json(payload({ username: 'alice+1' }))]);
    const out = await c.sip.domains.fetchMessageWaiting(DOMAIN_SID, 'alice+1');
    expect(out.username).toBe('alice+1');
    expect(calls[0]?.url).toBe(`${BASE}${BASE_PATH}/alice%2B1.json`);
  });

  it('surfaces canonical 404 as NotFoundError', async () => {
    const { c } = client([
      json({ code: 20404, message: 'The requested resource was not found', status: 404 }, 404),
    ]);
    await expect(c.sip.domains.fetchMessageWaiting(DOMAIN_SID, USERNAME)).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
