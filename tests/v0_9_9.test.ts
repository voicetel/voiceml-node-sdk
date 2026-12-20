/**
 * Canonical 0.9.9 surface: the `Trim` request field on the REST call recording create, added
 * since the 0.9.8 fixture. The spec-driven contract tests prove every declared parameter is
 * sendable; these pin the exact wire shape.
 */

import { describe, expect, it } from 'vitest';

import { Client, type StartRecordingRequest } from '../src/index.js';
import { ACCOUNT_SID, API_KEY, BASE, json, scriptedFetch } from './helpers.js';

const ROOT = `${BASE}/2010-04-01/Accounts/${ACCOUNT_SID}`;
const CA = 'CA' + '2'.repeat(32);

function client(responses: Response[]): { c: Client; calls: ReturnType<typeof scriptedFetch>['calls'] } {
  const { fetch, calls } = scriptedFetch(responses);
  return { c: new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 }), calls };
}

function form(body: string | null): Array<[string, string]> {
  return [...new URLSearchParams(body ?? '').entries()];
}

describe('call recording Trim', () => {
  it('sends Trim on startRecording and omits it when unset', async () => {
    const { c, calls } = client([json({}), json({})]);
    const body: StartRecordingRequest = { RecordingChannels: 'dual', Trim: 'trim-silence' };
    await c.calls.startRecording(CA, body);
    await c.calls.startRecording(CA);
    expect(calls[0]?.url).toBe(`${ROOT}/Calls/${CA}/Recordings.json`);
    expect(form(calls[0]?.body ?? null)).toEqual([
      ['RecordingChannels', 'dual'],
      ['Trim', 'trim-silence'],
    ]);
    expect(calls[1]?.body).toBe('');
  });

  it('sends the REST default do-not-trim verbatim when requested', async () => {
    const { c, calls } = client([json({})]);
    await c.calls.startRecording(CA, { Trim: 'do-not-trim' });
    expect(calls[0]?.body).toBe('Trim=do-not-trim');
  });

  it('accepts any spelling for Trim (open string, matching live Twilio)', async () => {
    const { c, calls } = client([json({})]);
    await c.calls.startRecording(CA, { Trim: 'weird-spelling' });
    expect(calls[0]?.body).toBe('Trim=weird-spelling');
  });
});
