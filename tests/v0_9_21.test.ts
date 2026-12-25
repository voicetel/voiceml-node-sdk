/**
 * Canonical 0.9.21 Voice v2 Recording Configurations CRUD on the default host.
 */

import { describe, expect, it } from 'vitest';

import { Client, NotFoundError, type VoiceV2RecordingConfigurationRequest } from '../src/index.js';
import { ACCOUNT_SID, API_KEY, BASIC, BASE, scriptedFetch } from './helpers.js';

const ID = 'voice_recordingconfiguration_01manqhpqnfa38k84en03gqd4b';
const ROOT = '/v2/Configurations/Recording';

function payload() {
  return {
    account_sid: ACCOUNT_SID,
    configuration: {
      callRecordingStatusCallback: { url: 'https://example.com/cb', method: 'POST', events: ['completed'] },
      compositionPolicy: { channels: 'mono', track: null, trim: 'do-not-trim' },
      conferenceRecordingStatusCallback: null,
      configurationType: 'Recording',
      features: null,
      mediaTransformations: null,
    },
    date_created: '2026-12-25T04:32:00Z',
    date_updated: '2026-12-25T04:32:00Z',
    description: null,
    id: ID,
    unique_name: 'my_cfg',
  };
}

function reqBody(): VoiceV2RecordingConfigurationRequest {
  return {
    configuration: {
      configurationType: 'Recording',
      compositionPolicy: { channels: 'mono', trim: 'do-not-trim' },
    },
    unique_name: 'my_cfg',
  };
}

function client(responses: Response[]) {
  const { fetch, calls } = scriptedFetch(responses);
  return { c: new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 }), calls };
}

describe('OpenAPI 0.9.21 Voice v2 Recording Configurations', () => {
  it('create POSTs JSON to /v2/Configurations/Recording without account prefix or .json', async () => {
    const { c, calls } = client([new Response(JSON.stringify(payload()), { status: 201, headers: { 'content-type': 'application/json' } })]);
    const out = await c.voiceV2RecordingConfigurations.create(reqBody());
    expect(out.id).toBe(ID);
    expect(out.configuration.compositionPolicy?.channels).toBe('mono');
    expect(calls).toHaveLength(1);
    const call = calls[0];
    expect(call?.url).toBe(`${BASE}${ROOT}`);
    expect(call?.init.method).toBe('POST');
    expect(call?.headers.Authorization).toBe(BASIC);
    expect(call?.headers['Content-Type'] ?? call?.headers['content-type']).toContain('application/json');
    const body = JSON.parse(String(call?.init.body)) as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(['configuration', 'unique_name']);
  });

  it('fetch by id and unique_name GETs the exact item route', async () => {
    const res = () => new Response(JSON.stringify(payload()), { status: 200, headers: { 'content-type': 'application/json' } });
    const { c, calls } = client([res(), res()]);
    await c.voiceV2RecordingConfigurations.fetch(ID);
    await c.voiceV2RecordingConfigurations.fetch('my_cfg');
    expect(calls.map((x) => x.url)).toEqual([`${BASE}${ROOT}/${ID}`, `${BASE}${ROOT}/my_cfg`]);
    expect(calls.every((x) => x.init.method === 'GET')).toBe(true);
  });

  it('list serializes pageSize and pageToken query params and decodes {content, meta}', async () => {
    const page = {
      content: [payload()],
      meta: { direct_token: true, list_key: 'content', next_token: 'tok2', page_size: 1, previous_token: '' },
    };
    const res = () => new Response(JSON.stringify(page), { status: 200, headers: { 'content-type': 'application/json' } });
    const { c, calls } = client([res(), res()]);
    const p1 = await c.voiceV2RecordingConfigurations.list({ pageSize: 1, pageToken: 'tok2' });
    const p0 = await c.voiceV2RecordingConfigurations.list();
    expect(p1.content[0]?.id).toBe(ID);
    expect(p1.meta.next_token).toBe("tok2");
    expect(p0.meta.next_token).toBe("tok2");
    expect(calls[0]?.url).toBe(`${BASE}${ROOT}?pageSize=1&pageToken=tok2`);
    expect(calls[1]?.url).toBe(`${BASE}${ROOT}`);
  });

  it('update PUTs full body and delete DELETEs by id resolving 204', async () => {
    const { c, calls } = client([
      new Response(JSON.stringify(payload()), { status: 200, headers: { 'content-type': 'application/json' } }),
      new Response(null, { status: 204 }),
    ]);
    const u = await c.voiceV2RecordingConfigurations.update(ID, reqBody());
    expect(u.unique_name).toBe('my_cfg');
    const d = await c.voiceV2RecordingConfigurations.delete(ID);
    expect(d).toBeUndefined();
    expect(calls[0]?.init.method).toBe('PUT');
    expect(calls[0]?.url).toBe(`${BASE}${ROOT}/${ID}`);
    expect(calls[1]?.init.method).toBe('DELETE');
    expect(calls[1]?.url).toBe(`${BASE}${ROOT}/${ID}`);
  });

  it('surfaces canonical 404 46004 errors as NotFoundError', async () => {
    const { c } = client([
      new Response(
        JSON.stringify({ code: 46004, message: 'Recording: Configuration not found in account', status: 404 }),
        { status: 404, headers: { 'content-type': 'application/json' } },
      ),
    ]);
    await expect(c.voiceV2RecordingConfigurations.fetch('missing')).rejects.toBeInstanceOf(NotFoundError);
  });
});
