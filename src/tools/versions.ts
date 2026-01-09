import { AppStoreConnectClient } from '../client.js';

export interface AppStoreVersion {
  id: string;
  type: 'appStoreVersions';
  attributes: {
    versionString: string;
    platform: string;
    appStoreState: string;
    copyright?: string;
    releaseType?: string;
    earliestReleaseDate?: string;
    createdDate: string;
  };
}

export interface Build {
  id: string;
  type: 'builds';
  attributes: {
    version: string;
    uploadedDate: string;
    expirationDate: string;
    expired: boolean;
    minOsVersion: string;
    processingState: string;
    buildAudienceType?: string;
  };
}

export const versionsTools = {
  list: {
    name: 'asc/versions_list',
    description: 'List app versions',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        platform: { type: 'string', enum: ['IOS', 'MAC_OS', 'TV_OS'] },
        state: { type: 'string', description: 'Filter by state' },
      },
      required: ['app_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { app_id: string; platform?: string; state?: string }
    ) => {
      const params: Record<string, string | number> = { limit: 50 };
      if (args.platform) params['filter[platform]'] = args.platform;
      if (args.state) params['filter[appStoreState]'] = args.state;

      const response = await client.get<AppStoreVersion[]>(
        `/apps/${args.app_id}/appStoreVersions`,
        params
      );
      return response.data.map((v) => ({
        id: v.id,
        version: v.attributes.versionString,
        platform: v.attributes.platform,
        state: v.attributes.appStoreState,
        createdDate: v.attributes.createdDate,
      }));
    },
  },

  get: {
    name: 'asc/versions_get',
    description: 'Get version details',
    inputSchema: {
      type: 'object',
      properties: {
        version_id: { type: 'string', description: 'Version ID' },
        include: { type: 'string', description: 'Include related (build, localizations)' },
      },
      required: ['version_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { version_id: string; include?: string }) => {
      const params: Record<string, string> = {};
      if (args.include) params.include = args.include;

      const response = await client.get<AppStoreVersion>(`/appStoreVersions/${args.version_id}`, params);
      return response.data;
    },
  },

  create: {
    name: 'asc/versions_create',
    description: 'Create new app version',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        version: { type: 'string', description: 'Version string (e.g., 1.2.0)' },
        platform: { type: 'string', enum: ['IOS', 'MAC_OS', 'TV_OS'] },
        copyright: { type: 'string', description: 'Copyright text' },
      },
      required: ['app_id', 'version', 'platform'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { app_id: string; version: string; platform: string; copyright?: string }
    ) => {
      const response = await client.post<AppStoreVersion>('/appStoreVersions', {
        data: {
          type: 'appStoreVersions',
          attributes: {
            versionString: args.version,
            platform: args.platform,
            copyright: args.copyright,
          },
          relationships: {
            app: {
              data: { type: 'apps', id: args.app_id },
            },
          },
        },
      });
      return response.data;
    },
  },
};

export const buildsTools = {
  list: {
    name: 'asc/builds_list',
    description: 'List builds for app',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        state: { type: 'string', enum: ['PROCESSING', 'VALID', 'INVALID'] },
        limit: { type: 'number' },
      },
      required: ['app_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { app_id: string; state?: string; limit?: number }
    ) => {
      const params: Record<string, string | number> = { limit: args.limit || 20 };
      if (args.state) params['filter[processingState]'] = args.state;

      const response = await client.get<Build[]>(`/apps/${args.app_id}/builds`, params);
      return response.data.map((b) => ({
        id: b.id,
        version: b.attributes.version,
        state: b.attributes.processingState,
        uploaded: b.attributes.uploadedDate,
        expired: b.attributes.expired,
      }));
    },
  },

  get: {
    name: 'asc/builds_get',
    description: 'Get build details',
    inputSchema: {
      type: 'object',
      properties: {
        build_id: { type: 'string', description: 'Build ID' },
      },
      required: ['build_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { build_id: string }) => {
      const response = await client.get<Build>(`/builds/${args.build_id}`);
      return response.data;
    },
  },
};
