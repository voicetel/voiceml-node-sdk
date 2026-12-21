import { dateOnly, encodePathSegment, route } from '../encoding.js';
import type {
  ExportArchive,
  CreateVoiceV1ByocTrunkRequest,
  CreateVoiceV1DialingPermissionsBulkCountryUpdateRequest,
  CreateVoiceV1ConnectionPolicyRequest,
  CreateVoiceV1ConnectionPolicyTargetRequest,
  CreateVoiceV1IpRecordRequest,
  CreateVoiceV1SourceIpMappingRequest,
  ListVoiceV1DialingPermissionsCountriesParams,
  ListVoiceV1DialingPermissionsHrsPrefixesParams,
  ListVoiceV1PageParams,
  UpdateVoiceV1ByocTrunkRequest,
  UpdateVoiceV1ConnectionPolicyRequest,
  UpdateVoiceV1ConnectionPolicyTargetRequest,
  UpdateVoiceV1DialingPermissionsSettingsRequest,
  UpdateVoiceV1IpRecordRequest,
  UpdateVoiceV1SourceIpMappingRequest,
  VoiceV1ByocTrunk,
  VoiceV1ByocTrunkList,
  VoiceV1ConnectionPolicy,
  VoiceV1ConnectionPolicyList,
  VoiceV1ConnectionPolicyTarget,
  VoiceV1ConnectionPolicyTargetList,
  VoiceV1DialingPermissionsCountry,
  VoiceV1DialingPermissionsCountryBulkUpdate,
  VoiceV1DialingPermissionsCountryList,
  VoiceV1DialingPermissionsHrsPrefixList,
  VoiceV1DialingPermissionsSettings,
  VoiceV1ExportDayList,
  VoiceV1IpRecord,
  VoiceV1IpRecordList,
  VoiceV1SourceIpMapping,
  VoiceV1SourceIpMappingList,
} from '../models/index.js';
import type { Transport } from '../transport.js';

/**
 * `client.voiceV1.*` — Twilio-compatible Voice v1 API.
 *
 * The `/v1/` namespace sits outside the `/2010-04-01/Accounts/.../` prefix.
 * The account is resolved from HTTP Basic auth.
 */
export class VoiceV1Resource {
  readonly byocTrunks: VoiceV1ByocTrunksResource;
  /**
   * Callable: `connectionPolicies(sid)` returns a per-policy scope carrying
   * `.targets.*` and fetch/update/delete helpers. Also exposes flat CRUD
   * methods directly: `.list()`, `.create(body)`, `.fetch(sid)`, etc.
   */
  readonly connectionPolicies: VoiceV1ConnectionPoliciesCallable;
  readonly settings: VoiceV1SettingsResource;
  readonly dialingPermissions: VoiceV1DialingPermissionsResource;
  readonly sourceIpMappings: VoiceV1SourceIpMappingsResource;
  readonly ipRecords: VoiceV1IpRecordsResource;
  readonly archivedCalls: VoiceV1ArchivedCallsResource;
  readonly exportDays: VoiceV1ExportDaysResource;

  constructor(transport: Transport) {
    this.byocTrunks = new VoiceV1ByocTrunksResource(transport);
    this.connectionPolicies = makeConnectionPoliciesCallable(transport);
    this.settings = new VoiceV1SettingsResource(transport);
    this.dialingPermissions = new VoiceV1DialingPermissionsResource(transport);
    this.sourceIpMappings = new VoiceV1SourceIpMappingsResource(transport);
    this.ipRecords = new VoiceV1IpRecordsResource(transport);
    this.archivedCalls = new VoiceV1ArchivedCallsResource(transport);
    this.exportDays = new VoiceV1ExportDaysResource(transport);
  }
}

// ---------------------------------------------------------------------------
// IpRecords — /v1/IpRecords
// ---------------------------------------------------------------------------

export class VoiceV1IpRecordsResource {
  private readonly t: Transport;

  constructor(transport: Transport) {
    this.t = transport;
  }

  async list(params: ListVoiceV1PageParams = {}): Promise<VoiceV1IpRecordList> {
    return this.t.request<VoiceV1IpRecordList>({
      method: 'GET',
      path: '/v1/IpRecords',
      params,
    });
  }

  async create(body: CreateVoiceV1IpRecordRequest): Promise<VoiceV1IpRecord> {
    return this.t.request<VoiceV1IpRecord>({
      method: 'POST',
      path: '/v1/IpRecords',
      form: body,
    });
  }

  async fetch(sid: string): Promise<VoiceV1IpRecord> {
    return this.t.request<VoiceV1IpRecord>({
      method: 'GET',
      path: route`/v1/IpRecords/${sid}`,
    });
  }

  async update(sid: string, body: UpdateVoiceV1IpRecordRequest): Promise<VoiceV1IpRecord> {
    return this.t.request<VoiceV1IpRecord>({
      method: 'POST',
      path: route`/v1/IpRecords/${sid}`,
      form: body,
    });
  }

  async delete(sid: string): Promise<void> {
    await this.t.request<void>({
      method: 'DELETE',
      path: route`/v1/IpRecords/${sid}`,
    });
  }
}

// ---------------------------------------------------------------------------
// SourceIpMappings — /v1/SourceIpMappings
// ---------------------------------------------------------------------------

export class VoiceV1SourceIpMappingsResource {
  private readonly t: Transport;

  constructor(transport: Transport) {
    this.t = transport;
  }

  async list(params: ListVoiceV1PageParams = {}): Promise<VoiceV1SourceIpMappingList> {
    return this.t.request<VoiceV1SourceIpMappingList>({
      method: 'GET',
      path: '/v1/SourceIpMappings',
      params,
    });
  }

  async create(body: CreateVoiceV1SourceIpMappingRequest): Promise<VoiceV1SourceIpMapping> {
    return this.t.request<VoiceV1SourceIpMapping>({
      method: 'POST',
      path: '/v1/SourceIpMappings',
      form: body,
    });
  }

  async fetch(sid: string): Promise<VoiceV1SourceIpMapping> {
    return this.t.request<VoiceV1SourceIpMapping>({
      method: 'GET',
      path: route`/v1/SourceIpMappings/${sid}`,
    });
  }

  async update(
    sid: string,
    body: UpdateVoiceV1SourceIpMappingRequest,
  ): Promise<VoiceV1SourceIpMapping> {
    return this.t.request<VoiceV1SourceIpMapping>({
      method: 'POST',
      path: route`/v1/SourceIpMappings/${sid}`,
      form: body,
    });
  }

  async delete(sid: string): Promise<void> {
    await this.t.request<void>({
      method: 'DELETE',
      path: route`/v1/SourceIpMappings/${sid}`,
    });
  }
}

// ---------------------------------------------------------------------------
// ByocTrunks — /v1/ByocTrunks
// ---------------------------------------------------------------------------

export class VoiceV1ByocTrunksResource {
  private readonly t: Transport;

  constructor(transport: Transport) {
    this.t = transport;
  }

  async list(params: ListVoiceV1PageParams = {}): Promise<VoiceV1ByocTrunkList> {
    return this.t.request<VoiceV1ByocTrunkList>({
      method: 'GET',
      path: '/v1/ByocTrunks',
      params,
    });
  }

  async create(body: CreateVoiceV1ByocTrunkRequest): Promise<VoiceV1ByocTrunk> {
    return this.t.request<VoiceV1ByocTrunk>({
      method: 'POST',
      path: '/v1/ByocTrunks',
      form: body,
    });
  }

  async fetch(sid: string): Promise<VoiceV1ByocTrunk> {
    return this.t.request<VoiceV1ByocTrunk>({
      method: 'GET',
      path: route`/v1/ByocTrunks/${sid}`,
    });
  }

  async update(sid: string, body: UpdateVoiceV1ByocTrunkRequest): Promise<VoiceV1ByocTrunk> {
    return this.t.request<VoiceV1ByocTrunk>({
      method: 'POST',
      path: route`/v1/ByocTrunks/${sid}`,
      form: body,
    });
  }

  async delete(sid: string): Promise<void> {
    await this.t.request<void>({
      method: 'DELETE',
      path: route`/v1/ByocTrunks/${sid}`,
    });
  }
}

// ---------------------------------------------------------------------------
// ConnectionPolicies + nested Targets — /v1/ConnectionPolicies[/{Sid}/Targets]
// ---------------------------------------------------------------------------

export class VoiceV1ConnectionPolicyTargetsResource {
  private readonly t: Transport;
  private readonly policySid: string;

  constructor(transport: Transport, policySid: string) {
    this.t = transport;
    this.policySid = policySid;
  }

  private root(tail?: string): string {
    const base = route`/v1/ConnectionPolicies/${this.policySid}/Targets`;
    return tail === undefined ? base : `${base}/${encodePathSegment(tail)}`;
  }

  async list(params: ListVoiceV1PageParams = {}): Promise<VoiceV1ConnectionPolicyTargetList> {
    return this.t.request<VoiceV1ConnectionPolicyTargetList>({
      method: 'GET',
      path: this.root(),
      params,
    });
  }

  async create(
    body: CreateVoiceV1ConnectionPolicyTargetRequest,
  ): Promise<VoiceV1ConnectionPolicyTarget> {
    return this.t.request<VoiceV1ConnectionPolicyTarget>({
      method: 'POST',
      path: this.root(),
      form: body,
    });
  }

  async fetch(targetSid: string): Promise<VoiceV1ConnectionPolicyTarget> {
    return this.t.request<VoiceV1ConnectionPolicyTarget>({
      method: 'GET',
      path: this.root(targetSid),
    });
  }

  async update(
    targetSid: string,
    body: UpdateVoiceV1ConnectionPolicyTargetRequest,
  ): Promise<VoiceV1ConnectionPolicyTarget> {
    return this.t.request<VoiceV1ConnectionPolicyTarget>({
      method: 'POST',
      path: this.root(targetSid),
      form: body,
    });
  }

  async delete(targetSid: string): Promise<void> {
    await this.t.request<void>({
      method: 'DELETE',
      path: this.root(targetSid),
    });
  }
}

/**
 * Per-policy facade returned by `connectionPolicies(sid)`. Exposes the nested
 * `.targets.*` sub-resource plus single-record CRUD helpers scoped to that
 * policy sid.
 */
export class VoiceV1ConnectionPolicyScoped {
  readonly targets: VoiceV1ConnectionPolicyTargetsResource;
  private readonly t: Transport;
  private readonly sid: string;

  constructor(transport: Transport, sid: string) {
    this.t = transport;
    this.sid = sid;
    this.targets = new VoiceV1ConnectionPolicyTargetsResource(transport, sid);
  }

  async fetch(): Promise<VoiceV1ConnectionPolicy> {
    return this.t.request<VoiceV1ConnectionPolicy>({
      method: 'GET',
      path: route`/v1/ConnectionPolicies/${this.sid}`,
    });
  }

  async update(
    body: UpdateVoiceV1ConnectionPolicyRequest,
  ): Promise<VoiceV1ConnectionPolicy> {
    return this.t.request<VoiceV1ConnectionPolicy>({
      method: 'POST',
      path: route`/v1/ConnectionPolicies/${this.sid}`,
      form: body,
    });
  }

  async delete(): Promise<void> {
    await this.t.request<void>({
      method: 'DELETE',
      path: route`/v1/ConnectionPolicies/${this.sid}`,
    });
  }
}

/**
 * The shape of `client.voiceV1.connectionPolicies`:
 *
 * - **Callable**: `connectionPolicies(sid)` returns a {@link VoiceV1ConnectionPolicyScoped}
 *   carrying `.targets.*` + per-policy `.fetch()/.update()/.delete()`.
 * - **Methods**: `.list(params?)` and `.create(body)` for the unscoped collection.
 */
export type VoiceV1ConnectionPoliciesCallable = ((
  sid: string,
) => VoiceV1ConnectionPolicyScoped) & {
  list(params?: ListVoiceV1PageParams): Promise<VoiceV1ConnectionPolicyList>;
  create(
    body: CreateVoiceV1ConnectionPolicyRequest,
  ): Promise<VoiceV1ConnectionPolicy>;
  /** Equivalent to `connectionPolicies(sid).fetch()`. */
  fetch(sid: string): Promise<VoiceV1ConnectionPolicy>;
  /** Equivalent to `connectionPolicies(sid).update(body)`. */
  update(
    sid: string,
    body: UpdateVoiceV1ConnectionPolicyRequest,
  ): Promise<VoiceV1ConnectionPolicy>;
  /** Equivalent to `connectionPolicies(sid).delete()`. */
  delete(sid: string): Promise<void>;
};

function makeConnectionPoliciesCallable(
  transport: Transport,
): VoiceV1ConnectionPoliciesCallable {
  const fn = ((sid: string) =>
    new VoiceV1ConnectionPolicyScoped(transport, sid)) as VoiceV1ConnectionPoliciesCallable;

  fn.list = async (params: ListVoiceV1PageParams = {}) =>
    transport.request<VoiceV1ConnectionPolicyList>({
      method: 'GET',
      path: '/v1/ConnectionPolicies',
      params,
    });

  fn.create = async (body: CreateVoiceV1ConnectionPolicyRequest) =>
    transport.request<VoiceV1ConnectionPolicy>({
      method: 'POST',
      path: '/v1/ConnectionPolicies',
      form: body,
    });

  fn.fetch = async (sid: string) =>
    transport.request<VoiceV1ConnectionPolicy>({
      method: 'GET',
      path: route`/v1/ConnectionPolicies/${sid}`,
    });

  fn.update = async (sid: string, body: UpdateVoiceV1ConnectionPolicyRequest) =>
    transport.request<VoiceV1ConnectionPolicy>({
      method: 'POST',
      path: route`/v1/ConnectionPolicies/${sid}`,
      form: body,
    });

  fn.delete = async (sid: string) => {
    await transport.request<void>({
      method: 'DELETE',
      path: route`/v1/ConnectionPolicies/${sid}`,
    });
  };

  return fn;
}

// ---------------------------------------------------------------------------
// DialingPermissions Countries — /v1/DialingPermissions
// ---------------------------------------------------------------------------

export class VoiceV1DialingPermissionsResource {
  readonly countries: VoiceV1DialingPermissionsCountriesResource;
  readonly bulkCountryUpdates: VoiceV1DialingPermissionsBulkCountryUpdatesResource;

  constructor(transport: Transport) {
    this.countries = new VoiceV1DialingPermissionsCountriesResource(transport);
    this.bulkCountryUpdates = new VoiceV1DialingPermissionsBulkCountryUpdatesResource(transport);
  }
}

export class VoiceV1DialingPermissionsBulkCountryUpdatesResource {
  constructor(private readonly t: Transport) {}

  async create(
    body: CreateVoiceV1DialingPermissionsBulkCountryUpdateRequest,
  ): Promise<VoiceV1DialingPermissionsCountryBulkUpdate> {
    return this.t.request<VoiceV1DialingPermissionsCountryBulkUpdate>({
      method: 'POST',
      path: '/v1/DialingPermissions/BulkCountryUpdates',
      form: body,
    });
  }
}

export class VoiceV1DialingPermissionsCountriesResource {
  constructor(private readonly t: Transport) {}

  async list(
    params: ListVoiceV1DialingPermissionsCountriesParams = {},
  ): Promise<VoiceV1DialingPermissionsCountryList> {
    return this.t.request<VoiceV1DialingPermissionsCountryList>({
      method: 'GET',
      path: '/v1/DialingPermissions/Countries',
      params,
    });
  }

  async fetch(isoCode: string): Promise<VoiceV1DialingPermissionsCountry> {
    return this.t.request<VoiceV1DialingPermissionsCountry>({
      method: 'GET',
      path: route`/v1/DialingPermissions/Countries/${isoCode}`,
    });
  }

  async highRiskSpecialPrefixes(
    isoCode: string,
    params: ListVoiceV1DialingPermissionsHrsPrefixesParams = {},
  ): Promise<VoiceV1DialingPermissionsHrsPrefixList> {
    return this.t.request<VoiceV1DialingPermissionsHrsPrefixList>({
      method: 'GET',
      path: route`/v1/DialingPermissions/Countries/${isoCode}/HighRiskSpecialPrefixes`,
      params,
    });
  }
}

// ---------------------------------------------------------------------------
// DialingPermissions Settings — /v1/Settings
// ---------------------------------------------------------------------------

export class VoiceV1SettingsResource {
  private readonly t: Transport;

  constructor(transport: Transport) {
    this.t = transport;
  }

  async fetch(): Promise<VoiceV1DialingPermissionsSettings> {
    return this.t.request<VoiceV1DialingPermissionsSettings>({
      method: 'GET',
      path: '/v1/Settings',
    });
  }

  async update(
    body: UpdateVoiceV1DialingPermissionsSettingsRequest,
  ): Promise<VoiceV1DialingPermissionsSettings> {
    return this.t.request<VoiceV1DialingPermissionsSettings>({
      method: 'POST',
      path: '/v1/Settings',
      form: body,
    });
  }
}

// ---------------------------------------------------------------------------
// Archived Calls — /v1/Archives/{Date}/Calls/{Sid}
// ---------------------------------------------------------------------------

/** Archived call records in Bulk Export (`VoiceV1ArchivedCall`). */
export class VoiceV1ArchivedCallsResource {
  constructor(private readonly t: Transport) {}

  /**
   * Delete one archived call record. Unknown calls and repeated deletion are idempotent.
   * This does not delete the record from the live Voice API.
   *
   * @param date Call date in UTC (`YYYY-MM-DD`; a `Date` is converted to its UTC day).
   * @param sid Twilio-provided Call SID.
   */
  async delete(date: string | Date, sid: string): Promise<void> {
    const day = dateOnly(date) as string;
    await this.t.request<void>({
      method: 'DELETE',
      path: route`/v1/Archives/${day}/Calls/${sid}`,
    });
  }
}

// ---------------------------------------------------------------------------
// Export Days — /v1/Exports/Calls/Days
// ---------------------------------------------------------------------------

/** Calls Day files in Bulk Export (`VoiceV1ExportDay`). */
export class VoiceV1ExportDaysResource {
  constructor(private readonly t: Transport) {}

  /** List the available Calls Day objects. */
  async list(): Promise<VoiceV1ExportDayList> {
    return this.t.request<VoiceV1ExportDayList>({
      method: 'GET',
      path: '/v1/Exports/Calls/Days',
    });
  }

  /**
   * Fetch one Calls Day file. The API answers with a redirect to a presigned gzip
   * JSON-lines file; the redirect is followed without forwarding credentials to a
   * different host.
   *
   * @param day UTC day of the exported Calls file (`YYYY-MM-DD`; a `Date` is converted
   * to its UTC day).
   */
  async fetch(day: string | Date): Promise<ExportArchive> {
    const date = dateOnly(day) as string;
    const res = await this.t.fetchBytes({
      path: route`/v1/Exports/Calls/Days/${date}`,
      accept: '*/*',
    });
    return {
      date,
      body: res.body,
      contentType: res.headers.get('content-type') ?? 'application/octet-stream',
      redirected: res.redirected,
    };
  }
}
