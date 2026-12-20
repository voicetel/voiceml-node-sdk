import { describe, expect, it } from 'vitest';

import { Client, type ListUsageRecordsParams, type UsageRecord } from '../src/index.js';
import { ACCOUNT_SID, API_KEY, json, scriptedFetch } from './helpers.js';

// Typed as string (not a literal union) so this is also compile-time coverage that neither
// public category surface is restricted to the historical UsageCategory members.
const OBSERVED_CATEGORIES: string[] = ['calleridlookups', 'sms-inbound-shortcode'];

function usageRecord(category: string): UsageRecord {
  return {
    account_sid: null,
    api_version: null,
    as_of: null,
    category,
    count: null,
    count_unit: null,
    description: null,
    end_date: null,
    price: null,
    price_unit: null,
    start_date: null,
    subresource_uris: null,
    uri: null,
    usage: null,
    usage_unit: null,
  };
}

describe('UsageRecord open categories', () => {
  it.each(OBSERVED_CATEGORIES)('accepts and preserves %s in types and on the wire', async (category) => {
    const params: ListUsageRecordsParams = { Category: category };
    const record = usageRecord(category);
    const { fetch, calls } = scriptedFetch([json({ usage_records: [record] })]);
    const client = new Client({ accountSid: ACCOUNT_SID, apiKey: API_KEY, fetch, maxRetries: 0 });

    const result = await client.usageRecords.list(params);

    expect(calls).toHaveLength(1);
    expect(calls[0]?.url).toBe(
      `https://voiceml.voicetel.com/2010-04-01/Accounts/${ACCOUNT_SID}/Usage/Records.json?Category=${encodeURIComponent(category)}`,
    );
    expect(result.usage_records.map((entry) => entry.category)).toEqual([category]);
  });
});
