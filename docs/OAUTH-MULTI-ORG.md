# Using OAuth Across Multiple Organizations

The AI Kit Dashboard OAuth implementation is **fully organization-agnostic** and designed to work seamlessly with any number of GitHub organizations.

## Key Features

✅ **No Organization Lock-in**

- The OAuth app can be created by any user (personal account or org admin)
- Works with unlimited organizations
- No hardcoded organization names or restrictions

✅ **Flexible Permission Model**

- Uses GitHub's standard OAuth scopes: `repo`, `read:org`, `read:user`
- Respects each organization's access control settings
- Users can only access repositories they have permission to see

✅ **Multi-Org Usage**

- One OAuth app can serve multiple organizations
- Users from different orgs can authenticate with the same credentials
- Tokens are user-specific, not org-specific

## Setup for Different Organizations

### Scenario 1: Single OAuth App for All Organizations

**Best for**: Teams sharing a central dashboard

1. **Create the OAuth App** (once)
   - Go to: https://github.com/settings/developers
   - Create app as personal user or org admin
   - Use generic name: `AI Kit Dashboard`

2. **Configure the app** with:
   - **Homepage URL**: `http://127.0.0.1:4477` (or your server)
   - **Callback URL**: `http://127.0.0.1:4477/oauth/callback`

3. **Share credentials** with team members
   - Each team member uses same `CLIENT_ID` and `CLIENT_SECRET`
   - Each user authenticates with their own GitHub account
   - GitHub enforces that users can only see repos they have access to

4. **Organizations are automatically scoped**
   - If user has access to Org A and Org B
   - They can review PRs from both orgs
   - If they lose access to Org A, they automatically lose visibility

### Scenario 2: Separate OAuth Apps Per Organization

**Best for**: Strict org isolation / different security policies

1. Create separate OAuth apps for each organization
2. Each app has different CLIENT_ID / CLIENT_SECRET
3. Store credentials with appropriate access controls
4. Users authenticate based on which org they're accessing

## How GitHub Permissions Work

```
User → OAuth App → GitHub
         ↓
      Scopes: repo, read:org, read:user
         ↓
      GitHub checks user's actual permissions
         ↓
      Returns only accessible repos
```

**Important**: GitHub's OAuth model means:

- The dashboard can't access what the user can't access
- Each organization's private repos require explicit access
- If a user is added to a private org, they just re-authenticate
- If removed, their token becomes ineffective automatically

## Token Scope Details

The OAuth app requests these GitHub scopes:

| Scope       | Purpose                            | Required |
| ----------- | ---------------------------------- | -------- |
| `repo`      | Read/write access to private repos | ✅ Yes   |
| `read:org`  | Read organization data             | ✅ Yes   |
| `read:user` | Read user profile                  | ✅ Yes   |

These scopes are **minimal** and **necessary** for:

- Reviewing pull requests
- Reading organization structure
- Posting comments on PRs
- Reading commit history

## Organization-Specific Access Control

### For Organization Admins

If you want to restrict which orgs can use the dashboard:

1. **Install GitHub App** (alternative approach)
   - Create a GitHub App instead of OAuth App
   - Install it only on approved organizations
   - More restrictive than OAuth

2. **Configure SAML/OIDC** (enterprise option)
   - Control GitHub access at directory level
   - Users only appear in GitHub if they're in SAML group

3. **Team-based access**
   - Add users only to specific teams
   - GitHub enforces team-based access automatically

## Best Practices

✅ **DO**

- Use a single OAuth app for all organizations
- Let GitHub handle permission enforcement
- Rotate client secret periodically
- Monitor token usage

❌ **DON'T**

- Hardcode organization names in the app
- Expect the app to enforce org boundaries (GitHub does that)
- Create separate apps unnecessarily
- Share credentials through insecure channels

## Troubleshooting

**"I can't see Organization X repos"**

- You need to be added to that org on GitHub first
- Ask the org admin to invite you
- Re-authenticate in the dashboard

**"My access to Organization A is now read-only"**

- Your GitHub organization role changed
- This is controlled by the org's GitHub settings
- Dashboard automatically respects the new permissions

**"Multiple people using the same OAuth app - is that safe?"**

- Yes! This is the standard OAuth model
- Each person authenticates as themselves
- GitHub tracks who did what

## Multi-Organization Workflow Example

```
Team Structure:
├── Company A (5 repos)
├── Company B (3 repos)
└── Personal Projects (2 repos)

Setup:
1. Create single OAuth app: "AI Kit Dashboard"
2. All team members use same CLIENT_ID/SECRET
3. Each person authenticates as themselves
4. Dashboard shows only their accessible repos

Access Matrix:
┌─────────────────┬──────────┬──────────┬──────────┐
│ User            │ Org A    │ Org B    │ Personal │
├─────────────────┼──────────┼──────────┼──────────┤
│ alice@company.com│ ✓ Admin  │ ✓ Dev    │ ✓ Owner  │
│ bob@company.com │ ✓ Dev    │ ✓ Admin  │ ✗ None   │
│ carol@personal.com│✗ None   │ ✗ None   │ ✓ Owner  │
└─────────────────┴──────────┴──────────┴──────────┘

Result:
- alice sees all repos
- bob sees Org A and Org B repos only
- carol sees personal projects only
- Dashboard enforces GitHub's permissions automatically
```

## Migration Between Organizations

**Switching organizations?** No problem:

1. ✅ Same OAuth app works with new org
2. ✅ Just make sure your GitHub account has access
3. ✅ Re-authenticate in dashboard if needed
4. ✅ Your token is scoped to your GitHub access

## Security Implications

**Your OAuth app credentials are shared, but that's safe because:**

1. GitHub validates that the requesting user has permission
2. Even with credentials, users can only access what they're authorized for
3. The token is user-specific, not global
4. Each user's token reflects their own GitHub access

**Compare to Personal Access Tokens:**

- Personal tokens = single user's full access
- OAuth tokens = multiple users, each scoped to their own access
- OAuth is actually MORE secure for multi-user scenarios

---

**TL;DR**: Create one generic OAuth app, use it across all organizations, and GitHub automatically handles who can see what. Perfect for growing teams! 🚀
