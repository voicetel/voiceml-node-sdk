/**
 * Voice /v2 Recording Configurations models (/v2/Configurations/Recording).
 * Interface names and property types mirror the canonical component schemas so
 * spec nullability, optionality and open-string enum checks hold.
 */

export interface VoiceV2RecordingStatusCallback {
  events?: string[] | null;
  method?: string | null;
  url?: string | null;
}

export interface VoiceV2RecordingCompositionPolicy {
  channels?: string | null;
  track?: string | null;
  trim?: string | null;
}

export interface VoiceV2RecordingFeature {
  description?: string | null;
  featureId: string;
  type: string;
}

export interface VoiceV2RecordingMediaTransformation {
  description?: string | null;
  mediaTransformationId: string;
  type: string;
}

export interface VoiceV2RecordingConfigurationObject {
  callRecordingStatusCallback?: VoiceV2RecordingStatusCallback | null;
  compositionPolicy?: VoiceV2RecordingCompositionPolicy | null;
  conferenceRecordingStatusCallback?: VoiceV2RecordingStatusCallback | null;
  configurationType: string;
  features?: VoiceV2RecordingFeature[] | null;
  mediaTransformations?: VoiceV2RecordingMediaTransformation[] | null;
}

export interface VoiceV2RecordingConfiguration {
  account_sid: string;
  configuration: VoiceV2RecordingConfigurationObject;
  date_created: string;
  date_updated: string;
  description: string | null;
  id: string;
  unique_name: string | null;
}

export interface VoiceV2RecordingListMeta {
  direct_token?: boolean;
  list_key?: string;
  next_token?: string;
  page_size?: number;
  previous_token?: string;
}

export interface VoiceV2RecordingConfigurationList {
  content: VoiceV2RecordingConfiguration[];
  meta: VoiceV2RecordingListMeta;
}

/** JSON body for POST /v2/Configurations/Recording and PUT .../{IdOrUniqueName}. */
export interface VoiceV2RecordingConfigurationRequest {
  configuration: VoiceV2RecordingConfigurationObject;
  description?: string | null;
  unique_name?: string | null;
}

/** Query options for GET /v2/Configurations/Recording. */
export interface ListVoiceV2RecordingConfigurationsParams {
  pageSize?: number;
  pageToken?: string;
}
