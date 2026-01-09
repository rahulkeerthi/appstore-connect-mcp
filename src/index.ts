#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { AppStoreConnectClient } from './client.js';
import { appsTools } from './tools/apps.js';
import { versionsTools, buildsTools } from './tools/versions.js';
import { metadataTools } from './tools/metadata.js';
import { iapTools } from './tools/iap.js';
import { testflightTools } from './tools/testflight.js';
import { reviewTools } from './tools/review.js';

// Collect all tools
const allTools = {
  ...appsTools,
  ...versionsTools,
  ...buildsTools,
  ...metadataTools,
  ...iapTools,
  ...testflightTools,
  ...reviewTools,
};

// Environment validation
function getConfig() {
  const keyId = process.env.ASC_KEY_ID;
  const issuerId = process.env.ASC_ISSUER_ID;
  const privateKeyPath = process.env.ASC_PRIVATE_KEY_PATH;

  if (!keyId || !issuerId || !privateKeyPath) {
    console.error('Missing required environment variables:');
    console.error('  ASC_KEY_ID - API Key ID from App Store Connect');
    console.error('  ASC_ISSUER_ID - Issuer ID from App Store Connect');
    console.error('  ASC_PRIVATE_KEY_PATH - Path to .p8 private key file');
    process.exit(1);
  }

  return { keyId, issuerId, privateKeyPath };
}

async function main() {
  const config = getConfig();
  const client = new AppStoreConnectClient(config);

  const server = new Server(
    {
      name: 'appstore-connect-mcp',
      version: '0.1.0',
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  // List available tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: Object.values(allTools).map((tool) => ({
        name: tool.name,
        description: tool.description,
        inputSchema: tool.inputSchema,
      })),
    };
  });

  // Handle tool calls
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    const tool = Object.values(allTools).find((t) => t.name === name);
    if (!tool) {
      throw new Error(`Unknown tool: ${name}`);
    }

    try {
      const result = await tool.handler(client, args || {});
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${message}`,
          },
        ],
        isError: true,
      };
    }
  });

  // Start server
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('App Store Connect MCP server running');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
