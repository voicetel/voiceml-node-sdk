import { dateOnly } from '../encoding.js';
import type {
  Call,
  CallEventList,
  CallList,
  CallPayment,
  CallTranscription,
  CreateCallRequest,
  CreatePaymentParams,
  CreateTranscriptionRequest,
  UpdateTranscriptionRequest,
  CreateUserDefinedMessageSubscriptionRequest,
  SendUserDefinedMessageRequest,
  UserDefinedMessage,
  UserDefinedMessageSubscription,
  ListCallNotificationsParams,
  ListCallRecordingsParams,
  ListCallsParams,
  ListPageParams,
  NotificationFetch,
  NotificationList,
  Recording,
  RecordingList,
  SiprecSession,
  StartRecordingRequest,
  StartSiprecRequest,
  StartStreamRequest,
  StartTranscriptionRequest,
  StopSiprecRequest,
  StopStreamRequest,
  StopTranscriptionRequest,
  Stream,
  UpdateCallRecordingRequest,
  UpdateCallRequest,
  UpdatePaymentParams,
} from '../models/index.js';
import { paginate } from '../pagination.js';
import { BaseResource } from './base.js';
import type { IdempotencyOptions } from '../transport.js';

export class CallsResource extends BaseResource {
  async list(params: ListCallsParams = {}): Promise<CallList> {
    return this.t.request<CallList>({
      method: 'GET',
      path: this.path('Calls'),
      params: listCallsToQuery(params),
    });
  }

  async create(body: CreateCallRequest, options: IdempotencyOptions = {}): Promise<Call> {
    return this.t.request<Call>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls'),
      form: body,
    });
  }

  async get(callSid: string): Promise<Call> {
    return this.t.request<Call>({ method: 'GET', path: this.path('Calls', callSid) });
  }

  async update(
    callSid: string,
    body: UpdateCallRequest,
    options: IdempotencyOptions = {},
  ): Promise<Call> {
    return this.t.request<Call>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid),
      form: body,
    });
  }

  async delete(callSid: string): Promise<void> {
    await this.t.request<void>({ method: 'DELETE', path: this.path('Calls', callSid) });
  }

  // --- Recordings (call-scoped) ---

  async listRecordings(
    callSid: string,
    params: ListCallRecordingsParams = {},
  ): Promise<RecordingList> {
    return this.t.request<RecordingList>({
      method: 'GET',
      path: this.path('Calls', callSid, 'Recordings'),
      params: listCallRecordingsToQuery(params),
    });
  }

  async startRecording(
    callSid: string,
    body: StartRecordingRequest = {},
    options: IdempotencyOptions = {},
  ): Promise<Recording> {
    return this.t.request<Recording>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Recordings'),
      form: body,
    });
  }

  async getRecording(callSid: string, recordingSid: string): Promise<Recording> {
    return this.t.request<Recording>({
      method: 'GET',
      path: this.path('Calls', callSid, 'Recordings', recordingSid),
    });
  }

  /**
   * Pause, resume or stop a call recording. `recordingSid` may be `Twilio.CURRENT` to target
   * the call's active recording.
   */
  async updateRecording(
    callSid: string,
    recordingSid: string,
    body: UpdateCallRecordingRequest,
    options: IdempotencyOptions = {},
  ): Promise<Recording> {
    return this.t.request<Recording>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Recordings', recordingSid),
      form: body,
    });
  }

  async deleteRecording(callSid: string, recordingSid: string): Promise<void> {
    await this.t.request<void>({
      method: 'DELETE',
      path: this.path('Calls', callSid, 'Recordings', recordingSid),
    });
  }

  // --- Media Streams (start / stop) ---

  async startStream(
    callSid: string,
    body: StartStreamRequest,
    options: IdempotencyOptions = {},
  ): Promise<Stream> {
    return this.t.request<Stream>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Streams'),
      form: body,
    });
  }

  async stopStream(
    callSid: string,
    streamSid: string,
    body: StopStreamRequest = { Status: 'stopped' },
    options: IdempotencyOptions = {},
  ): Promise<Stream> {
    return this.t.request<Stream>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Streams', streamSid),
      form: body,
    });
  }

  // --- SIPREC (start / stop) ---

  async startSiprec(
    callSid: string,
    body: StartSiprecRequest = {},
    options: IdempotencyOptions = {},
  ): Promise<SiprecSession> {
    return this.t.request<SiprecSession>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Siprec'),
      form: body,
    });
  }

  async stopSiprec(
    callSid: string,
    siprecSid: string,
    body: StopSiprecRequest = { Status: 'stopped' },
    options: IdempotencyOptions = {},
  ): Promise<SiprecSession> {
    return this.t.request<SiprecSession>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Siprec', siprecSid),
      form: body,
    });
  }

  // --- Real-time transcriptions (create / update) ---

  async createTranscription(
    callSid: string,
    body: CreateTranscriptionRequest = {},
    options: IdempotencyOptions = {},
  ): Promise<CallTranscription> {
    return this.startTranscription(callSid, body, options);
  }

  async updateTranscription(
    callSid: string,
    transcriptionSid: string,
    body: UpdateTranscriptionRequest = { Status: 'stopped' },
    options: IdempotencyOptions = {},
  ): Promise<CallTranscription> {
    return this.stopTranscription(callSid, transcriptionSid, body, options);
  }

  /** @deprecated Use {@link createTranscription}. */
  async startTranscription(
    callSid: string,
    body: StartTranscriptionRequest = {},
    options: IdempotencyOptions = {},
  ): Promise<CallTranscription> {
    return this.t.request<CallTranscription>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Transcriptions'),
      form: body,
    });
  }

  async stopTranscription(
    callSid: string,
    transcriptionSid: string,
    body: StopTranscriptionRequest = { Status: 'stopped' },
    options: IdempotencyOptions = {},
  ): Promise<CallTranscription> {
    return this.t.request<CallTranscription>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Transcriptions', transcriptionSid),
      form: body,
    });
  }

  // --- Payments (<Pay> REST companion) ---

  /**
   * Begin a `<Pay>` session on the live call. Returns 201 with the freshly-minted
   * `CallPayment`. Returns 403 when the tenant is not `pay_enabled` or has no
   * `stripe_secret_key` configured.
   */
  async startPayment(
    callSid: string,
    params: CreatePaymentParams,
    options: IdempotencyOptions = {},
  ): Promise<CallPayment> {
    return this.t.request<CallPayment>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Payments'),
      form: params,
    });
  }

  /**
   * Advance or terminate an existing Pay session. `Status=complete` captures the collected
   * fields; `Status=cancel` aborts the session. `Capture=...` tells the runtime which input
   * the user is about to type next.
   */
  async updatePayment(
    callSid: string,
    paymentSid: string,
    params: UpdatePaymentParams,
    options: IdempotencyOptions = {},
  ): Promise<CallPayment> {
    return this.t.request<CallPayment>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'Payments', paymentSid),
      form: params,
    });
  }

  // --- Notifications / Events ---

  async listNotifications(
    callSid: string,
    params: ListCallNotificationsParams = {},
  ): Promise<NotificationList> {
    return this.t.request<NotificationList>({
      method: 'GET',
      path: this.path('Calls', callSid, 'Notifications'),
      params: listNotificationsToQuery(params),
    });
  }

  async getNotification(callSid: string, notificationSid: string): Promise<NotificationFetch> {
    return this.t.request<NotificationFetch>({
      method: 'GET',
      path: this.path('Calls', callSid, 'Notifications', notificationSid),
    });
  }

  async listEvents(callSid: string, params: ListPageParams = {}): Promise<CallEventList> {
    return this.t.request<CallEventList>({
      method: 'GET',
      path: this.path('Calls', callSid, 'Events'),
      params,
    });
  }

  /** Deliver a user-defined message to the Voice SDK client on a live call. */
  async sendUserDefinedMessage(
    callSid: string,
    body: SendUserDefinedMessageRequest,
    options: IdempotencyOptions = {},
  ): Promise<UserDefinedMessage> {
    return this.t.request<UserDefinedMessage>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'UserDefinedMessages'),
      form: body,
    });
  }

  async createUserDefinedMessageSubscription(
    callSid: string,
    body: CreateUserDefinedMessageSubscriptionRequest,
    options: IdempotencyOptions = {},
  ): Promise<UserDefinedMessageSubscription> {
    return this.t.request<UserDefinedMessageSubscription>({
      method: 'POST',
      idempotencyKey: options.idempotencyKey,
      path: this.path('Calls', callSid, 'UserDefinedMessageSubscriptions'),
      form: body,
    });
  }

  async deleteUserDefinedMessageSubscription(
    callSid: string,
    subscriptionSid: string,
  ): Promise<void> {
    await this.t.request<void>({
      method: 'DELETE',
      path: this.path('Calls', callSid, 'UserDefinedMessageSubscriptions', subscriptionSid),
    });
  }

  /**
   * Lazily walk every page of `/Calls`, following the server's `next_page_uri` (which carries
   * the `PageToken`), and yield individual `Call` records. Breaking out of the loop stops
   * further requests.
   */
  async *iterate(params: ListCallsParams = {}): AsyncGenerator<Call, void, void> {
    yield* paginate(this.t, await this.list(params));
  }
}

export function listCallRecordingsToQuery(p: ListCallRecordingsParams): Record<string, unknown> {
  return {
    DateCreated: dateOnly(p.dateCreated),
    'DateCreated<': p.dateCreatedLt,
    'DateCreated>': p.dateCreatedGt,
    Page: p.Page,
    PageSize: p.PageSize,
    PageToken: p.PageToken,
  };
}

export function listNotificationsToQuery(p: ListCallNotificationsParams): Record<string, unknown> {
  return {
    Page: p.Page,
    PageSize: p.PageSize,
    PageToken: p.PageToken,
    Log: p.Log,
    MessageDate: dateOnly(p.messageDate),
    'MessageDate<': p.messageDateLt,
    'MessageDate>': p.messageDateGt,
  };
}

function listCallsToQuery(p: ListCallsParams): Record<string, unknown> {
  return {
    To: p.To,
    From: p.From,
    Status: p.Status,
    ParentCallSid: p.ParentCallSid,
    StartTime: dateOnly(p.startTime),
    'StartTime<': p.startTimeLt,
    'StartTime>': p.startTimeGt,
    EndTime: dateOnly(p.endTime),
    'EndTime<': p.endTimeLt,
    'EndTime>': p.endTimeGt,
    Page: p.Page,
    PageSize: p.PageSize,
    PageToken: p.PageToken,
  };
}
