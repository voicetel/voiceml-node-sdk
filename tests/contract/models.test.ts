/**
 * Response-model conformance: every response schema in the vendored spec is compared with
 * the exported TypeScript interface of the same name (or the mapped name for inline
 * schemas). For each spec property the interface must declare it, a spec-nullable property
 * must accept `null`, a non-required property must be optional, and a string enum must stay
 * open (accept any string) so a new server value never breaks exhaustive consumer code.
 * Interface properties the spec does not define must be optional and `@deprecated`.
 */

import { describe, expect, it } from 'vitest';
import type ts from 'typescript';

import { deref, isNullable, loadSpec, specOps, type SchemaObject } from './spec.js';
import { acceptsAnyString, acceptsNull, propsOf, sdkTypes } from './typeinfo.js';

/** Inline (non-component) 2xx response schemas → exported interface name. */
const INLINE_RESPONSES: Record<string, string> = {
  'balance.fetch': 'Balance',
  'exports.list': 'ExportList',
  'transcriptions.listAccount': 'TranscriptionList',
  'recording.transcriptions.list': 'TranscriptionList',
  'callNotifications.list': 'NotificationList',
  'notifications.list': 'NotificationList',
  'callEvents.list': 'CallEventList',
  'userDefinedMessages.create': 'UserDefinedMessage',
  'health.check': 'HealthStatus',
};

/**
 * Inline object schemas nested in a response model's property → exported interface. Every
 * nested inline object with its own properties must be listed, so its nullability is checked.
 */
const INLINE_NESTED: Record<string, string> = {
  'CallEvent.request': 'CallEventRequest',
  'CallEvent.response': 'CallEventResponse',
  'ExportList.exports': 'ExportEntry',
  'IncomingPhoneNumber.capabilities': 'IncomingPhoneNumberCapabilities',
  'SipRegistration.active_call': 'SipRegistrationActiveCall',
  'VoiceV2RecordingConfigurationObject.compositionPolicy': 'VoiceV2RecordingCompositionPolicy',
  'VoiceV2RecordingConfigurationObject.features': 'VoiceV2RecordingFeature',
  'VoiceV2RecordingConfigurationObject.mediaTransformations': 'VoiceV2RecordingMediaTransformation',
  'VoiceV2RecordingConfigurationList.meta': 'VoiceV2RecordingListMeta',
};

/**
 * Nested inline link maps typed `Record<string, string>`: every spec property must be a
 * non-nullable string (asserted below), so the record type covers them exactly.
 */
const LINK_MAPS = new Set(['Message.subresource_uris', 'UsageRecord.subresource_uris']);
const linkMapSchemas = new Map<string, SchemaObject>();

/** Spec schema → exported interface, where the names differ. */
const RENAMED: Record<string, string> = { Error: 'ErrorBody' };

/**
 * Component schemas that are not standalone response models. `ServicesSharedResponse` is a
 * `oneOf` over `ConversationsV1Service` / `MessagingService` (each checked on its own).
 * The two provider credential schemas are secret-bearing diagnostic responses and remain
 * outside the SDK surface in this source-only refresh.
 */
const NOT_MODELS = new Set([
  'ServicesSharedResponse',
  'ServicesSharedListResponse',
  'MeetingProviderCredentials',
  'RTCTurnProviderCredentials',
]);

function flattenSchema(spec: ReturnType<typeof loadSpec>, schema: SchemaObject): SchemaObject {
  const base = deref(spec, schema) ?? schema;
  const inheritedProperties: Record<string, SchemaObject> = {};
  const inheritedRequired = new Set<string>();
  for (const part of base.allOf ?? []) {
    const flattened = flattenSchema(spec, part);
    Object.assign(inheritedProperties, flattened.properties ?? {});
    for (const name of flattened.required ?? []) inheritedRequired.add(name);
  }
  const rest = { ...base };
  delete rest.allOf;
  return {
    ...rest,
    properties: { ...inheritedProperties, ...(base.properties ?? {}) },
    required: [...new Set([...inheritedRequired, ...(base.required ?? [])])],
  };
}

const unmappedNested = new Set<string>();

function collectResponseSchemas(): Map<string, SchemaObject> {
  const spec = loadSpec();
  const out = new Map<string, SchemaObject>();
  const visit = (name: string, schema: SchemaObject | undefined): void => {
    if (!schema || out.has(name) || NOT_MODELS.has(name)) return;
    const flattened = flattenSchema(spec, schema);
    out.set(name, flattened);
    for (const [propName, prop] of Object.entries(flattened.properties ?? {})) {
      for (const inline of [prop, prop.items]) {
        if (!inline || inline.$ref || !inline.properties) continue;
        const key = `${name}.${propName}`;
        const mapped = INLINE_NESTED[key];
        if (mapped) visit(mapped, inline);
        else if (LINK_MAPS.has(key)) linkMapSchemas.set(key, inline);
        else unmappedNested.add(key);
      }
      for (const ref of [prop.$ref, prop.items?.$ref]) {
        if (ref) {
          const refName = ref.split('/').pop() as string;
          visit(refName, spec.components.schemas[refName]);
        }
      }
    }
  };
  for (const op of specOps()) {
    const s = op.responseSchema;
    if (!s) continue;
    if (s.$ref) {
      const name = s.$ref.split('/').pop() as string;
      visit(name, spec.components.schemas[name]);
    } else if (op.operationId === 'health.check') {
      visit('HealthStatus', healthSchema(s));
    } else if (INLINE_RESPONSES[op.operationId]) {
      visit(INLINE_RESPONSES[op.operationId] as string, s);
    }
  }
  return out;
}

/** `HealthStatus` models both the 200 body and the 503 body (which adds `failures`). */
function healthSchema(ok: SchemaObject): SchemaObject {
  const health = loadSpec().paths['/health']?.get as {
    responses: Record<string, { content?: Record<string, { schema?: SchemaObject }> }>;
  };
  const failed = health.responses['503']?.content?.['application/json']?.schema ?? {};
  return { ...ok, properties: { ...ok.properties, ...failed.properties }, required: ['ok'] };
}

function isStringEnum(s: SchemaObject): boolean {
  return Array.isArray(s.enum) && s.enum.some((v) => typeof v === 'string');
}

describe('response models match the spec', () => {
  const t = sdkTypes();
  const schemas = collectResponseSchemas();

  it('maps every nested inline response object to an exported interface', () => {
    expect([...unmappedNested].sort()).toEqual([]);
    for (const name of Object.values(INLINE_NESTED)) expect(schemas.has(name)).toBe(true);
    expect([...linkMapSchemas.keys()].sort()).toEqual([...LINK_MAPS].sort());
    for (const [key, schema] of linkMapSchemas) {
      for (const [prop, ps] of Object.entries(schema.properties ?? {})) {
        expect({ key, prop, type: ps.type, nullable: isNullable(ps) }).toEqual({
          key,
          prop,
          type: 'string',
          nullable: false,
        });
      }
    }
  });

  it('covers every response schema', () => {
    expect(schemas.size).toBeGreaterThan(120);
    const missing = [...schemas.keys()].filter((n) => !t.exports.has(RENAMED[n] ?? n));
    expect(missing).toEqual([]);
  });

  it('declares every spec property with spec nullability, optionality and open enums', () => {
    const spec = loadSpec();
    const problems: string[] = [];
    for (const [name, schema] of schemas) {
      const sym = t.exports.get(RENAMED[name] ?? name);
      if (!sym) continue;
      const type: ts.Type = t.checker.getDeclaredTypeOfSymbol(sym);
      const props = new Map(propsOf(t, type).map((p) => [p.name, p]));
      const required = new Set(schema.required ?? []);
      for (const [propName, raw] of Object.entries(schema.properties ?? {})) {
        const prop = props.get(propName);
        if (!prop) {
          problems.push(`${name}.${propName}: missing`);
          continue;
        }
        const ps = deref(spec, raw) ?? raw;
        if ((isNullable(raw) || isNullable(ps)) && !acceptsNull(t, prop.type)) {
          problems.push(`${name}.${propName}: spec-nullable but type rejects null`);
        }
        if (!required.has(propName) && !prop.optional) {
          problems.push(`${name}.${propName}: not required by the spec but not optional`);
        }
        if (isStringEnum(ps) && !acceptsAnyString(t, t.checker.getNonNullableType(prop.type))) {
          problems.push(`${name}.${propName}: closed enum (unknown server values must type-check)`);
        }
      }
      for (const prop of props.values()) {
        if (schema.properties?.[prop.name]) continue;
        if (!prop.optional || !prop.deprecated) {
          problems.push(`${name}.${prop.name}: not in the spec (must be optional + @deprecated)`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
