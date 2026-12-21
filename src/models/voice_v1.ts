/**
 * Twilio-compatible Voice v1 resource models.
 *
 * The `/v1/` namespace sits outside the `/2010-04-01/Accounts/.../` prefix —
 * the account is resolved from HTTP Basic auth, ISO-8601 dates, and list
 * responses carry the {@link VoiceV1Meta} envelope (a `meta:` sub-object,
 * unlike the flattened envelope used by the 2010 surface).
 */

import type { Open } from './common.js';

/** Standard list-envelope `meta:` object shared by every Voice v1 list response. */
export interface VoiceV1Meta {
  first_page_url?: string | null;
  next_page_url?: string | null;
  previous_page_url?: string | null;
  url?: string | null;
  page?: number | null;
  page_size?: number | null;
  key?: string | null;
}

// ---------------------------------------------------------------------------
// Export Days — /v1/Exports/Calls/Days
// ---------------------------------------------------------------------------

/** A Calls Day object in Bulk Export. */
export interface VoiceV1ExportDay {
  create_date?: string | null;
  day?: string;
  friendly_name?: string | null;
  redirect_to?: string | null;
  resource_type?: string;
  size?: number;
}

export interface VoiceV1ExportDayList {
  days: VoiceV1ExportDay[];
  meta: VoiceV1Meta;
}

// ---------------------------------------------------------------------------
// IpRecord — /v1/IpRecords
// ---------------------------------------------------------------------------

/** A standalone allowed source IP (`IL…`). */
export interface VoiceV1IpRecord {
  account_sid: string | null;
  sid: string | null;
  friendly_name?: string | null;
  ip_address: string | null;
  cidr_prefix_length: number;
  date_created: string | null;
  date_updated: string | null;
  url: string | null;
}

export interface VoiceV1IpRecordList {
  ip_records: VoiceV1IpRecord[];
  meta: VoiceV1Meta;
}

export interface CreateVoiceV1IpRecordRequest {
  IpAddress: string;
  FriendlyName?: string;
  CidrPrefixLength?: number;
}

export interface UpdateVoiceV1IpRecordRequest {
  FriendlyName?: string;
}

// ---------------------------------------------------------------------------
// SourceIpMapping — /v1/SourceIpMappings
// ---------------------------------------------------------------------------

/** Maps an IpRecord to a SIP Domain (`IB…`). */
export interface VoiceV1SourceIpMapping {
  sid: string | null;
  ip_record_sid: string | null;
  sip_domain_sid: string | null;
  date_created: string | null;
  date_updated: string | null;
  url: string | null;
}

export interface VoiceV1SourceIpMappingList {
  source_ip_mappings: VoiceV1SourceIpMapping[];
  meta: VoiceV1Meta;
}

export interface CreateVoiceV1SourceIpMappingRequest {
  IpRecordSid: string;
  SipDomainSid: string;
}

export interface UpdateVoiceV1SourceIpMappingRequest {
  SipDomainSid: string;
}

// ---------------------------------------------------------------------------
// ByocTrunk — /v1/ByocTrunks
// ---------------------------------------------------------------------------

/** Bring-your-own-carrier trunk (`BY…`). */
export interface VoiceV1ByocTrunk {
  account_sid: string | null;
  sid: string | null;
  friendly_name?: string | null;
  voice_url?: string | null;
  voice_method?: Open<'GET' | 'POST'> | null;
  voice_fallback_url?: string | null;
  voice_fallback_method?: Open<'GET' | 'POST'> | null;
  status_callback_url?: string | null;
  status_callback_method?: Open<'GET' | 'POST'> | null;
  cnam_lookup_enabled?: boolean | null;
  connection_policy_sid?: string | null;
  from_domain_sid?: string | null;
  date_created: string | null;
  date_updated: string | null;
  url: string | null;
}

export interface VoiceV1ByocTrunkList {
  byoc_trunks: VoiceV1ByocTrunk[];
  meta: VoiceV1Meta;
}

export interface CreateVoiceV1ByocTrunkRequest {
  FriendlyName?: string;
  VoiceUrl?: string;
  VoiceMethod?: 'GET' | 'POST';
  VoiceFallbackUrl?: string;
  VoiceFallbackMethod?: 'GET' | 'POST';
  StatusCallbackUrl?: string;
  StatusCallbackMethod?: 'GET' | 'POST';
  CnamLookupEnabled?: boolean;
  ConnectionPolicySid?: string;
  FromDomainSid?: string;
}

export type UpdateVoiceV1ByocTrunkRequest = CreateVoiceV1ByocTrunkRequest;

// ---------------------------------------------------------------------------
// ConnectionPolicy — /v1/ConnectionPolicies
// ---------------------------------------------------------------------------

/** A Voice ConnectionPolicy (`NY…`). */
export interface VoiceV1ConnectionPolicy {
  account_sid: string | null;
  sid: string | null;
  friendly_name?: string | null;
  date_created: string | null;
  date_updated: string | null;
  url: string | null;
  links: Record<string, string> | null;
}

export interface VoiceV1ConnectionPolicyList {
  connection_policies: VoiceV1ConnectionPolicy[];
  meta: VoiceV1Meta;
}

export interface CreateVoiceV1ConnectionPolicyRequest {
  FriendlyName?: string;
}

export interface UpdateVoiceV1ConnectionPolicyRequest {
  FriendlyName?: string;
}

// ---------------------------------------------------------------------------
// ConnectionPolicyTarget — /v1/ConnectionPolicies/{Sid}/Targets
// ---------------------------------------------------------------------------

/** A ConnectionPolicy Target (`NE…`). */
export interface VoiceV1ConnectionPolicyTarget {
  account_sid: string | null;
  connection_policy_sid: string | null;
  sid: string | null;
  friendly_name?: string | null;
  target: string | null;
  priority: number;
  weight: number;
  enabled?: boolean | null;
  date_created: string | null;
  date_updated: string | null;
  url: string | null;
}

export interface VoiceV1ConnectionPolicyTargetList {
  targets: VoiceV1ConnectionPolicyTarget[];
  meta: VoiceV1Meta;
}

export interface CreateVoiceV1ConnectionPolicyTargetRequest {
  Target: string;
  FriendlyName?: string;
  Priority?: number;
  Weight?: number;
  Enabled?: boolean;
}

export interface UpdateVoiceV1ConnectionPolicyTargetRequest {
  FriendlyName?: string;
  Target?: string;
  Priority?: number;
  Weight?: number;
  Enabled?: boolean;
}

// ---------------------------------------------------------------------------
// DialingPermissions Settings — /v1/Settings
// ---------------------------------------------------------------------------

export interface VoiceV1DialingPermissionsSettings {
  dialing_permissions_inheritance: boolean | null;
  url: string | null;
}

export interface UpdateVoiceV1DialingPermissionsSettingsRequest {
  DialingPermissionsInheritance?: boolean;
}

// ---------------------------------------------------------------------------
// DialingPermissions Countries — /v1/DialingPermissions
// ---------------------------------------------------------------------------

export interface VoiceV1DialingPermissionsCountry {
  continent: string | null;
  country_codes: string[] | null;
  high_risk_special_numbers_enabled: boolean | null;
  high_risk_tollfraud_numbers_enabled: boolean | null;
  iso_code: string | null;
  links: Record<string, string> | null;
  low_risk_numbers_enabled: boolean | null;
  name: string | null;
  url: string | null;
}

export interface VoiceV1DialingPermissionsCountryList {
  content: VoiceV1DialingPermissionsCountry[];
  meta: VoiceV1Meta;
}

export interface VoiceV1DialingPermissionsHrsPrefix {
  prefix: string | null;
}

export interface VoiceV1DialingPermissionsHrsPrefixList {
  content: VoiceV1DialingPermissionsHrsPrefix[];
  meta: VoiceV1Meta;
}

export interface VoiceV1DialingPermissionsCountryBulkUpdate {
  update_count: number;
  update_request: string | null;
}

export interface CreateVoiceV1DialingPermissionsBulkCountryUpdateRequest {
  /** JSON array of country flags, encoded as a string on the wire. */
  UpdateRequest: string;
}

export interface ListVoiceV1DialingPermissionsCountriesParams extends ListVoiceV1PageParams {
  IsoCode?: string;
  Continent?: string;
  CountryCode?: string;
  LowRiskNumbersEnabled?: string;
  HighRiskSpecialNumbersEnabled?: string;
  HighRiskTollfraudNumbersEnabled?: string;
}

export type ListVoiceV1DialingPermissionsHrsPrefixesParams = ListVoiceV1PageParams;

// ---------------------------------------------------------------------------
// List-page query params (paginated GETs)
// ---------------------------------------------------------------------------

/** Query params common to every Voice v1 list endpoint. */
export interface ListVoiceV1PageParams {
  PageSize?: number;
  /** Zero-based page number, echoed with the continuation `PageToken`. */
  Page?: number;
  /** Opaque continuation cursor from the previous page's `next_page_url`. */
  PageToken?: string;
}
