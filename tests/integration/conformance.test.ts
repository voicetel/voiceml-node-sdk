// Twilio response-shape conformance tests.
//
// SKIPPED (with a visible reason) unless VOICEML_CONFORMANCE_FIXTURES points at a fixture corpus
// emitted by the VoiceML server's cmd/twilio-conformance-fixtures. The harness
// loads each canonical Twilio response example from the corpus, structurally
// validates it against the matching TS resource shape, and asserts the
// key fields (sid, account_sid, api_version) that the SDK and downstream
// consumers rely on. If validation fails, the SDK's interface has drifted
// from Twilio's documented shape — fix the SDK, not the fixture.
//
// TypeScript interfaces don't exist at runtime, so this harness checks
// structurally: required fields present with the right primitive types.
// The always-on counterpart is tests/contract/models.test.ts, which checks
// every exported response interface against the vendored public spec.
//
// Run:
//
//   VOICEML_CONFORMANCE_FIXTURES=/path/to/server/cmd/twilio-conformance-fixtures/fixtures \
//     npx vitest run tests/integration/conformance.test.ts

import { describe, test, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

interface ConformanceEntry {
  resource: string;
  method: string;
  status: string;
  operation_id: string;
  example_name: string;
  path: string;
  file: string;
  headers?: Record<string, string>;
}

const FIXTURES_ENV = 'VOICEML_CONFORMANCE_FIXTURES';

function loadEntries(): { root: string; entries: ConformanceEntry[] } | null {
  const root = process.env[FIXTURES_ENV];
  if (!root) return null;
  const idx = join(root, 'index.json');
  if (!existsSync(idx)) return null;
  const entries = JSON.parse(readFileSync(idx, 'utf-8')) as ConformanceEntry[];
  return { root, entries };
}

// Resource shape descriptors. Each describes the required scalar fields
// on the SDK's interface — keys missing in the fixture, or values whose
// types disagree, fail the test. Optional fields aren't asserted here;
// they may legitimately be null in some Twilio responses.
type FieldType = 'string' | 'number' | 'boolean' | 'object';
interface ResourceShape {
  required: Array<{ field: string; type: FieldType }>;
}

// Response enums are open in the SDK (unknown server values must still decode), so the
// harness checks field presence and primitive types only.
const SHAPES: Record<string, ResourceShape> = {
  Call: {
    required: [
      { field: 'sid', type: 'string' },
      { field: 'account_sid', type: 'string' },
      { field: 'api_version', type: 'string' },
      { field: 'status', type: 'string' },
      { field: 'direction', type: 'string' },
      { field: 'date_created', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  Conference: {
    required: [
      { field: 'sid', type: 'string' },
      { field: 'account_sid', type: 'string' },
      { field: 'friendly_name', type: 'string' },
      { field: 'status', type: 'string' },
      { field: 'date_created', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'api_version', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  Participant: {
    required: [
      { field: 'account_sid', type: 'string' },
      { field: 'call_sid', type: 'string' },
      { field: 'conference_sid', type: 'string' },
      { field: 'date_created', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  Queue: {
    required: [
      { field: 'sid', type: 'string' },
      { field: 'account_sid', type: 'string' },
      { field: 'friendly_name', type: 'string' },
      { field: 'current_size', type: 'number' },
      { field: 'max_size', type: 'number' },
      { field: 'average_wait_time', type: 'number' },
      { field: 'date_created', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  QueueMember: {
    required: [
      { field: 'call_sid', type: 'string' },
      { field: 'date_enqueued', type: 'string' },
      { field: 'wait_time', type: 'number' },
      { field: 'position', type: 'number' },
      { field: 'uri', type: 'string' },
    ],
  },
  Application: {
    required: [
      { field: 'sid', type: 'string' },
      { field: 'account_sid', type: 'string' },
      { field: 'friendly_name', type: 'string' },
      { field: 'date_created', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'api_version', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  Recording: {
    required: [
      { field: 'sid', type: 'string' },
      { field: 'account_sid', type: 'string' },
      { field: 'call_sid', type: 'string' },
      { field: 'date_created', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'api_version', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  IncomingPhoneNumber: {
    required: [
      { field: 'sid', type: 'string' },
      { field: 'account_sid', type: 'string' },
      { field: 'phone_number', type: 'string' },
      { field: 'friendly_name', type: 'string' },
      { field: 'date_created', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'api_version', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  // Stream / SiprecSession / CallTranscription don't get api_version
  // populated on Create/Update responses in Twilio's documented examples
  // (only on the LIST envelope items, which we don't fixture here).
  // The TS SDK marks api_version optional to match — same call as the
  // Python SDK's Optional[str] fix-forward.
  Stream: {
    required: [
      { field: 'sid', type: 'string' },
      { field: 'account_sid', type: 'string' },
      { field: 'call_sid', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  SiprecSession: {
    required: [
      { field: 'sid', type: 'string' },
      { field: 'account_sid', type: 'string' },
      { field: 'call_sid', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  CallTranscription: {
    required: [
      { field: 'sid', type: 'string' },
      { field: 'account_sid', type: 'string' },
      { field: 'call_sid', type: 'string' },
      { field: 'date_updated', type: 'string' },
      { field: 'uri', type: 'string' },
    ],
  },
  // List envelopes share the Twilio paginated shape. Only the envelope is
  // checked — inner items may be empty in *Empty fixtures.
  ListEnvelope: {
    required: [
      { field: 'uri', type: 'string' },
      { field: 'page', type: 'number' },
      { field: 'page_size', type: 'number' },
      { field: 'first_page_uri', type: 'string' },
    ],
  },
};

// Map operation IDs to resource shape. Returns null for unmodelled or
// out-of-scope operations (Messages SDK gap, notification/event compat
// stubs, UserDefinedMessage).
function pickShape(opId: string): { shape: ResourceShape; name: string } | null {
  const calls: Record<string, string> = {
    CreateCall: 'Call', FetchCall: 'Call', UpdateCall: 'Call',
    FetchConference: 'Conference', UpdateConference: 'Conference',
    CreateParticipant: 'Participant', FetchParticipant: 'Participant', UpdateParticipant: 'Participant',
    CreateQueue: 'Queue', FetchQueue: 'Queue', UpdateQueue: 'Queue',
    FetchMember: 'QueueMember', UpdateMember: 'QueueMember',
    CreateApplication: 'Application', FetchApplication: 'Application', UpdateApplication: 'Application',
    CreateCallRecording: 'Recording', FetchCallRecording: 'Recording', UpdateCallRecording: 'Recording',
    FetchRecording: 'Recording', FetchConferenceRecording: 'Recording', UpdateConferenceRecording: 'Recording',
    CreateIncomingPhoneNumber: 'IncomingPhoneNumber',
    CreateIncomingPhoneNumberLocal: 'IncomingPhoneNumber',
    CreateIncomingPhoneNumberMobile: 'IncomingPhoneNumber',
    CreateIncomingPhoneNumberTollFree: 'IncomingPhoneNumber',
    FetchIncomingPhoneNumber: 'IncomingPhoneNumber',
    UpdateIncomingPhoneNumber: 'IncomingPhoneNumber',
    CreateStream: 'Stream', UpdateStream: 'Stream',
    CreateSiprec: 'SiprecSession', UpdateSiprec: 'SiprecSession',
    CreateRealtimeTranscription: 'CallTranscription',
    UpdateRealtimeTranscription: 'CallTranscription',
  };
  const lists = new Set([
    'ListCall', 'ListConference', 'ListParticipant', 'ListQueue', 'ListMember',
    'ListApplication', 'ListCallRecording', 'ListRecording', 'ListConferenceRecording',
    'ListIncomingPhoneNumber', 'ListIncomingPhoneNumberLocal',
    'ListIncomingPhoneNumberMobile', 'ListIncomingPhoneNumberTollFree',
  ]);
  if (lists.has(opId)) return { shape: SHAPES.ListEnvelope, name: 'ListEnvelope' };
  const resource = calls[opId];
  if (!resource) return null;
  return { shape: SHAPES[resource], name: resource };
}

function validateShape(body: unknown, shape: ResourceShape, where: string): void {
  expect(body, `${where}: response is not an object`).toBeTypeOf('object');
  expect(body, `${where}: response is null`).not.toBeNull();
  const obj = body as Record<string, unknown>;
  for (const { field, type } of shape.required) {
    expect(obj, `${where}: missing required field '${field}'`).toHaveProperty(field);
    const v = obj[field];
    // Twilio occasionally emits null for fields the doc lists as required
    // when the call leg hasn't reached the state that populates them
    // (e.g. answered_by on a still-queued call). Treat null as "present
    // but unset" — only flag wrong-type non-null values.
    if (v !== null) {
      expect(typeof v, `${where}: '${field}' has wrong type (got ${typeof v}, want ${type})`).toBe(type);
    }
  }
}

interface ExpectedErrorFixture {
  status: number;
  code: number;
  message: string;
  moreInfo: string;
  headers: Record<string, string>;
}

// Every canonical error response has an explicit expectation. An unmapped
// error fails closed instead of being filtered out or validated as a success.
const ERROR_FIXTURES: Record<string, ExpectedErrorFixture> = {
  'ListCall/validationAfterSid': {
    status: 400,
    code: 20001,
    message: 'The CallSid you supplied for AfterSid is invalid: garbage',
    moreInfo: 'https://www.twilio.com/docs/errors/20001',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
  },
  'ListCall/authenticationMissing': {
    status: 401,
    code: 20003,
    message: 'Authentication Error - No credentials provided',
    moreInfo: 'https://www.twilio.com/docs/errors/20003',
    headers: {
      'Content-Type': 'application/json',
      'WWW-Authenticate': 'Basic realm="Twilio API"',
      'X-Twilio-Error-Code': '20003',
    },
  },
  'CreateParticipant/conflictWhisperParticipantMissing': {
    status: 409,
    code: 16028,
    message: 'Participant to be whispered is not present in the conference',
    moreInfo: 'https://www.twilio.com/docs/errors/16028',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
  },
  'voice.v1.ipRecords.create/authorizationClaimRefused': {
    status: 403,
    code: 20003,
    message: 'Not authorized to claim the specified IP address or CIDR block',
    moreInfo: 'https://www.twilio.com/docs/errors/20003',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
  },
  'FetchRecording/notFound': {
    status: 404,
    code: 20404,
    message:
      'The requested resource /2010-04-01/Accounts/<account>/Recordings/<RE#1>.json was not found',
    moreInfo: 'https://www.twilio.com/docs/errors/20404',
    headers: { 'Content-Type': 'application/json;charset=utf-8' },
  },
};

function validateErrorFixture(entry: ConformanceEntry, body: unknown): void {
  const key = `${entry.operation_id}/${entry.example_name}`;
  const expected = ERROR_FIXTURES[key];
  if (!expected) throw new Error(`no error expectation mapped for ${key}`);

  expect(Number(entry.status), `${key}: HTTP status`).toBe(expected.status);
  expect(entry.headers ?? {}, `${key}: semantic headers`).toEqual(expected.headers);
  expect(body, `${key}: error envelope`).toEqual({
    code: expected.code,
    message: expected.message,
    more_info: expected.moreInfo,
    status: expected.status,
  });
}

const loaded = loadEntries();

if (!loaded) {
  describe('Twilio response-shape conformance', () => {
    test.skip(`skipped: set ${FIXTURES_ENV} to a fixture corpus directory containing index.json`, () => {});
  });
} else {
  const { root, entries } = loaded;
  const errorEntries = entries.filter((entry) => Number(entry.status) >= 400);
  // Successful fixtures keep the existing model filter; errors never pass through it.
  const modelled = entries.filter(
    (entry) => Number(entry.status) < 400 && pickShape(entry.operation_id) !== null,
  );
  const parse = (entry: ConformanceEntry): unknown => {
    const body = readFileSync(join(root, entry.file), 'utf-8');
    try {
      return JSON.parse(body) as unknown;
    } catch (err) {
      throw new Error(
        `${entry.operation_id}/${entry.example_name}: JSON parse failed: ${(err as Error).message}`,
        { cause: err },
      );
    }
  };

  describe('Twilio response-shape conformance', () => {
    test('the corpus contains modelled operations', () => {
      expect(modelled.length).toBeGreaterThan(0);
    });

    test('the error corpus has every explicit expectation', () => {
      expect(errorEntries).toHaveLength(Object.keys(ERROR_FIXTURES).length);
    });

    test.each(errorEntries)('error/$resource/$operation_id/$example_name', (entry) => {
      validateErrorFixture(entry, parse(entry));
    });

    test.each(modelled)('$resource/$operation_id/$example_name', (entry) => {
      const picked = pickShape(entry.operation_id);
      if (!picked) throw new Error(`no SDK model for ${entry.operation_id}`);
      validateShape(parse(entry), picked.shape, `${entry.operation_id}/${entry.example_name}`);
    });
  });
}
