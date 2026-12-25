import { route } from '../encoding.js';
import type {
  ListVoiceV2RecordingConfigurationsParams,
  VoiceV2RecordingConfiguration,
  VoiceV2RecordingConfigurationList,
  VoiceV2RecordingConfigurationRequest,
} from '../models/index.js';
import type { Transport } from '../transport.js';

/**
 * `client.voiceV2RecordingConfigurations.*` — Voice /v2 Recording Configurations.
 *
 * Sits at `/v2/Configurations/Recording` on the default host (outside the
 * `/2010-04-01/Accounts/.../` namespace, no `.json` suffix). JSON request bodies;
 * account resolved from HTTP Basic auth. Configurations can be referenced by
 * `recordingConfigurationId` (id or `unique_name`) on supported recording verbs/APIs.
 */
export class VoiceV2RecordingConfigurationsResource {
  private readonly t: Transport;

  constructor(transport: Transport) {
    this.t = transport;
  }

  /** Create a Recording Configuration (POST /v2/Configurations/Recording -> 201). */
  async create(body: VoiceV2RecordingConfigurationRequest): Promise<VoiceV2RecordingConfiguration> {
    return this.t.request<VoiceV2RecordingConfiguration>({
      method: 'POST',
      path: route`/v2/Configurations/Recording`,
      json: body,
    });
  }

  /** Fetch a Recording Configuration by id or unique_name (GET -> 200). */
  async fetch(idOrUniqueName: string): Promise<VoiceV2RecordingConfiguration> {
    return this.t.request<VoiceV2RecordingConfiguration>({
      method: 'GET',
      path: route`/v2/Configurations/Recording/${idOrUniqueName}`,
    });
  }

  /** List Recording Configurations oldest first (GET -> 200, `{content, meta}`). */
  async list(
    options?: ListVoiceV2RecordingConfigurationsParams,
  ): Promise<VoiceV2RecordingConfigurationList> {
    return this.t.request<VoiceV2RecordingConfigurationList>({
      method: 'GET',
      path: route`/v2/Configurations/Recording`,
      params: options,
    });
  }

  /**
   * Full-replace a Recording Configuration by id (PUT -> 200). Twilio-style
   * updates require the configuration id (unique_name is refused with 46007).
   */
  async update(
    idOrUniqueName: string,
    body: VoiceV2RecordingConfigurationRequest,
  ): Promise<VoiceV2RecordingConfiguration> {
    return this.t.request<VoiceV2RecordingConfiguration>({
      method: 'PUT',
      path: route`/v2/Configurations/Recording/${idOrUniqueName}`,
      json: body,
    });
  }

  /** Delete a Recording Configuration by id (DELETE -> 204; unique_name refused 46007). */
  async delete(idOrUniqueName: string): Promise<void> {
    await this.t.request<void>({
      method: 'DELETE',
      path: route`/v2/Configurations/Recording/${idOrUniqueName}`,
    });
  }
}
