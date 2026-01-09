import { AppStoreConnectClient } from '../client.js';

export interface AppStoreVersionLocalization {
  id: string;
  type: 'appStoreVersionLocalizations';
  attributes: {
    locale: string;
    description?: string;
    keywords?: string;
    whatsNew?: string;
    promotionalText?: string;
    marketingUrl?: string;
    supportUrl?: string;
  };
}

export interface AppInfoLocalization {
  id: string;
  type: 'appInfoLocalizations';
  attributes: {
    locale: string;
    name?: string;
    subtitle?: string;
    privacyPolicyUrl?: string;
    privacyPolicyText?: string;
  };
}

export const metadataTools = {
  get_version: {
    name: 'asc/metadata_get_version',
    description: 'Get version metadata (description, whatsNew, keywords)',
    inputSchema: {
      type: 'object',
      properties: {
        version_id: { type: 'string', description: 'Version ID' },
        locale: { type: 'string', description: 'Locale code (e.g., en-US)' },
      },
      required: ['version_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { version_id: string; locale?: string }
    ) => {
      const params: Record<string, string | number> = {};
      if (args.locale) params['filter[locale]'] = args.locale;

      const response = await client.get<AppStoreVersionLocalization[]>(
        `/appStoreVersions/${args.version_id}/appStoreVersionLocalizations`,
        params
      );
      return response.data.map((l) => ({
        id: l.id,
        locale: l.attributes.locale,
        description: l.attributes.description,
        keywords: l.attributes.keywords,
        whatsNew: l.attributes.whatsNew,
        promotionalText: l.attributes.promotionalText,
      }));
    },
  },

  update_version: {
    name: 'asc/metadata_update_version',
    description: 'Update version metadata (description, whatsNew, keywords)',
    inputSchema: {
      type: 'object',
      properties: {
        localization_id: { type: 'string', description: 'Localization ID' },
        description: { type: 'string', description: 'App description' },
        whatsNew: { type: 'string', description: 'What\'s new text' },
        keywords: { type: 'string', description: 'Keywords (comma-separated)' },
        promotionalText: { type: 'string', description: 'Promotional text' },
        marketingUrl: { type: 'string', description: 'Marketing URL' },
        supportUrl: { type: 'string', description: 'Support URL' },
      },
      required: ['localization_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: {
        localization_id: string;
        description?: string;
        whatsNew?: string;
        keywords?: string;
        promotionalText?: string;
        marketingUrl?: string;
        supportUrl?: string;
      }
    ) => {
      const attributes: Record<string, string> = {};
      if (args.description) attributes.description = args.description;
      if (args.whatsNew) attributes.whatsNew = args.whatsNew;
      if (args.keywords) attributes.keywords = args.keywords;
      if (args.promotionalText) attributes.promotionalText = args.promotionalText;
      if (args.marketingUrl) attributes.marketingUrl = args.marketingUrl;
      if (args.supportUrl) attributes.supportUrl = args.supportUrl;

      const response = await client.patch<AppStoreVersionLocalization>(
        `/appStoreVersionLocalizations/${args.localization_id}`,
        {
          data: {
            type: 'appStoreVersionLocalizations',
            id: args.localization_id,
            attributes,
          },
        }
      );
      return response.data;
    },
  },

  get_app_info: {
    name: 'asc/metadata_get_app_info',
    description: 'Get app info (name, subtitle, privacy policy)',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
      },
      required: ['app_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { app_id: string }) => {
      const appInfos = await client.get<{ id: string }[]>(`/apps/${args.app_id}/appInfos`);
      if (!appInfos.data.length) return [];

      const appInfoId = appInfos.data[0].id;
      const response = await client.get<AppInfoLocalization[]>(
        `/appInfos/${appInfoId}/appInfoLocalizations`
      );
      return response.data.map((l) => ({
        id: l.id,
        locale: l.attributes.locale,
        name: l.attributes.name,
        subtitle: l.attributes.subtitle,
        privacyPolicyUrl: l.attributes.privacyPolicyUrl,
      }));
    },
  },

  update_app_info: {
    name: 'asc/metadata_update_app_info',
    description: 'Update app info (name, subtitle, privacy policy URL)',
    inputSchema: {
      type: 'object',
      properties: {
        localization_id: { type: 'string', description: 'App info localization ID' },
        name: { type: 'string', description: 'App name' },
        subtitle: { type: 'string', description: 'App subtitle' },
        privacyPolicyUrl: { type: 'string', description: 'Privacy policy URL' },
      },
      required: ['localization_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: {
        localization_id: string;
        name?: string;
        subtitle?: string;
        privacyPolicyUrl?: string;
      }
    ) => {
      const attributes: Record<string, string> = {};
      if (args.name) attributes.name = args.name;
      if (args.subtitle) attributes.subtitle = args.subtitle;
      if (args.privacyPolicyUrl) attributes.privacyPolicyUrl = args.privacyPolicyUrl;

      const response = await client.patch<AppInfoLocalization>(
        `/appInfoLocalizations/${args.localization_id}`,
        {
          data: {
            type: 'appInfoLocalizations',
            id: args.localization_id,
            attributes,
          },
        }
      );
      return response.data;
    },
  },
};
