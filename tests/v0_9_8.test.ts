/**
 * Canonical 0.9.8 surface: the request fields, list cursors, the `Idempotency-Key` header and
 * the nullable response fields added since the 0.9.7 fixture (3b15c952). The spec-driven
 * contract tests prove every declared parameter is sendable; these pin the exact wire shape.
 */

import { describe, expect, it } from 'vitest';

import {
  Client,
  ConfigurationError,
  Transport,
  type Application,
  type NotificationFetch,
  type PricingPhoneNumberCountry,
  type SipRegistration,
  type UpdateConferenceRequest,
} from '../src/index.js';
import { ACCOUNT_SID, API_KEY, BASE, callPayload, json, scriptedFetch } from './helpers.js';

const ROOT = `${BASE}/2010-04-01/Accounts/${ACCOUNT_SID}`;
const CF = 'CF' + '1'.repeat(32);
const CA = 'CA' + '2'.repeat(32);
const RE = 'RE' + '3'.repeat(32);

function client(responses: Response[]): { c: Client; calls: ReturnType<typeof scriptedFetch>['calls'] } {
  const { fetch, calls } = scriptedFetch(responses);
  return { c: new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 }), calls };
}

function form(body: string | null): Array<[string, string]> {
  return [...new URLSearchParams(body ?? '').entries()];
}

describe('Idempotency-Key header', () => {
  it('is sent when idempotencyKey is passed and omitted otherwise', async () => {
    const { c, calls } = client([json(callPayload()), json(callPayload())]);
    const body = { To: '+14155550100', From: '+14155550101', Url: 'https://example.com/twiml' };
    await c.calls.create(body, { idempotencyKey: 'order-42' });
    await c.calls.create(body);
    expect(calls[0]?.headers['Idempotency-Key']).toBe('order-42');
    expect(calls[1]?.headers).not.toHaveProperty('Idempotency-Key');
    // The header never leaks into the form body.
    expect(form(calls[0]?.body ?? null).map(([k]) => k)).toEqual(['To', 'From', 'Url']);
  });

  it('works on an operation without a body (accounts.rotateKey)', async () => {
    const { c, calls } = client([json({ sid: ACCOUNT_SID, api_key: 'k' })]);
    await c.accounts.rotateKey({ idempotencyKey: 'rotate-1' });
    expect(calls[0]?.url).toBe(`${ROOT}/RotateKey.json`);
    expect(calls[0]?.init.method).toBe('POST');
    expect(calls[0]?.headers['Idempotency-Key']).toBe('rotate-1');
  });

  it('is threaded through the transcription aliases', async () => {
    const { c, calls } = client([json({}), json({})]);
    await c.calls.createTranscription(CA, {}, { idempotencyKey: 't-create' });
    await c.calls.updateTranscription(CA, 'GT' + '4'.repeat(32), { Status: 'stopped' }, {
      idempotencyKey: 't-update',
    });
    expect(calls.map((r) => r.headers['Idempotency-Key'])).toEqual(['t-create', 't-update']);
  });

  it('keeps the Payments IdempotencyKey form field separate from the header', async () => {
    const { c, calls } = client([json({})]);
    await c.calls.startPayment(
      CA,
      { IdempotencyKey: 'form-key', StatusCallback: 'https://example.com/pay' },
      { idempotencyKey: 'header-key' },
    );
    expect(calls[0]?.headers['Idempotency-Key']).toBe('header-key');
    expect(new URLSearchParams(calls[0]?.body ?? '').get('IdempotencyKey')).toBe('form-key');
  });

  it('refuses an empty key without sending a request', async () => {
    const { c, calls } = client([]);
    await expect(c.queues.create({ FriendlyName: 'q' }, { idempotencyKey: '' })).rejects.toThrow(
      ConfigurationError,
    );
    expect(calls).toHaveLength(0);
  });

  it('is refused on a non-POST transport request', async () => {
    const { fetch, calls } = scriptedFetch([]);
    const t = new Transport({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 });
    await expect(
      t.request({ method: 'GET', path: '/v1/Alerts', idempotencyKey: 'k' }),
    ).rejects.toThrow('Idempotency-Key is only sent on POST requests');
    expect(calls).toHaveLength(0);
  });
});

describe('conference and participant updates', () => {
  it('update() can announce without ending the conference', async () => {
    const { c, calls } = client([json({}), json({})]);
    const body: UpdateConferenceRequest = { AnnounceUrl: 'https://example.com/a.xml', AnnounceMethod: 'GET' };
    await c.conferences.update(CF, body);
    await c.conferences.update(CF);
    expect(calls[0]?.url).toBe(`${ROOT}/Conferences/${CF}.json`);
    expect(form(calls[0]?.body ?? null)).toEqual([
      ['AnnounceUrl', 'https://example.com/a.xml'],
      ['AnnounceMethod', 'GET'],
    ]);
    expect(calls[1]?.body).toBe('');
  });

  it('end() still sends Status=completed by default', async () => {
    const { c, calls } = client([json({})]);
    await c.conferences.end(CF);
    expect(calls[0]?.body).toBe('Status=completed');
  });

  it('createParticipant sends the new recording, wait and detection fields', async () => {
    const { c, calls } = client([json({})]);
    await c.conferences.createParticipant(CF, {
      From: '+14155550101',
      To: '+14155550100',
      Beep: 'onEnter',
      WaitUrl: '',
      MaxParticipants: 10,
      Record: true,
      RecordingChannels: 'dual',
      ConferenceRecord: 'record-from-start',
      ConferenceRecordingStatusCallbackEvent: ['in-progress', 'completed'],
      MachineDetection: 'DetectMessageEnd',
      MachineDetectionTimeout: 20,
      AmdStatusCallback: 'https://example.com/amd',
      AmdStatusCallbackMethod: 'GET',
    });
    expect(form(calls[0]?.body ?? null)).toEqual([
      ['From', '+14155550101'],
      ['To', '+14155550100'],
      ['Beep', 'onEnter'],
      ['WaitUrl', ''],
      ['MaxParticipants', '10'],
      ['Record', 'true'],
      ['RecordingChannels', 'dual'],
      ['ConferenceRecord', 'record-from-start'],
      ['ConferenceRecordingStatusCallbackEvent', 'in-progress'],
      ['ConferenceRecordingStatusCallbackEvent', 'completed'],
      ['MachineDetection', 'DetectMessageEnd'],
      ['MachineDetectionTimeout', '20'],
      ['AmdStatusCallback', 'https://example.com/amd'],
      ['AmdStatusCallbackMethod', 'GET'],
    ]);
  });

  it('updateParticipant sends hold, announce and exit fields', async () => {
    const { c, calls } = client([json({})]);
    await c.conferences.updateParticipant(CF, CA, {
      Hold: true,
      HoldUrl: 'https://example.com/hold.mp3',
      HoldMethod: 'POST',
      AnnounceUrl: 'https://example.com/a.xml',
      BeepOnExit: false,
      EndConferenceOnExit: true,
    });
    expect(calls[0]?.url).toBe(`${ROOT}/Conferences/${CF}/Participants/${CA}.json`);
    expect(form(calls[0]?.body ?? null)).toEqual([
      ['Hold', 'true'],
      ['HoldUrl', 'https://example.com/hold.mp3'],
      ['HoldMethod', 'POST'],
      ['AnnounceUrl', 'https://example.com/a.xml'],
      ['BeepOnExit', 'false'],
      ['EndConferenceOnExit', 'true'],
    ]);
  });
});

describe('new request fields', () => {
  it('typed IncomingPhoneNumber creates take the full number configuration', async () => {
    const { c, calls } = client([json({}), json({})]);
    const body = {
      PhoneNumber: '+14155550100',
      SmsUrl: 'https://example.com/sms',
      VoiceApplicationSid: 'AP' + '5'.repeat(32),
      VoiceCallerIdLookup: true,
      StatusCallback: 'https://example.com/status',
    };
    await c.incomingPhoneNumbers.createLocal(body);
    await c.incomingPhoneNumbers.update('PN' + '6'.repeat(32), { VoiceCallerIdLookup: false });
    expect(calls[0]?.url).toBe(`${ROOT}/IncomingPhoneNumbers/Local.json`);
    expect(form(calls[0]?.body ?? null)).toEqual([
      ['PhoneNumber', '+14155550100'],
      ['SmsUrl', 'https://example.com/sms'],
      ['VoiceApplicationSid', 'AP' + '5'.repeat(32)],
      ['VoiceCallerIdLookup', 'true'],
      ['StatusCallback', 'https://example.com/status'],
    ]);
    expect(calls[1]?.body).toBe('VoiceCallerIdLookup=false');
  });

  it('accounts.update sends RetentionBackupEnabled', async () => {
    const { c, calls } = client([json({})]);
    await c.accounts.update({ RetentionBackupEnabled: true });
    expect(calls[0]?.url).toBe(`${BASE}/2010-04-01/Accounts/${ACCOUNT_SID}.json`);
    expect(calls[0]?.body).toBe('RetentionBackupEnabled=true');
  });

  it('recordings.getAudio sends RequestedChannels only when set', async () => {
    const wav = (): Response => new Response(new Uint8Array([1, 2]), { headers: { 'content-type': 'audio/x-wav' } });
    const { c, calls } = client([wav(), wav()]);
    await c.recordings.getAudio(RE, { RequestedChannels: 2 });
    await c.recordings.getAudio(RE);
    expect(calls[0]?.url).toBe(`${ROOT}/Recordings/${RE}.wav?RequestedChannels=2`);
    expect(calls[1]?.url).toBe(`${ROOT}/Recordings/${RE}.wav`);
  });

  it('messaging services take AdvancedOptOut on create and update', async () => {
    const { c, calls } = client([json({}), json({})]);
    await c.messagingV1.services.create({ FriendlyName: 'svc', AdvancedOptOut: true });
    await c.messagingV1.services.update('MG' + '7'.repeat(32), { AdvancedOptOut: false });
    expect(calls[0]?.body).toBe('FriendlyName=svc&AdvancedOptOut=true');
    expect(calls[1]?.body).toBe('AdvancedOptOut=false');
  });

  it('v1/v2 lists send Page and PageToken', async () => {
    const page = { meta: { page: 1, page_size: 5, next_page_url: null } };
    const { c, calls } = client([json({ alerts: [], ...page }), json({ countries: [], ...page }), json({ conversations: [], ...page })]);
    await c.monitorAlerts.list({ PageSize: 5, Page: 1, PageToken: 'PT1' });
    await c.pricing.v2.voice.countries.list({ Page: 1, PageToken: 'PT2' });
    await c.conversationsV1.conversations.list({ Page: 1, PageToken: 'PT3' });
    expect(calls[0]?.url).toBe(`${BASE}/v1/Alerts?PageSize=5&Page=1&PageToken=PT1`);
    expect(calls[1]?.url).toBe(`${BASE}/v2/Voice/Countries?Page=1&PageToken=PT2`);
    expect(calls[2]?.url).toBe('https://conversations.voicetel.com/v1/Conversations?Page=1&PageToken=PT3');
  });
});

describe('nullable response fields', () => {
  it('a pricing phone-number country with no data decodes as all-null', async () => {
    const { c } = client([
      json({ country: null, iso_country: null, phone_number_prices: null, price_unit: null, url: null }),
    ]);
    const country: PricingPhoneNumberCountry = await c.pricing.v1.phoneNumbers.countries.fetch('ZZ');
    expect(country).toEqual({ country: null, iso_country: null, phone_number_prices: null, price_unit: null, url: null });
  });

  it('Application carries public_application_connect_enabled (nullable)', () => {
    const app: Pick<Application, 'public_application_connect_enabled'> = { public_application_connect_enabled: null };
    expect(app.public_application_connect_enabled).toBeNull();
  });

  it('notification fetches return the stored request and response detail', async () => {
    const detail = { request_variables: null, response_body: '<Response/>', response_headers: null };
    const { c, calls } = client([json(detail), json(detail)]);
    const a: NotificationFetch = await c.notifications.get('NO' + '8'.repeat(32));
    const b: NotificationFetch = await c.calls.getNotification(CA, 'NO' + '8'.repeat(32));
    expect([a.response_body, b.response_body]).toEqual(['<Response/>', '<Response/>']);
    expect(calls[1]?.url).toBe(`${ROOT}/Calls/${CA}/Notifications/${'NO' + '8'.repeat(32)}.json`);
  });

  it('SipRegistration.active_call is typed with nullable fields', () => {
    const reg: Pick<SipRegistration, 'active_call'> = {
      active_call: { call_sid: CA, direction: null, remote: null, since: null },
    };
    expect(reg.active_call?.call_sid).toBe(CA);
  });
});
