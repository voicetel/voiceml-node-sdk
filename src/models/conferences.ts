import type { HttpMethod, Open, PageEnvelope } from './common.js';
import type { CallStatusCallbackEvent } from './calls.js';

export type ConferenceStatus = 'init' | 'in-progress' | 'completed';
export type ParticipantStatus =
  | 'queued'
  | 'connecting'
  | 'ringing'
  | 'connected'
  | 'on-hold'
  | 'complete'
  | 'failed'
  | 'completed';

export interface Conference {
  sid: string | null;
  account_sid: string | null;
  friendly_name: string | null;
  status: Open<ConferenceStatus>;
  region?: string | null;
  api_version: string | null;
  uri: string | null;
  date_created?: string | null;
  date_updated?: string | null;
  reason_conference_ended?: Open<
    | 'conference-ended-via-api'
    | 'last-participant-kicked'
    | 'last-participant-left'
    | 'participant-with-end-conference-on-exit-kicked'
    | 'participant-with-end-conference-on-exit-left'
  > | null;
  call_sid_ending_conference?: string | null;
  subresource_uris?: Record<string, string> | null;
  /** VoiceML extension — count of current participants. */
  member_count?: number;
}

export interface ConferenceList extends PageEnvelope {
  conferences: Conference[];
}

export interface Participant {
  call_sid: string | null;
  conference_sid: string | null;
  account_sid: string | null;
  muted: boolean | null;
  hold: boolean | null;
  coaching: boolean | null;
  /** Set when `coaching` is true — the participant this coach can speak to. */
  call_sid_to_coach?: string | null;
  /** Pre-join queue wait in seconds (Twilio string wire shape). */
  queue_time: string | null;
  start_conference_on_enter: boolean | null;
  end_conference_on_exit: boolean | null;
  status: Open<ParticipantStatus>;
  label?: string | null;
  /** @deprecated Not part of the current API response; the server no longer emits it. */
  api_version?: string;
  uri: string | null;
  date_created?: string | null;
  date_updated?: string | null;
}

export interface ParticipantList extends PageEnvelope {
  participants: Participant[];
}

/**
 * Body for `POST /Conferences/{sid}`. `Status=completed` ends the conference; `AnnounceUrl`
 * plays audio or runs TwiML (Play, Say, Pause, Redirect) to the whole conference. Both are
 * optional, so an announcement can be sent without ending the conference.
 */
export interface UpdateConferenceRequest {
  Status?: 'completed';
  AnnounceUrl?: string;
  AnnounceMethod?: HttpMethod;
}

/**
 * @deprecated Use {@link UpdateConferenceRequest}; `Status` is no longer required.
 */
export type EndConferenceRequest = UpdateConferenceRequest;

/** Body for `POST /Conferences/{sid}/Participants/{callSid}`. */
export interface UpdateParticipantRequest {
  Muted?: boolean;
  Hold?: boolean;
  /** Played or run (TwiML with Play, Say, Pause or Redirect) while the participant is on hold. */
  HoldUrl?: string;
  /** Defaults to `GET`. */
  HoldMethod?: HttpMethod;
  /**
   * Played or run to the participant. Refused before the conference starts and while the
   * participant is on hold.
   */
  AnnounceUrl?: string;
  AnnounceMethod?: HttpMethod;
  /** Play a beep to the conference when the participant leaves. */
  BeepOnExit?: boolean;
  /** End the conference when the participant leaves. */
  EndConferenceOnExit?: boolean;
  CallSidToCoach?: string;
  Coaching?: boolean;
}

/** Body for `POST /Conferences/{sid}/Participants`. `From` and `To` are required. */
export interface CreateParticipantRequest {
  From: string;
  To: string;
  Byoc?: string;
  Label?: string;
  Muted?: boolean;
  StartConferenceOnEnter?: boolean;
  EndConferenceOnExit?: boolean;
  Timeout?: number;
  CallSidToCoach?: string;
  ClientNotificationUrl?: string;
  Coaching?: boolean;
  TimeLimit?: number;
  StatusCallback?: string;
  StatusCallbackMethod?: HttpMethod;
  /** Lifecycle events to report. Repeatable: rendered as multiple form params. */
  StatusCallbackEvent?: CallStatusCallbackEvent[];
  /** Participant's conference lifecycle webhook. */
  ConferenceStatusCallback?: string;
  ConferenceStatusCallbackMethod?: HttpMethod;
  /** Space- or comma-separated conference event filter (default `start end`). */
  ConferenceStatusCallbackEvent?: string;
  /** `true`, `false`, `onEnter` or `onExit` (default `true`). */
  Beep?: Open<'true' | 'false' | 'onEnter' | 'onExit'>;
  /** Played (audio) or run (TwiML) while the conference waits to start; empty plays nothing. */
  WaitUrl?: string;
  WaitMethod?: HttpMethod;
  /** Maximum participants (2-250); applies when this participant creates the conference. */
  MaxParticipants?: number;
  /** Record the participant's call. */
  Record?: boolean;
  /** `mono` or `dual` (default `mono`). */
  RecordingChannels?: Open<'mono' | 'dual'>;
  /** `inbound`, `outbound` or `both` (default `both`). */
  RecordingTrack?: Open<'inbound' | 'outbound' | 'both'>;
  RecordingStatusCallback?: string;
  RecordingStatusCallbackMethod?: HttpMethod;
  /** `trim-silence` or `do-not-trim` for the participant recording. */
  Trim?: Open<'trim-silence' | 'do-not-trim'>;
  /** `true`, `false`, `record-from-start` or `do-not-record`. */
  ConferenceRecord?: Open<'true' | 'false' | 'record-from-start' | 'do-not-record'>;
  /** `trim-silence` or `do-not-trim` for the conference recording. */
  ConferenceTrim?: Open<'trim-silence' | 'do-not-trim'>;
  ConferenceRecordingStatusCallback?: string;
  ConferenceRecordingStatusCallbackMethod?: HttpMethod;
  /** `in-progress`, `completed`, `failed`, `absent`. Repeatable: rendered as multiple form params. */
  ConferenceRecordingStatusCallbackEvent?: Array<
    Open<'in-progress' | 'completed' | 'failed' | 'absent'>
  >;
  /** `Enable` or `DetectMessageEnd`. Detection on a participant is always asynchronous. */
  MachineDetection?: Open<'Enable' | 'DetectMessageEnd'>;
  /** Seconds to attempt detection before answering `unknown` (default 30). */
  MachineDetectionTimeout?: number;
  /** Milliseconds (1000-6000, default 2400). */
  MachineDetectionSpeechThreshold?: number;
  /** Milliseconds (500-5000, default 1200). */
  MachineDetectionSpeechEndThreshold?: number;
  /** Milliseconds (2000-10000, default 5000). */
  MachineDetectionSilenceTimeout?: number;
  /** Requested with the participant's `AnsweredBy` verdict. */
  AmdStatusCallback?: string;
  AmdStatusCallbackMethod?: HttpMethod;
}

export interface ListConferencesParams {
  FriendlyName?: string;
  Status?: ConferenceStatus;
  /** Twilio wire name: `DateCreated` (full UTC day). */
  dateCreated?: string | Date;
  /** Twilio wire name: `DateCreated<`. */
  dateCreatedLt?: string | Date;
  /** Twilio wire name: `DateCreated>`. */
  dateCreatedGt?: string | Date;
  /** Twilio wire name: `DateUpdated` (full UTC day). */
  dateUpdated?: string | Date;
  /** Twilio wire name: `DateUpdated<`. */
  dateUpdatedLt?: string | Date;
  /** Twilio wire name: `DateUpdated>`. */
  dateUpdatedGt?: string | Date;
  Page?: number;
  PageSize?: number;
  PageToken?: string;
}

export interface ListParticipantsParams {
  Muted?: boolean;
  Hold?: boolean;
  Coaching?: boolean;
  Page?: number;
  PageSize?: number;
  PageToken?: string;
}
