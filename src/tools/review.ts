import { AppStoreConnectClient } from '../client.js';

export interface ReviewSubmission {
  id: string;
  type: 'reviewSubmissions';
  attributes: {
    platform: string;
    state: string;
    submittedDate?: string;
  };
}

export const reviewTools = {
  submit: {
    name: 'asc/review_submit',
    description: 'Submit app version for review',
    inputSchema: {
      type: 'object',
      properties: {
        version_id: { type: 'string', description: 'App Store Version ID' },
      },
      required: ['version_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { version_id: string }) => {
      // First, get the app ID from the version
      const version = await client.get<{
        id: string;
        relationships?: { app?: { data?: { id: string } } };
      }>(`/appStoreVersions/${args.version_id}?include=app`);

      const appId = version.data.relationships?.app?.data?.id;
      if (!appId) {
        throw new Error('Could not determine app ID from version');
      }

      const response = await client.post<ReviewSubmission>('/reviewSubmissions', {
        data: {
          type: 'reviewSubmissions',
          relationships: {
            app: {
              data: { type: 'apps', id: appId },
            },
          },
        },
      });
      return response.data;
    },
  },

  status: {
    name: 'asc/review_status',
    description: 'Get review submission status',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        platform: { type: 'string', enum: ['IOS', 'MAC_OS', 'TV_OS'] },
      },
      required: ['app_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { app_id: string; platform?: string }
    ) => {
      const params: Record<string, string | number> = {
        'filter[app]': args.app_id,
        limit: 10,
      };
      if (args.platform) params['filter[platform]'] = args.platform;

      const response = await client.get<ReviewSubmission[]>('/reviewSubmissions', params);
      return response.data.map((r) => ({
        id: r.id,
        platform: r.attributes.platform,
        state: r.attributes.state,
        submittedDate: r.attributes.submittedDate,
      }));
    },
  },

  cancel: {
    name: 'asc/review_cancel',
    description: 'Cancel pending review submission',
    inputSchema: {
      type: 'object',
      properties: {
        submission_id: { type: 'string', description: 'Review submission ID' },
      },
      required: ['submission_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { submission_id: string }) => {
      await client.delete(`/reviewSubmissions/${args.submission_id}`);
      return { success: true, message: 'Review submission cancelled' };
    },
  },
};
