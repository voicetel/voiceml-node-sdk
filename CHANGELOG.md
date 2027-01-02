# Changelog

All notable changes to `@voicetel.com/voiceml` are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- Update development dependencies to `globals` 17.15.1 and
  `typescript-eslint` 8.77.0. TypeScript remains on the compatible 6.0 line until
  the linter supports TypeScript 7.
- Run lint and package checks on Node 26, and test on Node 20, 22, 24, and 26.

## [0.9.25] - 2027-01-02

This source-only update includes the canonical 0.9.25 API changes.

### Changed

- Made `ConversationsV1ServiceWebhookConfiguration.method` nullable in the response model and
  vendored schema, with the canonical `GET`, `POST` and `null` enum values; update request
  methods remain `GET` / `POST`.
- Synchronized the vendored public OpenAPI fixture with canonical 0.9.25
  (canonical JSON SHA-256 `39ff1d105e50da0d04ead719b9fb1c06e90fe6fb63c8c2287df3b3fff280881e`;
  canonical YAML SHA-256 `891d787202e4bfec363cc5353dc397c304063b9d56ad7afdcfd72d9721fc02b1`;
  vendored fixture SHA-256 `8bbf111270a6b96bef207a575af55cb628ae8202ba4e83ef6baa8f373e0970fc`),
  covering 207 paths and 366 operations. The two secret diagnostic provider reads and the
  pre-existing SIP Domain update `DomainName` parameter remain explicit contract-test exceptions;
  no runtime operations or behavior changed.

## [0.9.24] - 2027-01-01

This source-only update includes the canonical 0.9.24 API changes.

### Changed

- Corrected the Balance response descriptions to describe live carrier-billing values and the
  `0.00` / `USD` fallback behavior.
- Synchronized the vendored public OpenAPI fixture with canonical 0.9.24
  (canonical JSON SHA-256 `1b13ef740d5339fbc88f347c3b9e45e3645651fa9f03b093f019736fdc95472d`;
  canonical YAML SHA-256 `aef2d9858456381e726ab8d5f24386ab0671039efdc06a263770b272042bbe9b`;
  vendored fixture SHA-256 `631a020674312d4bbea913a4deee2c268c16b4596fa13691756e5877dc30e2ec`),
  covering 207 paths and 366 operations. The two secret diagnostic provider reads and the
  pre-existing SIP Domain update `DomainName` parameter remain explicit contract-test exceptions;
  no runtime operations, request/response models or behavior changed.

## [0.9.22] - 2026-12-26

This release includes the canonical 0.9.22 API changes.

### Added

- **SIP Domain MessageWaiting** — `fetchMessageWaiting`, `updateMessageWaiting` and
  `deleteMessageWaiting` on `client.sip.domains` plus `SipMessageWaiting` and
  `UpdateSipMessageWaitingRequest` models for
  `/2010-04-01/Accounts/{AccountSid}/SIP/Domains/{DomainSid}/MessageWaiting/{Username}.json`
  (`sip_message_waiting.fetch`, `sip_message_waiting.update`,
  `sip_message_waiting.delete`). POST takes optional `NewMessages`/`OldMessages`
  form counts (0-99999; at least one).

### Changed

- Synchronized the vendored public OpenAPI fixture with canonical 0.9.22
  (canonical snapshot SHA-256 `3c3a1f2c93ff9c1ac8c3fd2fec95cdf1da0bf1ed0627dbb9bba347ac02886266`;
  vendored fixture SHA-256 `2475aaa684b36d134e0a7fec817b881ef3a1d55ff48561fa0ebdf1d6db12624b`),
  covering 205 paths and 364 operations.

## [0.9.21] - 2026-12-25

This release includes the canonical 0.9.21 API changes.

### Added

- **Voice v2 Recording Configurations** — `voiceV2RecordingConfigurations` on `Client`
  (`create`, `fetch`, `list`, `update`, `delete`) for `/v2/Configurations/Recording`
  and `/v2/Configurations/Recording/{IdOrUniqueName}` (`voice.v2.recordingConfigurations.*`)
  on the default host with JSON bodies and `{content, meta}` list pages.

### Changed

- Synchronized the vendored public OpenAPI fixture with canonical 0.9.21
  (canonical snapshot SHA-256 `08a01232fad6d3ee6d64f2e942b57b9b8e1de25ea8f6cac6e9dbee6640c07018`;
  vendored fixture SHA-256 `dc90b51a09f7e524ef03901327b356a29221bc6bad7427c14e0e2e88228a5c69`),
  covering 204 paths and 361 operations.

## [0.9.20] - 2026-12-24

This release includes the canonical 0.9.20 API changes.

### Added

- **SIP credential provisioning-code revocation (VoiceML extension)** —
  `sip.credentialLists.credentials(listSid).deleteProvisionCode(credentialSid, provisionCodeSid)`
  revokes one activation grant. The request sends no body and resolves when the
  API answers 204; canonical API errors retain their existing SDK mappings.

### Changed

- Synchronized the vendored public OpenAPI fixture with canonical 0.9.20
  (canonical snapshot SHA-256 `7f67ea08224056f2c0c42935ed27a88c308690185a56cbe253c75d6408599dda`;
  vendored fixture SHA-256 `d1db8af1c775f0d4820dc42275024baf17533f60e616cb04aa92a5752fbf0260`),
  covering 202 paths and 356 operations. The idempotency-enabled operation count remains 55.

## [0.9.19] - 2026-12-23

This release includes the canonical 0.9.19 API changes.

### Changed

- Service-scoped Bindings list now accepts repeatable `BindingType` and `Identity`
  query parameters, encoded as repeated form fields.
- Conversations error and 202 responses are documented more precisely.
- Synchronized the vendored public OpenAPI fixture with canonical 0.9.19
  (canonical snapshot SHA-256 `a6522c9861e87cfa445d066b4669bf15bcba15aa58a0580cdf0ec21740771406`;
  vendored fixture SHA-256 `c205ab88f6a5c0c87e91be1a92cfa1873145963c22f244277c674f076030ea00`),
  covering 201 paths and 355 operations.

## [0.9.18] - 2026-12-23

This release includes the canonical 0.9.18 API changes.

### Changed

- Messaging Service `inbound_request_url`, `fallback_url`, and `status_callback`
  are nullable until a request names them.
- Messaging Service responses now include `links` and
  `us_app_to_person_registered`.
- Synchronized the vendored public OpenAPI fixture with canonical 0.9.18
  (canonical snapshot SHA-256 `fc6d20a8236c8d7811d8d9248cab55c6265654582e135c7bdc02adbe6cd5a47c`;
  vendored fixture SHA-256 `ef341c7028efe37568ae24e171aec9a6c1df06e9ef29768dad10357c26084eb1`),
  covering 201 paths and 355 operations.

## [0.9.17] - 2026-12-22

Built against canonical OpenAPI 0.9.17 (201 paths, 355 operations).

### Changed

- Archive deletion (`DELETE /v1/Archives/{Date}/Calls/{Sid}`) is documented as
  asynchronous: a 204 acknowledges the deletion and the archive files are
  rewritten asynchronously. The operation also documents a 503 response when
  archive deletion is not configured on the deployment.
- `GET /v1/Exports/Calls/Days` documents a 404 response when the deployment has
  no exported-day store.

## [0.9.16] - 2026-12-22

This release includes the canonical 0.9.14, 0.9.15 and 0.9.16 API changes.

### Added

- Account- and service-scoped Conversation Message Channel Metadata fetches through
  `conversations.messages(conversationSid).channelMetadata(messageSid).fetch()` and the
  equivalent service-scoped messages surface. Both return the new
  `ConversationsV1ConversationMessageChannelMetadata` model.
- Service-scoped User Conversation `fetch`, `update` and `delete` under
  `services(chatServiceSid).users(userSid).conversations`. Updates accept
  `LastReadMessageIndex`, `LastReadTimestamp` and `NotificationLevel`; added the
  `UpdateConversationsV1ServiceUserConversationRequest` model.
- `Configuration.Filters`, `Configuration.Triggers` and `Configuration.ReplayAfter`
  on account- and service-scoped Conversation Webhook create and update. Filters and
  triggers are encoded as repeated dotted form fields.

### Changed

- Account- and service-scoped Conversation Message Receipt `status` is nullable. Response
  enums remain open to future server values.
- `ConversationsV1ConfigAddressList.addresses` is renamed to
  `address_configurations`, matching the required response array in the spec.
- The VoiceML provisioning-code extension now documents the valid `AB23-CDEF` example,
  its four-character groups pattern, and an exact code length of nine.
- The vendored OpenAPI fixture is refreshed to canonical spec 0.9.16
  (canonical snapshot SHA-256 `7c12f4e936b6905174dfcddd998a8d61d9882e025eb0220715269d88f8e8eff1`;
  vendored fixture SHA-256 `83f186d65a77fd566070c725fceb89ac23855bd47ebb48d4918a760928cefd2e`
  after the established public base-URL substitution), covering 201 paths and
  355 operations. The idempotency-enabled operation count remains 55.

## [0.9.13] - 2026-12-22

### Added

- **SIP credential provisioning codes (VoiceML extension)** —
  `sip.credentialLists.credentials(listSid).provisionCode(credentialSid, { Domain })`
  mints a single-use, 30-day device provisioning activation code. `Domain` accepts
  a bare provisioning label or a full `<label>.vml.voice.tel` name, and the optional
  final `{ idempotencyKey }` argument sends `Idempotency-Key`. Added the
  `SipProvisionCode` and `CreateSipProvisionCodeRequest` models.

### Changed

- The vendored OpenAPI fixture is refreshed to canonical spec 0.9.13
  (canonical snapshot SHA-256 `ea1344b9994190cd4c3047341c7a217283b16978b6412d8f56030abd24395612`;
  vendored fixture SHA-256 `79b6c6271105f9f098c0a331694043863eadebcf0de548618be04c15b71aba82`
  after the established public base-URL substitution), covering 198 paths and
  350 operations.

## [0.9.12] - 2026-12-21

### Added

- **Archived Calls** — `voiceV1.archivedCalls.delete(date, sid)` for
  `DELETE /v1/Archives/{Date}/Calls/{Sid}`. Unknown calls and repeated deletion are
  idempotent; the live Voice API call record is not deleted.
- **Calls Day exports** — `voiceV1.exportDays.list()` and
  `voiceV1.exportDays.fetch(day)` for listing and downloading Calls Day files.

### Changed

- The vendored OpenAPI fixture is refreshed to canonical spec 0.9.12.

## [0.9.11] - 2026-12-21

### Added

- **Calls** — `UpdateCallRequest.TimeLimit` for `calls.update()`.
- **Participants** — `CreateParticipantRequest.Byoc` for conference participant create.

### Changed

- The vendored OpenAPI fixture is refreshed to canonical spec 0.9.11 (including
  the 0.9.10 Message Feedback contract update).
- **Messages** — `CreateMessageFeedbackRequest.Outcome` is now required; an omitted
  or invalid outcome is rejected by the API (400/70002 or 400/20001), and an
  unknown message is 400/code 0. `messages.createFeedback()` now requires the
  body argument.

## [0.9.9] - 2026-12-20

### Added

- **Recordings** — `StartRecordingRequest.Trim` (REST call recording create) accepts
  `trim-silence` to trim leading and trailing silence from the finished recording, or
  `do-not-trim` (the REST default, unlike the `<Record>` verb) to leave it untouched. Any
  other value trims nothing, matching live Twilio.

### Changed

- The vendored OpenAPI fixture is refreshed to canonical spec 0.9.9.

## [0.9.8] - 2026-12-20

0.9.7 was never published. Its changes are included here.

### Added

- **Idempotency keys** — the 54 POST operations that accept the optional `Idempotency-Key`
  header (every `/2010-04-01` POST except the SIP Domain recording settings update) take a
  trailing `{ idempotencyKey }` argument (`IdempotencyOptions`). An empty key raises
  `ConfigurationError`. The Payments `IdempotencyKey` form field is unchanged.
- **Conferences** — `conferences.update()` takes `UpdateConferenceRequest` with
  `AnnounceUrl` / `AnnounceMethod`. `Status` is now optional, so you can announce without
  ending the conference. `end()` still sends `Status=completed`, and `EndConferenceRequest`
  remains as a deprecated alias.
- **Participants** — `createParticipant` accepts `Beep`, `WaitUrl` / `WaitMethod`,
  `MaxParticipants`, the participant recording fields (`Record`, `RecordingChannels`,
  `RecordingTrack`, `RecordingStatusCallback*`, `Trim`), the conference recording fields
  (`ConferenceRecord`, `ConferenceTrim`, `ConferenceRecordingStatusCallback*`), and answering
  machine detection (`MachineDetection*`, `AmdStatusCallback*`). `updateParticipant` accepts
  `HoldUrl` / `HoldMethod`, `AnnounceUrl` / `AnnounceMethod`, `BeepOnExit` and
  `EndConferenceOnExit`.
- **Incoming phone numbers** — `VoiceCallerIdLookup` on create and update. The typed creates
  (`createLocal`, `createMobile`, `createTollFree`) take the same body as `create`, including
  the SMS, fallback, application and status-callback fields.
- **Accounts** — `UpdateAccountRequest.RetentionBackupEnabled` (VoiceML extension).
- **Messaging Services** — `AdvancedOptOut` on create and update (VoiceML extension).
- **Recordings** — `getAudio(sid, { RequestedChannels })` selects the dual-channel file (`2`)
  or a mono downmix (`1`).
- **Lists** — `Page` and `PageToken` on the Monitor Alerts, Voice v1, Pricing v1/v2 and
  Conversations v1 lists. `monitorAlerts.iterate()` now follows continuation links.
- **Models** — `NotificationFetch` (returned by `notifications.get` and
  `calls.getNotification`, adding `request_variables`, `response_body` and
  `response_headers`), `Application.public_application_connect_enabled`, and a typed
  `SipRegistrationActiveCall`.

### Changed

- The vendored OpenAPI fixture is refreshed to canonical spec 0.9.8.
- **Pricing** — `PricingPhoneNumberCountry.phone_number_prices` is nullable. The server answers an
  `IsoCountry` without data with an all-null body.
- **Queues** — `MaxSize` and `max_size` docs say the default is 1000 and the maximum 5000.
- **Usage records** — response categories and list-filter `Category` values accept arbitrary
  strings, including `calleridlookups` and `sms-inbound-shortcode`. `UsageCategory` remains
  exported as the known-literal compatibility alias.

## [0.9.6] - 2026-12-19

### Added

- **Browser distribution** — every release ships a self-contained browser bundle at
  `dist/browser/voiceml.global.js` and `dist/browser/voiceml.global.min.js`, exposing the SDK
  as a `window.VoiceML` global so it can be loaded from a `<script>` tag via jsDelivr or unpkg
  without a bundler. The package's `unpkg` and `jsdelivr` fields point at the minified bundle.
- **GitHub Packages** — the publish workflow now also mirrors each release to GitHub Packages
  as `@voicetel/voiceml` on `npm.pkg.github.com`.

## [0.9.5] - 2026-10-21

### Added

- **Calls** — `CreateCallRequest` (`POST …/Calls.json`) accepts `TimeLimit`,
  the maximum call duration in seconds. An explicit `0` or a value above
  `14400` is rejected (error 13216); a negative value disables the limit.
  Omitted, the 4-hour default cap applies.
- **Conferences** — `CreateParticipantRequest`
  (`POST …/Conferences/{ConferenceSid}/Participants.json`) accepts
  `ConferenceStatusCallback`, `ConferenceStatusCallbackMethod` and
  `ConferenceStatusCallbackEvent`: the participant's conference lifecycle
  webhook, its HTTP method (`GET`/`POST`, default `POST`) and the event
  filter (default `start end`).
- **Conference recordings** — `UpdateConferenceRecordingRequest`
  (`POST …/Conferences/{ConferenceSid}/Recordings/{Sid}.json`) accepts
  `PauseBehavior`: with `Status=paused`, `skip` leaves the paused span out
  of the recording while `silence` (the default) keeps it as silence.
  Mirrors the call recording update.
- **Applications** — create and update (`POST …/Applications.json`,
  `POST …/Applications/{Sid}.json`) accept `SmsUrl` / `SmsMethod` and
  `SmsFallbackUrl` / `SmsFallbackMethod` (the inbound-SMS webhook and its
  fallback) plus `PublicApplicationConnectEnabled`.
- **Messages** — `CreateMessageRequest` (`POST …/Messages.json`) accepts
  `SendAt` (a `Date`, sent as ISO-8601 UTC) and `ScheduleType` (`'fixed'`
  is the only supported value) to schedule a message for future delivery.
  Both require `MessagingServiceSid` server-side.
- **Call transcriptions** — `StartTranscriptionRequest`
  (`POST …/Calls/{CallSid}/Transcriptions.json`) accepts `SpeechModel`
  (engine-specific model hint, e.g. Deepgram's `nova-3`),
  `EnableAutomaticPunctuation` and `IntelligenceService` (accepted for
  compatibility; a set value logs a 32655 Notification and the
  transcription proceeds).
- The vendored OpenAPI fixture behind the contract tests is refreshed to
  spec 0.9.4.

### Changed

- **Call transcriptions** — `StartTranscriptionRequest.StatusCallback` is
  renamed `StatusCallbackUrl`. The old wire name was never applied
  server-side; `StatusCallbackMethod` and `StatusCallbackEvents` are
  unchanged.

## [0.9.4] - 2026-10-21

### Added

- **Incoming phone numbers** — `CreateIncomingPhoneNumberRequest` and
  `UpdateIncomingPhoneNumberRequest` (create / update on
  `…/IncomingPhoneNumbers.json`) accept `VoiceApplicationSid` (binds inbound
  calls to an Application; it wins over the `Voice*` URLs), `StatusCallback`
  and `StatusCallbackMethod` (number-level lifecycle webhook for inbound
  calls).
- **Outgoing caller IDs** — `CreateOutgoingCallerIdRequest`
  (`POST …/OutgoingCallerIds.json` verification) accepts `CallDelay` (seconds
  to wait before placing the verification call, 0–60), `Extension` (digits to
  dial after the verification call connects), `StatusCallback` and
  `StatusCallbackMethod` (verification-call status updates).
- The vendored OpenAPI fixture behind the contract tests is refreshed to spec
  0.9.3.

## [0.9.3] - 2026-10-18

### Breaking changes

- **Removed six methods for endpoints the API no longer serves.** The server answers these with
  HTTP 405 / code 20004:
  - `calls.listStreams()` — `GET /2010-04-01/Accounts/{AccountSid}/Calls/{CallSid}/Streams.json`
  - `calls.getStream()` — `GET /2010-04-01/Accounts/{AccountSid}/Calls/{CallSid}/Streams/{Sid}.json`
  - `calls.listSiprec()` — `GET /2010-04-01/Accounts/{AccountSid}/Calls/{CallSid}/Siprec.json`
  - `calls.getSiprec()` — `GET /2010-04-01/Accounts/{AccountSid}/Calls/{CallSid}/Siprec/{Sid}.json`
  - `calls.listTranscriptions()` — `GET /2010-04-01/Accounts/{AccountSid}/Calls/{CallSid}/Transcriptions.json`
  - `calls.getTranscription()` — `GET /2010-04-01/Accounts/{AccountSid}/Calls/{CallSid}/Transcriptions/{Sid}.json`

  The start / stop methods (`startStream`, `stopStream`, `startSiprec`, `stopSiprec`,
  `startTranscription`, `stopTranscription`) are unchanged. The `StreamList` and `SiprecList`
  types are removed, and `TranscriptionList` now describes the recording-transcription lists
  (`GET …/Transcriptions.json`, `GET …/Recordings/{RecordingSid}/Transcriptions.json`).
- **`iterate()` follows `next_page_uri`.** It no longer increments `Page`; it requests the
  server's `next_page_uri` verbatim (which carries the `PageToken`) and stops when it is null,
  empty or absent. Iteration is lazy and stops requesting pages when the loop exits.
- **List envelopes no longer declare `total` or `num_pages`** (the API stopped sending them).
  They now declare `start`, `end`, `first_page_uri`, `previous_page_uri` and `next_page_uri`.
  `RecordingList` now requires `page` / `page_size` like the other envelopes.
- **`GET /2010-04-01/Accounts/{AccountSid}/Calls.json`:** `calls.list()` / `calls.iterate()` no
  longer accept `startTimeGte` / `startTimeLte` (sent as the non-spec `StartTime>=` /
  `StartTime<=`). Use `startTimeGt` / `startTimeLt` (`StartTime>` / `StartTime<`).
- **`POST …/IncomingPhoneNumbers/Local.json`, `…/Mobile.json`, `…/TollFree.json`:**
  `createLocal()` / `createMobile()` / `createTollFree()` take the new
  `CreateTypedIncomingPhoneNumberRequest` (`PhoneNumber`, `VoiceUrl`, `VoiceMethod`); they no
  longer accept `VoiceFallbackUrl` / `VoiceFallbackMethod`, which those endpoints do not define.
- **`POST …/Calls/{CallSid}/UserDefinedMessages.json`:** `calls.sendUserDefinedMessage(callSid)`
  no longer takes a payload argument (the endpoint defines no body).
- **`POST …/Calls/{CallSid}/Recordings/{Sid}.json`** takes `UpdateCallRecordingRequest`
  (`Status`, `PauseBehavior`); **`POST …/Conferences/{ConferenceSid}/Recordings/{Sid}.json`**
  takes `UpdateConferenceRecordingRequest` (`Status`). `UpdateRecordingRequest` remains as a
  deprecated alias of the latter.
- **`POST …/Calls/{CallSid}/Payments/{Sid}.json`:** `PaymentCapture` no longer includes the four
  `*-matcher` values the API does not accept.
- **`POST …/Messages.json`:** `CreateMessageRequest` requires `Body` or a non-empty `MediaUrl`
  (it is now a union type; `Body` alone remains valid).
- **Assistants v1 list parameters:** `GET /v1/Assistants/{id}/Tools`, `/v1/Assistants/{id}/Knowledge`,
  `/v1/Assistants/{id}/Feedbacks`, `/v1/Knowledge/{id}/Chunks`, `/v1/Sessions` and
  `/v1/Sessions/{id}/Messages` accept only `PageSize` (`ListAssistantsV1PageParams` lost `Page`
  and `PageToken`). `GET /v1/Assistants` takes the new `ListAssistantsV1AssistantsParams`.
- **Stricter request types.** List-parameter interfaces lost their `[key: string]: unknown` index
  signatures, so a misspelt key is a compile error. HTTP-method fields on SIP domain create /
  update (`VoiceMethod`, `VoiceFallbackMethod`, `VoiceStatusCallbackMethod`) and on
  `conferences.createParticipant` (`StatusCallbackMethod`) are typed `'GET' | 'POST'`.
  `RequestOptions.params` is typed `object`.
- **Event-mask request parameters are enum arrays.** The spec types them as list-valued form
  parameters, so `StatusCallbackEvent` (`CreateCallRequest`, `UpdateCallRequest`,
  `CreateParticipantRequest`, application create / update) is
  `('initiated' | 'ringing' | 'answered' | 'completed')[]` and `RecordingStatusCallbackEvent`
  (`CreateCallRequest`, recording starts) is `('in-progress' | 'completed' | 'absent')[]`,
  sent as repeated form keys.
- **Response models follow the spec's nullability.** Fields the spec marks nullable are typed
  `T | null` and fields the server may omit are optional (e.g. `Call.sid` is `string | null`,
  `IncomingPhoneNumber.capabilities` may be `null`). Response enums are open
  (`Open<'queued' | …>` accepts any string). `HealthStatus.warnings` is optional.
- **Typed notifications and call events.** `calls.getNotification()` and `notifications.get()`
  return `Notification` (was `Record<string, unknown>`); the lists are `NotificationList` and
  `CallEventList` (`NotificationsList` / `EventsList` remain as deprecated aliases).
- **Errors.** `ApiError.code` is `number | null` (was `number | string | null`). Network failures
  and timeouts raise `APIConnectionError` / `APITimeoutError` (both `ApiError` subclasses with
  `statusCode: 0` and the runtime error on `cause`) instead of a bare `ApiError`. HTTP 405 raises
  `MethodNotAllowedError`. A 2xx body that is not JSON raises an `ApiError` whose message starts
  "could not decode". `diagnostics.health()` raises `ServerError` on 503 (was a plain `Error`).
- **Retries.** `POST` / `PATCH` are no longer retried on 5xx, read timeouts or connection resets —
  only on 429 and on connection failures where the request never left the client.
- **`Transport.fetchBytes`** takes an options object (`{ path, accept, auth }`) and returns
  `{ status, body, headers, url, redirected }`.
- **Packaging.** `require` now resolves to `dist/cjs/index.js` (real CommonJS) with CommonJS
  declarations; ESM declarations live next to `dist/esm`. The `dist/types/` directory and the
  `dist/cjs/*.cjs` files are gone — deep imports of those paths must switch to the package root.
- **Node.js 20 or later is required** (`engines.node` was `>=18.17`). Node 18 reached end of
  life on 2025-04-30 and the toolchain can no longer test it; CI tests Node 20, 22 and 24.

### Fixed

- `require('@voicetel.com/voiceml')` threw `SyntaxError: Unexpected token 'export'` in every
  published version from 0.7.1 to 0.9.2: the CommonJS build was emitted as ESM. The build now
  produces real CommonJS, and TypeScript projects using `module: node16` with CommonJS resolve
  CommonJS-flavoured declarations.
- `recordings.getAudio()` sent no `Authorization` header, so it always failed with 401. It now
  authenticates to the API host, sends `Accept: audio/*, */*`, uses the client's `fetch`,
  timeout and retry policy, and follows the redirect to archived storage without credentials.
- Iteration could loop forever on Calls and Conferences and failed with 400 on page 2 of
  Messages and Recordings, because `Page` was incremented without the server's `PageToken`.
- `calls.create()`, `messages.create()` and every other `POST` could be replayed on a 5xx or a
  timeout, placing duplicate calls or sending duplicate messages.
- `timeoutMs` now covers reading the response body; a stalled body no longer hangs forever.
- `Retry-After` given as an HTTP date was ignored, and long values blocked for their full length.
  Both forms are parsed; waits over 60 s raise immediately with `error.retryAfter` set. Backoff
  uses full jitter. Discarded retry responses are drained.
- `client.diagnostics` used the global `fetch` with no timeout and ignored an injected `fetch`;
  it now goes through the client's transport (never with credentials).
- Caller-supplied path segments were interpolated raw: a `/`, `?` or `#` in an id could retarget
  the request. Every segment is now percent-encoded (RFC 3986 unreserved characters only), and
  empty / `.` / `..` segments are rejected.
- The `.json` suffix is derived from the route, so an id such as `Twilio.CURRENT` keeps it.
- `Date` values were serialised as local-time strings and plain objects as `[object Object]`.
  Dates are now ISO-8601 UTC (or the UTC day for date-only filters); objects are rejected, except
  the JSON-typed `Attributes`, `Parameter` and `Participant` fields, which are sent as compact
  JSON.
- Programming errors thrown by an injected `fetch` are no longer retried or re-wrapped.

### Added

- 40 operations, bringing coverage to all 333 operations in the published spec:
  - `accounts.fetch()` / `accounts.update()` (a concurrent update raises `ConflictError`),
    `balance.fetch()`
  - `outgoingCallerIds.list()` / `iterate()` / `create()` / `get()` / `update()` / `delete()`
  - `messages.listMedia()` / `getMedia()` / `deleteMedia()`
  - `exports.list()` / `exports.download(date)`
  - `transcriptions.list()` / `iterate()` / `get()` / `delete()`, and
    `recordings.listTranscriptions()` / `getTranscription()` / `deleteTranscription()`
  - `conferences.startRecording()`
  - `diagnostics.openapiYaml()` / `openapiYml()`
  - `usageRecords.list()` / `iterate()` and the `listAllTime`, `listDaily`, `listLastMonth`,
    `listMonthly`, `listThisMonth`, `listToday`, `listYearly`, `listYesterday` windows
  - `sip.registrations.list()` / `iterate()`
  - `messagingV1.services.phoneNumbers(serviceSid).list()` / `create()` / `fetch()` / `delete()`
    (on the Messaging host)
  - `monitorAlerts.list()` / `iterate()` / `fetch()` — `GET /v1/Alerts` and
    `GET /v1/Alerts/{Sid}` on the default host, with `LogLevel` / `StartDate` / `EndDate` /
    `PageSize` filters and the standard `meta` envelope
  - `messages.createFeedback(messageSid, { Outcome })` —
    `POST …/Messages/{Sid}/Feedback.json`
  - `accounts.rotateKey()` — `POST …/Accounts/{AccountSid}/RotateKey.json`; a 409 surfaces as
    `ConflictError`
- Webhook signature validation: `validateRequest()`, `RequestValidator` and `computeSignature()`.
- `client.nextPage(page)` and `client.paginate(page)` for every list (including `/v1` lists,
  whose `meta.next_page_url` is only followed on the configured product host), and `iterate()`
  on applications, incoming phone numbers, notifications and the new list resources.
- `messages.create()`: `MediaUrl` (MMS, sent as repeated keys), `ValidityPeriod`,
  `StatusCallbackMethod`.
- Incoming phone numbers: `SmsUrl`, `SmsMethod`, `SmsFallbackUrl`, `SmsFallbackMethod`,
  `SmsApplicationSid` on create / update, and `FriendlyName` / `Beta` / `Origin` list filters.
- Applications: `MessageStatusCallback`, `SmsStatusCallback`. Call recordings: `RecordingTrack`,
  `PauseBehavior`. SIP lists: `FriendlyName` filter. Conference recording list: `DateCreated`
  filters.
- Response fields: Application `sms_url` / `sms_method` / `sms_fallback_url` /
  `sms_fallback_method` / `message_status_callback` / `sms_status_callback`, IncomingPhoneNumber
  `subresource_uris` and the new `emergency_address_status` values, Recording `track`,
  MessagingService `advanced_opt_out`.
- `APIConnectionError`, `APITimeoutError`, `MethodNotAllowedError`, `PaginationError`, and
  `ApiError.retryAfter`.
- A client constructed without credentials can call `client.diagnostics.*`; any other call
  raises `ConfigurationError` before sending a request.
- Date filters accept `Date` objects. `RecordingAudio.redirected`.

### Security

- The API key no longer appears in `console.log`, `util.inspect` or `JSON.stringify` output of a
  `Client`, its resources or its `Transport`: credentials live in ES private fields and the
  objects print `[redacted]`.
- The `api_key` returned by `accounts.rotateKey()` is readable through direct property access
  but non-enumerable on the response object, so it never appears in default `console.log`,
  `util.inspect` or `JSON.stringify` output either.
- Binary downloads strip `Authorization` whenever the scheme, host or port changes and refuse
  `https` → `http` redirects; pagination links are only followed on the configured product host.
- Webhook signatures can be verified in constant time with `validateRequest()`.
- Development dependencies updated within their major versions; `npm audit` reports no
  advisories.

### Docs

- README rewritten: accurate operation count (333 of 333), field names (`from`, `to`),
  authentication (VoiceML AccountSid + API key; Twilio-issued credentials do not work), retry,
  `Retry-After`, timeout and pagination behaviour, webhook validation, diagnostics without
  credentials, key rotation, and a complete resource table. Every TypeScript example is
  type-checked by the test suite.
- `SECURITY.md` lists 0.9.x as supported and describes the retry and redirect policy.
- The npm `homepage` points at the API documentation.
- Example phone numbers use the reserved `+1 415 555 01xx` range.

### Build

- CI runs lint, type-check, the test suite on Node 20, 22 and 24, and a packed-tarball smoke test
  (CommonJS `require`, ESM `import`, TypeScript `node16` in both module modes) with publint and
  are-the-types-wrong. Publishing requires CI to pass and the tag to match the package version.
- A spec-driven contract test exercises every public method against a vendored copy of the
  public OpenAPI document (test-only; not published).
- `package.json` declares `"sideEffects": false`.
