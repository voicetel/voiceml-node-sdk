// Twilio response-shape conformance tests.
//
// Unless VOICEML_CONFORMANCE_FIXTURES points at a fixture corpus emitted by
// callBroadcast's cmd/twilio-conformance-fixtures, this file reports one visible skip.
// When enabled, every successful response is validated against an explicit SDK model
// descriptor. Unknown operations, stale mappings, missing list payloads, and wrong
// primitive types fail. Error responses retain their exact status/header/body checks.
//
// Run:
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

type FieldType = 'string' | 'number' | 'boolean' | 'object';
interface Field {
  field: string;
  type: FieldType;
}
interface ResourceShape {
  required: Field[];
  itemField?: string;
  itemShape?: ResourceShape;
}

const strings = (...fields: string[]): Field[] => fields.map((field) => ({ field, type: 'string' }));
const numbers = (...fields: string[]): Field[] => fields.map((field) => ({ field, type: 'number' }));
const booleans = (...fields: string[]): Field[] => fields.map((field) => ({ field, type: 'boolean' }));
const objects = (...fields: string[]): Field[] => fields.map((field) => ({ field, type: 'object' }));
const shape = (...groups: Field[][]): ResourceShape => ({ required: groups.flat() });
const list = (itemField: string, itemShape: ResourceShape): ResourceShape => ({
  ...shape(
    strings('uri', 'first_page_uri'),
    numbers('page', 'page_size'),
    objects(itemField),
  ),
  itemField,
  itemShape,
});

// Single-resource descriptors. Required means present; null remains accepted as
// "present but unset" for fields that Twilio can leave unpopulated.
const S = {
  Account: shape(
    strings(
      'sid',
      'friendly_name',
      'status',
      'type',
      'owner_account_sid',
      'date_created',
      'date_updated',
      'uri',
    ),
    objects('subresource_uris'),
  ),
  Application: shape(
    strings(
      'sid',
      'account_sid',
      'friendly_name',
      'api_version',
      'voice_url',
      'date_created',
      'date_updated',
      'uri',
    ),
    booleans('voice_caller_id_lookup'),
  ),
  Balance: shape(strings('account_sid', 'balance', 'currency')),
  Call: shape(
    strings('sid', 'account_sid', 'api_version', 'status', 'direction', 'date_created', 'date_updated', 'uri'),
  ),
  CallEvent: shape(objects('request', 'response')),
  CallPayment: shape(
    strings('sid', 'account_sid', 'call_sid', 'date_created', 'date_updated', 'uri'),
  ),
  // Create/update fixtures intentionally omit api_version on these three resources.
  // The SDK marks it optional for the same reason; status and the other key fields remain required.
  CallTranscription: shape(
    strings('sid', 'account_sid', 'call_sid', 'status', 'date_updated', 'uri'),
  ),
  Conference: shape(
    strings(
      'sid',
      'account_sid',
      'friendly_name',
      'status',
      'api_version',
      'uri',
      'date_created',
      'date_updated',
    ),
  ),
  IncomingPhoneNumber: shape(
    strings(
      'sid',
      'account_sid',
      'phone_number',
      'friendly_name',
      'api_version',
      'uri',
      'date_created',
      'date_updated',
    ),
    objects('capabilities'),
  ),
  Key: shape(strings('sid', 'friendly_name', 'date_created', 'date_updated')),
  Media: shape(
    strings('sid', 'account_sid', 'parent_sid', 'content_type', 'date_created', 'date_updated', 'uri'),
  ),
  Message: shape(
    strings(
      'sid',
      'account_sid',
      'api_version',
      'to',
      'from',
      'body',
      'status',
      'num_segments',
      'num_media',
      'direction',
      'date_created',
      'date_updated',
      'uri',
    ),
  ),
  MessageFeedback: shape(
    strings('account_sid', 'message_sid', 'outcome', 'date_created', 'date_updated', 'uri'),
  ),
  NewKey: shape(strings('sid', 'friendly_name', 'date_created', 'date_updated', 'secret')),
  Notification: shape(
    strings(
      'sid',
      'account_sid',
      'call_sid',
      'api_version',
      'error_code',
      'log',
      'message_date',
      'more_info',
      'uri',
      'date_created',
      'date_updated',
    ),
  ),
  OutgoingCallerId: shape(
    strings('sid', 'account_sid', 'phone_number', 'friendly_name', 'date_created', 'date_updated', 'uri'),
  ),
  Participant: shape(
    strings(
      'call_sid',
      'conference_sid',
      'account_sid',
      'queue_time',
      'status',
      'uri',
      'date_created',
      'date_updated',
    ),
    booleans('muted', 'hold', 'coaching', 'start_conference_on_enter', 'end_conference_on_exit'),
  ),
  Queue: shape(
    strings('sid', 'account_sid', 'friendly_name', 'date_created', 'date_updated', 'uri'),
    numbers('current_size', 'max_size', 'average_wait_time'),
  ),
  QueueMember: shape(
    strings('call_sid', 'queue_sid', 'date_enqueued', 'uri'),
    numbers('wait_time', 'position'),
  ),
  Recording: shape(
    strings('sid', 'account_sid', 'call_sid', 'status', 'date_created', 'date_updated', 'api_version', 'uri'),
  ),
  SipAuthDomainMapping: shape(strings('sid', 'account_sid', 'date_created', 'date_updated')),
  SipCredential: shape(
    strings('sid', 'account_sid', 'credential_list_sid', 'username', 'date_created', 'date_updated', 'uri'),
  ),
  SipCredentialList: shape(strings('sid', 'account_sid', 'date_created', 'date_updated', 'uri')),
  SipDomain: shape(
    strings('sid', 'account_sid', 'domain_name', 'api_version', 'uri', 'date_created', 'date_updated'),
  ),
  SipDomainMapping: shape(strings('sid', 'account_sid', 'date_created', 'date_updated', 'uri')),
  SipIpAccessControlList: shape(
    strings('sid', 'account_sid', 'date_created', 'date_updated', 'uri'),
  ),
  SipIpAddress: shape(
    strings(
      'sid',
      'account_sid',
      'ip_access_control_list_sid',
      'friendly_name',
      'ip_address',
      'date_created',
      'date_updated',
      'uri',
    ),
    numbers('cidr_prefix_length'),
  ),
  SiprecSession: shape(strings('sid', 'account_sid', 'call_sid', 'status', 'date_updated', 'uri')),
  Stream: shape(strings('sid', 'account_sid', 'call_sid', 'status', 'date_updated', 'uri')),
  Transcription: shape(
    strings('sid', 'account_sid', 'status', 'recording_sid', 'type', 'api_version', 'uri'),
  ),
  UsageRecord: shape(
    strings(
      'account_sid',
      'api_version',
      'as_of',
      'category',
      'count',
      'count_unit',
      'description',
      'end_date',
      'price',
      'price_unit',
      'start_date',
      'uri',
      'usage',
      'usage_unit',
    ),
    objects('subresource_uris'),
  ),
  UserDefinedMessage: shape(strings('account_sid', 'call_sid', 'date_created', 'sid')),
  UserDefinedMessageSubscription: shape(
    strings('sid', 'account_sid', 'call_sid', 'date_created', 'uri'),
  ),
  ValidationRequest: shape(
    strings('account_sid', 'phone_number', 'friendly_name', 'validation_code', 'call_sid'),
  ),
} satisfies Record<string, ResourceShape>;

const MODELS: Record<string, ResourceShape> = {
  ...S,
  ApplicationList: list('applications', S.Application),
  CallList: list('calls', S.Call),
  CallEventList: list('events', S.CallEvent),
  ConferenceList: list('conferences', S.Conference),
  IncomingPhoneNumberList: list('incoming_phone_numbers', S.IncomingPhoneNumber),
  KeyList: list('keys', S.Key),
  MediaList: list('media_list', S.Media),
  MessageList: list('messages', S.Message),
  NotificationList: list('notifications', S.Notification),
  OutgoingCallerIdList: list('outgoing_caller_ids', S.OutgoingCallerId),
  ParticipantList: list('participants', S.Participant),
  QueueList: list('queues', S.Queue),
  QueueMemberList: list('queue_members', S.QueueMember),
  RecordingList: list('recordings', S.Recording),
  SipAuthDomainMappingList: list('contents', S.SipAuthDomainMapping),
  SipCredentialListPage: list('credentials', S.SipCredential),
  SipCredentialListList: list('credential_lists', S.SipCredentialList),
  SipCredentialListMappingList: list('credential_list_mappings', S.SipDomainMapping),
  SipDomainList: list('domains', S.SipDomain),
  SipIpAccessControlListList: list('ip_access_control_lists', S.SipIpAccessControlList),
  SipIpAccessControlListMappingList: list('ip_access_control_list_mappings', S.SipDomainMapping),
  SipIpAddressList: list('ip_addresses', S.SipIpAddress),
  TranscriptionList: list('transcriptions', S.Transcription),
  UsageRecordList: list('usage_records', S.UsageRecord),
};

// Every successful operation in the canonical corpus has an explicit SDK model.
// The coverage assertion below also rejects stale entries when the corpus changes.
const OPERATION_MODEL: Record<string, string> = {
  'CreateApplication': 'Application',
  'CreateCall': 'Call',
  'CreateCallRecording': 'Recording',
  'CreateIncomingPhoneNumber': 'IncomingPhoneNumber',
  'CreateIncomingPhoneNumberLocal': 'IncomingPhoneNumber',
  'CreateIncomingPhoneNumberMobile': 'IncomingPhoneNumber',
  'CreateIncomingPhoneNumberTollFree': 'IncomingPhoneNumber',
  'CreateMessage': 'Message',
  'CreateMessageFeedback': 'MessageFeedback',
  'CreateNewKey': 'NewKey',
  'CreateParticipant': 'Participant',
  'CreatePayments': 'CallPayment',
  'CreateQueue': 'Queue',
  'CreateRealtimeTranscription': 'CallTranscription',
  'CreateSipAuthCallsCredentialListMapping': 'SipAuthDomainMapping',
  'CreateSipAuthCallsIpAccessControlListMapping': 'SipAuthDomainMapping',
  'CreateSipAuthRegistrationsCredentialListMapping': 'SipAuthDomainMapping',
  'CreateSipCredential': 'SipCredential',
  'CreateSipCredentialList': 'SipCredentialList',
  'CreateSipCredentialListMapping': 'SipDomainMapping',
  'CreateSipDomain': 'SipDomain',
  'CreateSipIpAccessControlList': 'SipIpAccessControlList',
  'CreateSipIpAccessControlListMapping': 'SipDomainMapping',
  'CreateSipIpAddress': 'SipIpAddress',
  'CreateSiprec': 'SiprecSession',
  'CreateStream': 'Stream',
  'CreateUserDefinedMessage': 'UserDefinedMessage',
  'CreateUserDefinedMessageSubscription': 'UserDefinedMessageSubscription',
  'CreateValidationRequest': 'ValidationRequest',
  'FetchAccount': 'Account',
  'FetchApplication': 'Application',
  'FetchBalance': 'Balance',
  'FetchCall': 'Call',
  'FetchCallNotification': 'Notification',
  'FetchCallRecording': 'Recording',
  'FetchConference': 'Conference',
  'FetchConferenceRecording': 'Recording',
  'FetchIncomingPhoneNumber': 'IncomingPhoneNumber',
  'FetchKey': 'Key',
  'FetchMedia': 'Media',
  'FetchMember': 'QueueMember',
  'FetchMessage': 'Message',
  'FetchNotification': 'Notification',
  'FetchOutgoingCallerId': 'OutgoingCallerId',
  'FetchParticipant': 'Participant',
  'FetchQueue': 'Queue',
  'FetchRecording': 'Recording',
  'FetchRecordingTranscription': 'Transcription',
  'FetchSipAuthCallsCredentialListMapping': 'SipAuthDomainMapping',
  'FetchSipAuthCallsIpAccessControlListMapping': 'SipAuthDomainMapping',
  'FetchSipAuthRegistrationsCredentialListMapping': 'SipAuthDomainMapping',
  'FetchSipCredential': 'SipCredential',
  'FetchSipCredentialList': 'SipCredentialList',
  'FetchSipCredentialListMapping': 'SipDomainMapping',
  'FetchSipDomain': 'SipDomain',
  'FetchSipIpAccessControlList': 'SipIpAccessControlList',
  'FetchSipIpAccessControlListMapping': 'SipDomainMapping',
  'FetchSipIpAddress': 'SipIpAddress',
  'FetchTranscription': 'Transcription',
  'ListApplication': 'ApplicationList',
  'ListCall': 'CallList',
  'ListCallEvent': 'CallEventList',
  'ListCallNotification': 'NotificationList',
  'ListCallRecording': 'RecordingList',
  'ListConference': 'ConferenceList',
  'ListConferenceRecording': 'RecordingList',
  'ListIncomingPhoneNumber': 'IncomingPhoneNumberList',
  'ListIncomingPhoneNumberLocal': 'IncomingPhoneNumberList',
  'ListIncomingPhoneNumberMobile': 'IncomingPhoneNumberList',
  'ListIncomingPhoneNumberTollFree': 'IncomingPhoneNumberList',
  'ListKey': 'KeyList',
  'ListMedia': 'MediaList',
  'ListMember': 'QueueMemberList',
  'ListMessage': 'MessageList',
  'ListNotification': 'NotificationList',
  'ListOutgoingCallerId': 'OutgoingCallerIdList',
  'ListParticipant': 'ParticipantList',
  'ListQueue': 'QueueList',
  'ListRecording': 'RecordingList',
  'ListRecordingTranscription': 'TranscriptionList',
  'ListSipAuthCallsCredentialListMapping': 'SipAuthDomainMappingList',
  'ListSipAuthCallsIpAccessControlListMapping': 'SipAuthDomainMappingList',
  'ListSipAuthRegistrationsCredentialListMapping': 'SipAuthDomainMappingList',
  'ListSipCredential': 'SipCredentialListPage',
  'ListSipCredentialList': 'SipCredentialListList',
  'ListSipCredentialListMapping': 'SipCredentialListMappingList',
  'ListSipDomain': 'SipDomainList',
  'ListSipIpAccessControlList': 'SipIpAccessControlListList',
  'ListSipIpAccessControlListMapping': 'SipIpAccessControlListMappingList',
  'ListSipIpAddress': 'SipIpAddressList',
  'ListTranscription': 'TranscriptionList',
  'ListUsageRecord': 'UsageRecordList',
  'ListUsageRecordAllTime': 'UsageRecordList',
  'ListUsageRecordDaily': 'UsageRecordList',
  'ListUsageRecordLastMonth': 'UsageRecordList',
  'ListUsageRecordMonthly': 'UsageRecordList',
  'ListUsageRecordThisMonth': 'UsageRecordList',
  'ListUsageRecordToday': 'UsageRecordList',
  'ListUsageRecordYearly': 'UsageRecordList',
  'ListUsageRecordYesterday': 'UsageRecordList',
  'UpdateAccount': 'Account',
  'UpdateApplication': 'Application',
  'UpdateCall': 'Call',
  'UpdateCallRecording': 'Recording',
  'UpdateConference': 'Conference',
  'UpdateConferenceRecording': 'Recording',
  'UpdateIncomingPhoneNumber': 'IncomingPhoneNumber',
  'UpdateKey': 'Key',
  'UpdateMember': 'QueueMember',
  'UpdateMessage': 'Message',
  'UpdateOutgoingCallerId': 'OutgoingCallerId',
  'UpdateParticipant': 'Participant',
  'UpdatePayments': 'CallPayment',
  'UpdateQueue': 'Queue',
  'UpdateRealtimeTranscription': 'CallTranscription',
  'UpdateSipCredential': 'SipCredential',
  'UpdateSipCredentialList': 'SipCredentialList',
  'UpdateSipDomain': 'SipDomain',
  'UpdateSipIpAccessControlList': 'SipIpAccessControlList',
  'UpdateSipIpAddress': 'SipIpAddress',
  'UpdateSiprec': 'SiprecSession',
  'UpdateStream': 'Stream',
};

function modelFor(operationId: string): { name: string; shape: ResourceShape } {
  const name = OPERATION_MODEL[operationId] as string | undefined;
  if (!name) throw new Error(`no SDK model mapped for successful operation ${operationId}`);
  const model = MODELS[name] as ResourceShape | undefined;
  if (!model) throw new Error(`operation ${operationId} maps to unknown SDK model ${name}`);
  return { name, shape: model };
}

function validateShape(body: unknown, model: ResourceShape, where: string): void {
  expect(body, `${where}: response is not an object`).toBeTypeOf('object');
  expect(body, `${where}: response is null`).not.toBeNull();
  expect(Array.isArray(body), `${where}: response is an array`).toBe(false);
  const obj = body as Record<string, unknown>;
  for (const { field, type } of model.required) {
    expect(obj, `${where}: missing required field '${field}'`).toHaveProperty(field);
    const value = obj[field];
    if (value !== null) {
      expect(
        typeof value,
        `${where}: '${field}' has wrong type (got ${typeof value}, want ${type})`,
      ).toBe(type);
    }
  }
  if (model.itemField) {
    const items = obj[model.itemField];
    expect(Array.isArray(items), `${where}: '${model.itemField}' is not an array`).toBe(true);
    if (model.itemShape && Array.isArray(items)) {
      items.forEach((item, index) => {
        validateShape(item, model.itemShape as ResourceShape, `${where}.${model.itemField}[${index}]`);
      });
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
  const successEntries = entries.filter((entry) => Number(entry.status) < 400);
  const errorEntries = entries.filter((entry) => Number(entry.status) >= 400);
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
    test('the corpus contains successful operations', () => {
      expect(successEntries.length).toBeGreaterThan(0);
    });

    test('every successful operation has exactly one current model mapping', () => {
      const corpusOperations = [...new Set(successEntries.map((entry) => entry.operation_id))].sort();
      expect(Object.keys(OPERATION_MODEL).sort()).toEqual(corpusOperations);
      for (const operationId of corpusOperations) modelFor(operationId);
    });

    test('the error corpus has exactly the explicit expectations', () => {
      const keys = errorEntries.map((entry) => `${entry.operation_id}/${entry.example_name}`).sort();
      expect(keys).toEqual(Object.keys(ERROR_FIXTURES).sort());
    });

    test.each(errorEntries)('error/$resource/$operation_id/$example_name', (entry) => {
      validateErrorFixture(entry, parse(entry));
    });

    test.each(successEntries)('success/$resource/$operation_id/$example_name', (entry) => {
      const model = modelFor(entry.operation_id);
      validateShape(parse(entry), model.shape, `${entry.operation_id}/${entry.example_name}`);
    });
  });
}
