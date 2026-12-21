/**
 * Canonical 0.9.12 Archived Calls deletion and Calls Day export operations. These tests
 * pin the suffix-less Voice v1 routes and the redirecting export-download behavior.
 */

import { describe, expect, it } from 'vitest';

import { Client } from '../src/index.js';
import { ACCOUNT_SID, API_KEY, BASIC, BASE, json, scriptedFetch } from './helpers.js';

const CA = 'CA' + '2'.repeat(32);

function client(responses: Response[]): { c: Client; calls: ReturnType<typeof scriptedFetch>['calls'] } {
  const { fetch, calls } = scriptedFetch(responses);
  return { c: new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 }), calls };
}

describe('OpenAPI 0.9.12 Archived Calls', () => {
  it('deletes an archived call with the exact suffix-less route and no body', async () => {
    const { c, calls } = client([new Response(null, { status: 204 })]);

    await c.voiceV1.archivedCalls.delete('2026-12-20', CA);

    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(`${BASE}/v1/Archives/2026-12-20/Calls/${CA}`);
    expect(calls[0]?.init.method).toBe('DELETE');
    expect(calls[0]?.body).toBeNull();
    expect(calls[0]?.headers.Authorization).toBe(BASIC);
  });

  it('converts a Date to its UTC calendar day', async () => {
    const { c, calls } = client([new Response(null, { status: 204 })]);

    await c.voiceV1.archivedCalls.delete(new Date('2026-12-21T23:30:00-05:00'), CA);

    expect(calls[0]?.url).toBe(`${BASE}/v1/Archives/2026-12-22/Calls/${CA}`);
  });
});

describe('OpenAPI 0.9.12 Calls Day exports', () => {
  it('lists exported Calls days', async () => {
    const payload = {
      days: [{ day: '2026-12-20', size: 42, resource_type: 'Calls' }],
      meta: {},
    };
    const { c, calls } = client([json(payload)]);

    await expect(c.voiceV1.exportDays.list()).resolves.toEqual(payload);

    expect(calls[0]?.url).toBe(`${BASE}/v1/Exports/Calls/Days`);
    expect(calls[0]?.init.method).toBe('GET');
  });

  it('fetches a Calls Day file through its presigned redirect', async () => {
    const { c, calls } = client([
      new Response(null, {
        status: 302,
        headers: { location: 'https://storage.example/calls.json.gz' },
      }),
      new Response(new Uint8Array([1, 2, 3]), {
        status: 200,
        headers: { 'content-type': 'application/gzip' },
      }),
    ]);

    const result = await c.voiceV1.exportDays.fetch('2026-12-20');

    expect(calls[0]?.url).toBe(`${BASE}/v1/Exports/Calls/Days/2026-12-20`);
    expect(calls[1]?.url).toBe('https://storage.example/calls.json.gz');
    expect(result.date).toBe('2026-12-20');
    expect([...result.body]).toEqual([1, 2, 3]);
    expect(result.contentType).toBe('application/gzip');
    expect(result.redirected).toBe(true);
  });
});
