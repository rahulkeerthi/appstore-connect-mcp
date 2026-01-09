# App Store Connect MCP

MCP server for the App Store Connect API. Enables Claude to manage app metadata, builds, TestFlight, in-app purchases, and review submissions.

## Installation

```bash
# Via withqwerty marketplace
/plugin marketplace add rahulkeerthi/expo-toolkit
/plugin install appstore-connect-mcp
```

## Setup

### 1. Create API Key

1. Go to [App Store Connect → Users and Access → Integrations → App Store Connect API](https://appstoreconnect.apple.com/access/integrations/api)
2. Click **Generate API Key**
3. Select role (Admin or App Manager recommended)
4. Download the `.p8` file (can only be downloaded once!)
5. Note your **Key ID** and **Issuer ID**

### 2. Configure Environment

```bash
export ASC_KEY_ID="YOUR_KEY_ID"
export ASC_ISSUER_ID="YOUR_ISSUER_ID"
export ASC_PRIVATE_KEY_PATH="/path/to/AuthKey_KEYID.p8"
```

Or add to your Claude Code MCP config.

## Tools

### Apps
| Tool | Description |
|------|-------------|
| `asc/apps_list` | List all apps |
| `asc/apps_get` | Get app details |

### Versions & Builds
| Tool | Description |
|------|-------------|
| `asc/versions_list` | List app versions |
| `asc/versions_get` | Get version details |
| `asc/versions_create` | Create new version |
| `asc/builds_list` | List builds |
| `asc/builds_get` | Get build details |

### Metadata
| Tool | Description |
|------|-------------|
| `asc/metadata_get_version` | Get version metadata (description, whatsNew) |
| `asc/metadata_update_version` | Update version metadata |
| `asc/metadata_get_app_info` | Get app info (name, subtitle) |
| `asc/metadata_update_app_info` | Update app info |

### In-App Purchases
| Tool | Description |
|------|-------------|
| `asc/iap_list` | List IAPs |
| `asc/iap_get` | Get IAP details |
| `asc/subscriptions_list` | List subscriptions |
| `asc/iap_submit` | Submit IAP for review |
| `asc/subscription_submit` | Submit subscription for review |

### TestFlight
| Tool | Description |
|------|-------------|
| `asc/testflight_groups` | List beta groups |
| `asc/testflight_testers` | List testers |
| `asc/testflight_tester_add` | Add tester |
| `asc/testflight_tester_remove` | Remove tester |
| `asc/testflight_builds` | List TestFlight builds |

### Review
| Tool | Description |
|------|-------------|
| `asc/review_submit` | Submit for review |
| `asc/review_status` | Get review status |
| `asc/review_cancel` | Cancel submission |

## Usage Examples

```
# List your apps
Use asc/apps_list

# Get version metadata
Use asc/metadata_get_version with version_id="xxx"

# Update What's New text
Use asc/metadata_update_version with localization_id="xxx" and whatsNew="Bug fixes"

# Check review status
Use asc/review_status with app_id="xxx"
```

## Integration with expo-toolkit

This MCP enhances the expo-toolkit plugin:
- `/ios-preflight` uses API instead of browser automation
- `/changelog` can push directly to App Store Connect
- Faster, more reliable validation

## Security

- JWT tokens expire in 20 minutes (Apple maximum)
- Private key never leaves your machine
- Tokens are generated locally, not stored

## Rate Limits

Apple allows ~3,500 requests/hour. The MCP respects this via the `X-Rate-Limit` header.

## License

MIT
