import { AppStoreConnectClient } from '../client.js';

export interface BetaGroup {
  id: string;
  type: 'betaGroups';
  attributes: {
    name: string;
    isInternalGroup: boolean;
    publicLinkEnabled?: boolean;
    publicLinkLimit?: number;
  };
}

export interface BetaTester {
  id: string;
  type: 'betaTesters';
  attributes: {
    firstName?: string;
    lastName?: string;
    email: string;
    inviteType?: string;
  };
}

export const testflightTools = {
  groups_list: {
    name: 'asc/testflight_groups',
    description: 'List TestFlight beta groups',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        is_internal: { type: 'boolean', description: 'Filter internal groups only' },
      },
      required: ['app_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { app_id: string; is_internal?: boolean }
    ) => {
      const params: Record<string, string | number> = {};
      if (args.is_internal !== undefined) {
        params['filter[isInternalGroup]'] = args.is_internal.toString();
      }

      const response = await client.get<BetaGroup[]>(
        `/apps/${args.app_id}/betaGroups`,
        params
      );
      return response.data.map((g) => ({
        id: g.id,
        name: g.attributes.name,
        isInternal: g.attributes.isInternalGroup,
        publicLinkEnabled: g.attributes.publicLinkEnabled,
      }));
    },
  },

  testers_list: {
    name: 'asc/testflight_testers',
    description: 'List TestFlight testers',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        group_id: { type: 'string', description: 'Filter by beta group' },
        email: { type: 'string', description: 'Filter by email' },
      },
      required: ['app_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { app_id: string; group_id?: string; email?: string }
    ) => {
      const params: Record<string, string | number> = { limit: 100 };
      params['filter[apps]'] = args.app_id;
      if (args.email) params['filter[email]'] = args.email;

      let path = '/betaTesters';
      if (args.group_id) {
        path = `/betaGroups/${args.group_id}/betaTesters`;
      }

      const response = await client.get<BetaTester[]>(path, params);
      return response.data.map((t) => ({
        id: t.id,
        email: t.attributes.email,
        firstName: t.attributes.firstName,
        lastName: t.attributes.lastName,
        inviteType: t.attributes.inviteType,
      }));
    },
  },

  tester_add: {
    name: 'asc/testflight_tester_add',
    description: 'Add tester to beta group',
    inputSchema: {
      type: 'object',
      properties: {
        group_id: { type: 'string', description: 'Beta group ID' },
        email: { type: 'string', description: 'Tester email' },
        first_name: { type: 'string', description: 'First name' },
        last_name: { type: 'string', description: 'Last name' },
      },
      required: ['group_id', 'email'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { group_id: string; email: string; first_name?: string; last_name?: string }
    ) => {
      const response = await client.post<BetaTester>('/betaTesters', {
        data: {
          type: 'betaTesters',
          attributes: {
            email: args.email,
            firstName: args.first_name,
            lastName: args.last_name,
          },
          relationships: {
            betaGroups: {
              data: [{ type: 'betaGroups', id: args.group_id }],
            },
          },
        },
      });
      return response.data;
    },
  },

  tester_remove: {
    name: 'asc/testflight_tester_remove',
    description: 'Remove tester from beta group',
    inputSchema: {
      type: 'object',
      properties: {
        group_id: { type: 'string', description: 'Beta group ID' },
        tester_id: { type: 'string', description: 'Tester ID' },
      },
      required: ['group_id', 'tester_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { group_id: string; tester_id: string }
    ) => {
      await client.delete(
        `/betaGroups/${args.group_id}/relationships/betaTesters`,
      );
      return { success: true, message: 'Tester removed from group' };
    },
  },

  builds_list: {
    name: 'asc/testflight_builds',
    description: 'List TestFlight builds',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        expired: { type: 'boolean', description: 'Include expired builds' },
      },
      required: ['app_id'],
    },
    handler: async (
      client: AppStoreConnectClient,
      args: { app_id: string; expired?: boolean }
    ) => {
      const params: Record<string, string | number> = {
        limit: 20,
        'filter[app]': args.app_id,
      };
      if (args.expired !== undefined) {
        params['filter[expired]'] = args.expired.toString();
      }

      const response = await client.get<
        Array<{
          id: string;
          attributes: {
            version: string;
            uploadedDate: string;
            expired: boolean;
            processingState: string;
          };
        }>
      >('/builds', params);

      return response.data.map((b) => ({
        id: b.id,
        version: b.attributes.version,
        uploaded: b.attributes.uploadedDate,
        expired: b.attributes.expired,
        state: b.attributes.processingState,
      }));
    },
  },
};
