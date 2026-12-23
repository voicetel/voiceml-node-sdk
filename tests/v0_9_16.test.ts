/** Focused coverage for the OpenAPI 0.9.14–0.9.16 Conversations changes. */

import { describe, expect, it } from 'vitest';

import {
  Client,
  type ConversationsV1ConversationMessageReceipt,
  type ConversationsV1ServiceConversationMessageReceipt,
} from '../src/index.js';
import { ACCOUNT_SID, API_KEY, json, scriptedFetch } from './helpers.js';
import { loadSpec } from './contract/spec.js';

const BASE = 'https://conversations.voicetel.com';
const CH_SID = 'CH' + '0'.repeat(32);
const IM_SID = 'IM' + '1'.repeat(32);
const IS_SID = 'IS' + '2'.repeat(32);
const US_SID = 'US' + '3'.repeat(32);
const WH_SID = 'WH' + '4'.repeat(32);

const CHANNEL_METADATA = {
  conversation_sid: CH_SID,
  message_sid: IM_SID,
  type: null,
  data: null,
  url: `${BASE}/v1/Conversations/${CH_SID}/Messages/${IM_SID}/ChannelMetadata`,
  future_field: { preserved: true },
};

const USER_CONVERSATION = {
  account_sid: ACCOUNT_SID,
  chat_service_sid: IS_SID,
  conversation_sid: CH_SID,
  user_sid: US_SID,
  conversation_state: 'active',
  notification_level: 'default',
  date_created: '2026-12-22T00:00:00Z',
  date_updated: '2026-12-22T00:00:00Z',
  url: `${BASE}/v1/Services/${IS_SID}/Users/${US_SID}/Conversations/${CH_SID}`,
};

describe('OpenAPI 0.9.17', () => {
  it('fetches account- and service-scoped message channel metadata', async () => {
    const { fetch, calls } = scriptedFetch([json(CHANNEL_METADATA), json(CHANNEL_METADATA)]);
    const c = new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 });

    const account = await c.conversationsV1.conversations
      .messages(CH_SID)
      .channelMetadata(IM_SID)
      .fetch();
    const service = await c.conversationsV1
      .services(IS_SID)
      .conversations.messages(CH_SID)
      .channelMetadata(IM_SID)
      .fetch();

    expect(account.type).toBeNull();
    expect(account.data).toBeNull();
    expect(account).toHaveProperty('future_field', { preserved: true });
    expect(service.message_sid).toBe(IM_SID);
    expect(calls.map((call) => call.url)).toEqual([
      `${BASE}/v1/Conversations/${CH_SID}/Messages/${IM_SID}/ChannelMetadata`,
      `${BASE}/v1/Services/${IS_SID}/Conversations/${CH_SID}/Messages/${IM_SID}/ChannelMetadata`,
    ]);
    expect(calls.every((call) => call.init.method === 'GET')).toBe(true);
  });

  it('fetches, updates and deletes a service-scoped User Conversation', async () => {
    const { fetch, calls } = scriptedFetch([
      json(USER_CONVERSATION),
      json(USER_CONVERSATION),
      new Response(null, { status: 204 }),
    ]);
    const c = new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 });
    const conversations = c.conversationsV1.services(IS_SID).users(US_SID).conversations;

    const fetched = await conversations.fetch(CH_SID);
    const updated = await conversations.update(CH_SID, {
      NotificationLevel: 'muted',
      LastReadMessageIndex: 42,
      LastReadTimestamp: '2026-12-22T01:02:03Z',
    });
    await conversations.delete(CH_SID);

    const url = `${BASE}/v1/Services/${IS_SID}/Users/${US_SID}/Conversations/${CH_SID}`;
    expect(fetched.conversation_sid).toBe(CH_SID);
    expect(updated.user_sid).toBe(US_SID);
    expect(calls.map((call) => call.url)).toEqual([url, url, url]);
    expect(calls.map((call) => call.init.method)).toEqual(['GET', 'POST', 'DELETE']);
    const body = calls[1]?.init.body as URLSearchParams;
    expect(body.get('NotificationLevel')).toBe('muted');
    expect(body.get('LastReadMessageIndex')).toBe('42');
    expect(body.get('LastReadTimestamp')).toBe('2026-12-22T01:02:03Z');
  });

  it('encodes all scoped-webhook configuration fields on account and service routes', async () => {
    const response = { sid: WH_SID, conversation_sid: CH_SID };
    const { fetch, calls } = scriptedFetch([
      json(response, 201),
      json(response),
      json(response, 201),
      json(response),
    ]);
    const c = new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 });
    const surfaces = [
      {
        webhooks: c.conversationsV1.conversations.webhooks(CH_SID),
        root: `${BASE}/v1/Conversations/${CH_SID}/Webhooks`,
      },
      {
        webhooks: c.conversationsV1.services(IS_SID).conversations.webhooks(CH_SID),
        root: `${BASE}/v1/Services/${IS_SID}/Conversations/${CH_SID}/Webhooks`,
      },
    ];

    for (const { webhooks } of surfaces) {
      await webhooks.create({
        Target: 'webhook',
        'Configuration.Url': 'https://example.com/events',
        'Configuration.Method': 'POST',
        'Configuration.FlowSid': 'FW' + '5'.repeat(32),
        'Configuration.Filters': ['onMessageAdded', 'onMessageUpdated'],
        'Configuration.Triggers': ['hello', 'help'],
        'Configuration.ReplayAfter': 30,
      });
      await webhooks.update(WH_SID, {
        'Configuration.Url': 'https://example.com/updated',
        'Configuration.Method': 'GET',
        'Configuration.FlowSid': 'FW' + '6'.repeat(32),
        'Configuration.Filters': ['onMessageRemoved'],
        'Configuration.Triggers': ['goodbye'],
        'Configuration.ReplayAfter': 60,
      });
    }

    expect(calls.map((call) => call.url)).toEqual([
      surfaces[0]?.root,
      `${surfaces[0]?.root}/${WH_SID}`,
      surfaces[1]?.root,
      `${surfaces[1]?.root}/${WH_SID}`,
    ]);
    for (const [index, update] of [
      [0, false],
      [1, true],
      [2, false],
      [3, true],
    ] as const) {
      const body = calls[index]?.init.body as URLSearchParams;
      expect(body.get('Configuration.Url')).toBe(
        update ? 'https://example.com/updated' : 'https://example.com/events',
      );
      expect(body.get('Configuration.Method')).toBe(update ? 'GET' : 'POST');
      expect(body.get('Configuration.FlowSid')).toBe(
        'FW' + (update ? '6' : '5').repeat(32),
      );
      expect(body.getAll('Configuration.Filters')).toEqual(
        update ? ['onMessageRemoved'] : ['onMessageAdded', 'onMessageUpdated'],
      );
      expect(body.getAll('Configuration.Triggers')).toEqual(
        update ? ['goodbye'] : ['hello', 'help'],
      );
      expect(body.get('Configuration.ReplayAfter')).toBe(update ? '60' : '30');
      if (!update) expect(body.get('Target')).toBe('webhook');
    }
  });

  it('accepts null and future receipt statuses without closing response enums', () => {
    const accountStatus: ConversationsV1ConversationMessageReceipt['status'] = null;
    const serviceStatus: ConversationsV1ServiceConversationMessageReceipt['status'] = null;
    const futureStatus: ConversationsV1ConversationMessageReceipt['status'] = 'future-status';
    expect(accountStatus).toBeNull();
    expect(serviceStatus).toBeNull();
    expect(futureStatus).toBe('future-status');

    const statuses = ['ConversationsV1ConversationMessageReceipt', 'ConversationsV1ServiceConversationMessageReceipt'].map(
      (name) => loadSpec().components.schemas[name]?.properties?.status,
    );
    for (const status of statuses) {
      expect(status?.type).toEqual(['string', 'null']);
      expect(status?.enum).toEqual(['read', 'failed', 'delivered', 'undelivered', 'sent', null]);
    }
  });

  it('decodes the renamed address_configurations list property and preserves extras', async () => {
    const address = { sid: 'IG' + '7'.repeat(32) };
    const { fetch } = scriptedFetch([
      json({ address_configurations: [address], meta: {}, future_field: true }),
    ]);
    const c = new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 });

    const page = await c.conversationsV1.configuration.addresses.list();
    expect(page.address_configurations).toEqual([address]);
    expect(page).toHaveProperty('future_field', true);

    const schema = loadSpec().components.schemas.ConversationsV1ConfigAddressList;
    expect(schema?.required).toContain('address_configurations');
    expect(schema?.properties).not.toHaveProperty('addresses');
  });

  it('ships the valid provisioning-code example, pattern and exact length', () => {
    const spec = loadSpec();
    const code = spec.components.schemas.SipProvisionCode?.properties?.code;
    expect(code?.example).toBe('AB23-CDEF');
    expect(code?.minLength).toBe(9);
    expect(code?.maxLength).toBe(9);
    expect(code?.example).toMatch(new RegExp(`^(?:${code?.pattern})$`));
    expect('AB12-CD34').not.toMatch(new RegExp(`^(?:${code?.pattern})$`));
    expect(spec.info.contact?.url).toBe('https://voiceml.voicetel.com');
    expect(spec.servers?.[0]?.url).toBe('https://voiceml.voicetel.com');
    expect(JSON.stringify(spec)).not.toContain('__VOICEML_BASE_URL__');
  });
});
