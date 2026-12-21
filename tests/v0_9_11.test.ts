/**
 * Canonical 0.9.11 request fields: UpdateCall.TimeLimit, CreateParticipant.Byoc and
 * required Message Feedback Outcome. The spec-driven contract tests prove every declared
 * parameter is sendable; these pin the exact wire shape.
 */

import { describe, expect, it } from 'vitest';

import { Client } from '../src/index.js';
import { ACCOUNT_SID, API_KEY, BASE, json, scriptedFetch } from './helpers.js';

const ROOT = `${BASE}/2010-04-01/Accounts/${ACCOUNT_SID}`;
const CA = 'CA' + '2'.repeat(32);
const CF = 'CF' + '3'.repeat(32);
const SM = 'SM' + '4'.repeat(32);

function client(responses: Response[]): { c: Client; calls: ReturnType<typeof scriptedFetch>['calls'] } {
  const { fetch, calls } = scriptedFetch(responses);
  return { c: new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 }), calls };
}

describe('OpenAPI 0.9.11 request fields', () => {
  it('sends TimeLimit on calls.update and omits it when unset', async () => {
    const { c, calls } = client([json({}), json({})]);
    await c.calls.update(CA, { TimeLimit: 90 });
    await c.calls.update(CA, { Status: 'completed' });
    expect(calls[0]?.url).toBe(`${ROOT}/Calls/${CA}.json`);
    expect(calls[0]?.body).toBe('TimeLimit=90');
    expect(calls[1]?.body).toBe('Status=completed');
  });

  it('sends Byoc on participant create', async () => {
    const { c, calls } = client([json({})]);
    await c.conferences.createParticipant(CF, {
      From: '+14155550101',
      To: '+14155550100',
      Byoc: 'BY0123456789abcdef0123456789abcdef',
    });
    expect(calls[0]?.url).toBe(`${ROOT}/Conferences/${CF}/Participants.json`);
    expect(calls[0]?.body).toBe(
      'From=%2B14155550101&To=%2B14155550100&Byoc=BY0123456789abcdef0123456789abcdef',
    );
  });

  it('sends the required Message Feedback Outcome', async () => {
    const { c, calls } = client([json({})]);
    await c.messages.createFeedback(SM, { Outcome: 'unconfirmed' });
    expect(calls[0]?.url).toBe(`${ROOT}/Messages/${SM}/Feedback.json`);
    expect(calls[0]?.body).toBe('Outcome=unconfirmed');
  });
});
