/**
 * Canonical 0.9.25 nullable service webhook method.
 */

import { describe, expect, expectTypeOf, it } from 'vitest';

import type { ConversationsV1ServiceWebhookConfiguration } from '../src/index.js';
import { loadSpec } from './contract/spec.js';

describe('OpenAPI 0.9.25 nullable webhook method', () => {
  it('vendors the nullable method schema and version', () => {
    const spec = loadSpec();
    const method =
      spec.components.schemas.ConversationsV1ServiceWebhookConfiguration?.properties?.method;

    expect(spec.info.version).toBe('0.9.25');
    expect(method?.type).toEqual(['string', 'null']);
    expect(method?.enum).toEqual(['GET', 'POST', null]);
  });

  it('types the response method as nullable and keeps known values open', () => {
    type Method = ConversationsV1ServiceWebhookConfiguration['method'];

    expectTypeOf<null>().toExtend<Method>();
    expectTypeOf<'GET'>().toExtend<NonNullable<Method>>();
    expectTypeOf<'future-method'>().toExtend<NonNullable<Method>>();
  });
});
