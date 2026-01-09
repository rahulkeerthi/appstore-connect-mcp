import { AppStoreConnectClient } from '../client.js';

export interface InAppPurchase {
  id: string;
  type: 'inAppPurchases';
  attributes: {
    name: string;
    productId: string;
    inAppPurchaseType: string;
    state: string;
  };
}

export interface Subscription {
  id: string;
  type: 'subscriptions';
  attributes: {
    name: string;
    productId: string;
    state: string;
    subscriptionPeriod?: string;
  };
}

export interface SubscriptionGroup {
  id: string;
  type: 'subscriptionGroups';
  attributes: {
    referenceName: string;
  };
}

export const iapTools = {
  list: {
    name: 'asc/iap_list',
    description: 'List in-app purchases for app',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
        state: { type: 'string', description: 'Filter by state' },
      },
      required: ['app_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { app_id: string; state?: string }) => {
      const params: Record<string, string | number> = { limit: 100 };
      if (args.state) params['filter[state]'] = args.state;

      const response = await client.get<InAppPurchase[]>(
        `/apps/${args.app_id}/inAppPurchasesV2`,
        params
      );
      return response.data.map((iap) => ({
        id: iap.id,
        name: iap.attributes.name,
        productId: iap.attributes.productId,
        type: iap.attributes.inAppPurchaseType,
        state: iap.attributes.state,
      }));
    },
  },

  get: {
    name: 'asc/iap_get',
    description: 'Get in-app purchase details',
    inputSchema: {
      type: 'object',
      properties: {
        iap_id: { type: 'string', description: 'IAP ID' },
        include: { type: 'string', description: 'Include related (pricePoints, localizations)' },
      },
      required: ['iap_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { iap_id: string; include?: string }) => {
      const params: Record<string, string> = {};
      if (args.include) params.include = args.include;

      const response = await client.get<InAppPurchase>(`/inAppPurchasesV2/${args.iap_id}`, params);
      return response.data;
    },
  },

  subscriptions_list: {
    name: 'asc/subscriptions_list',
    description: 'List subscription groups and subscriptions',
    inputSchema: {
      type: 'object',
      properties: {
        app_id: { type: 'string', description: 'App ID' },
      },
      required: ['app_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { app_id: string }) => {
      // Get subscription groups
      const groupsResponse = await client.get<SubscriptionGroup[]>(
        `/apps/${args.app_id}/subscriptionGroups`
      );

      const result = [];
      for (const group of groupsResponse.data) {
        const subsResponse = await client.get<Subscription[]>(
          `/subscriptionGroups/${group.id}/subscriptions`
        );
        result.push({
          groupId: group.id,
          groupName: group.attributes.referenceName,
          subscriptions: subsResponse.data.map((s) => ({
            id: s.id,
            name: s.attributes.name,
            productId: s.attributes.productId,
            state: s.attributes.state,
            period: s.attributes.subscriptionPeriod,
          })),
        });
      }
      return result;
    },
  },

  submit_iap: {
    name: 'asc/iap_submit',
    description: 'Submit IAP for review',
    inputSchema: {
      type: 'object',
      properties: {
        iap_id: { type: 'string', description: 'IAP ID to submit' },
      },
      required: ['iap_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { iap_id: string }) => {
      const response = await client.post('/inAppPurchaseSubmissions', {
        data: {
          type: 'inAppPurchaseSubmissions',
          relationships: {
            inAppPurchaseV2: {
              data: { type: 'inAppPurchasesV2', id: args.iap_id },
            },
          },
        },
      });
      return response.data;
    },
  },

  submit_subscription: {
    name: 'asc/subscription_submit',
    description: 'Submit subscription for review',
    inputSchema: {
      type: 'object',
      properties: {
        subscription_id: { type: 'string', description: 'Subscription ID' },
      },
      required: ['subscription_id'],
    },
    handler: async (client: AppStoreConnectClient, args: { subscription_id: string }) => {
      const response = await client.post('/subscriptionSubmissions', {
        data: {
          type: 'subscriptionSubmissions',
          relationships: {
            subscription: {
              data: { type: 'subscriptions', id: args.subscription_id },
            },
          },
        },
      });
      return response.data;
    },
  },
};
