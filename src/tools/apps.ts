import { AppStoreConnectClient } from '../client.js';

export interface App {
  id: string;
  type: 'apps';
  attributes: {
    name: string;
    bundleId: string;
    sku: string;
    primaryLocale: string;
    contentRightsDeclaration?: string;
  };
}

export const appsTools = {
  list: {
    name: 'asc/apps_list',
    description: 'List all apps in App Store Connect',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Max results (default 50)' },
        platform: { type: 'string', enum: ['IOS', 'MAC_OS', 'TV_OS'] },
      },
    },
    handler: async (client: AppStoreConnectClient, args: { limit?: number; platform?: string }) => {
      const params: Record<string, string | number> = {};
      if (args.limit) params.limit = args.limit;
      if (args.platform) params['filter[platform]'] = args.platform;

      const response = await client.get<App[]>('/apps', params);
      return response.data.map((app) => ({
        id: app.id,
        name: app.attributes.name,
        bundleId: app.attributes.bundleId,
        sku: app.attributes.sku,
      }));
    },
  },

  get: {
    name: 'asc/apps_get',
    description: 'Get app details by ID',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        include: { type: 'string', description: 'Related resources (comma-separated)' },
      },
      required: ['app_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { app_id: string; include?: string }) => {
      const params: Record<string, string> = {};
      if (args.include) params.include = args.include;

      const response = await client.get<App>(`/apps/${args.app_id}`, params);
      return response.data;
    },
  },
};
