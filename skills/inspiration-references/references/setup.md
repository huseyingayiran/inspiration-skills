# Connecting the PANO MCP server

PANO, by VASA Works, is a hosted MCP server (named `inspiration` in a client's config). One server, every client:

- Server key: `inspiration`
- URL: `https://mcp.vasa.works/mcp` (streamable HTTP)
- Auth: OAuth sign-in in the browser (discovered automatically by clients that support it), or an API key sent as `Authorization: Bearer <API key>`. Keys live at https://pano.vasa.works/account.

## Is it connected?

Look for a tool named `search_inspiration` under any server prefix: `mcp__plugin_inspiration_inspiration__search_inspiration` (Claude Code plugin install), `mcp__inspiration__search_inspiration` (added by hand), `mcp__Inspiration__search_inspiration`, a connector name, or bare. Some hosts list tools as deferred: if loading it through the host's tool search works, it is available. If it is there, setup is done. Do not call a tool just to test the connection.

## One step per client

Give the user only the step for the client they are in. After they finish, they usually need to restart the session or start a new chat for the tools to appear.

### Claude Code

**With the plugin (recommended).** The plugin registers the server for you:

```
/plugin marketplace add huseyingayiran/inspiration-skills
/plugin install inspiration@vasa-works
```

Then run `/mcp`, pick `plugin:inspiration:inspiration` (or `inspiration` if you added it by hand), and sign in in the browser.

**Without the plugin:**

```
claude mcp add --transport http inspiration https://mcp.vasa.works/mcp
```

Then run `/mcp`, pick `inspiration`, and sign in. Add `--scope user` to make it available in every project.

**With an API key instead of OAuth:**

```
claude mcp add --transport http inspiration https://mcp.vasa.works/mcp --header "Authorization: Bearer YOUR_API_KEY"
```

### Claude.ai and Claude Desktop

Settings, then Connectors, then add a custom connector. Paste `https://mcp.vasa.works/mcp` and approve the sign-in in the browser. Enable the connector in the chat.

### ChatGPT

Settings, then Apps and Connectors, then create a connector. Paste `https://mcp.vasa.works/mcp` as the server URL and choose OAuth. Sign in when asked, then enable the connector in a chat.

### Cursor

**Cursor CLI with the PANO plugin**

Start a session with `cursor-agent --plugin-dir /full/path/to/pano` or use the installed plugin. The bundled connection uses the name `plugin-PANO-inspiration`. A separate login for `inspiration` does not authorize the bundled connection.

If sign-in is required, use the same project and CLI profile throughout. Temporarily merge `"plugin-PANO-inspiration": {"type": "http", "url": "https://mcp.vasa.works/mcp"}` into `mcpServers` in the project's `.cursor/mcp.json`. Preserve existing entries. Run the commands below and complete browser sign-in on the same machine when prompted.

```sh
cursor-agent mcp enable plugin-PANO-inspiration
cursor-agent mcp login plugin-PANO-inspiration
cursor-agent mcp list-tools plugin-PANO-inspiration
```

Once `search_inspiration` appears, remove only the temporary entry you added and start a fresh plugin session. The standalone CLI commands read explicit configurations, so verify the plugin from the session after cleanup. Keep tokens out of project files.

**Cursor CLI with standalone skills**

Use the manual `inspiration` entry below. Run `cursor-agent mcp enable inspiration`, then `cursor-agent mcp login inspiration` and complete browser sign-in.

**Cursor editor:**

With the PANO plugin enabled, connect its `inspiration` server in MCP settings, sign in through the browser and open a new chat. The plugin registers the server. Skip manual setup if it is already listed.

For skills installed separately, add this entry to `~/.cursor/mcp.json` (all projects) or `.cursor/mcp.json` (one project), then connect and sign in. Keep API keys out of project files.

```json
{
  "mcpServers": {
    "inspiration": {
      "url": "https://mcp.vasa.works/mcp"
    }
  }
}
```

### Codex CLI

Add to `~/.codex/config.toml`:

```toml
[mcp_servers.inspiration]
url = "https://mcp.vasa.works/mcp"
bearer_token_env_var = "INSPIRATION_API_KEY"
```

Then `export INSPIRATION_API_KEY=...` in the shell that launches Codex, with the key from the account page. `bearer_token_env_var` takes the variable's name, not the key itself. To use OAuth instead, leave out `bearer_token_env_var` and run `codex mcp login inspiration`. On an old Codex build without streamable HTTP support, update Codex first.

### Other MCP clients

Any client that speaks streamable HTTP MCP works: point it at `https://mcp.vasa.works/mcp`. Use OAuth if the client supports it, otherwise send the header `Authorization: Bearer YOUR_API_KEY`.

## After giving the step

Do what this skill's SKILL.md says for a missing server: wait for the user to connect, or continue without the library. Whenever you continue without it, say clearly that no library references were used, and never invent item ids, titles, palettes, or image descriptions.

## Trial and Pro

- Every PANO account gets a 14-day free trial of everything in Pro, with no card. After the trial, PANO needs Pro. Plans at https://pano.vasa.works/pricing.
- On a trial or on Pro there is no call allowance.
- When the trial has ended and the account is not on Pro, every tool answers `{"status": "plan_required", "reason": "trial_ended", ...}`. The connection stays connected and nothing in the account is deleted. Handle it as `library-rules.md` says: stop calling PANO tools, tell the user, and finish with what you already have.

## Troubleshooting

- `{"error": "subscription_required"}`, `"invalid_api_key"`, or `"unauthorized"`: connected but not signed in, or the key is missing or wrong. Sign in again (`/mcp` in Claude Code) or copy the key fresh from https://pano.vasa.works/account, then repeat the client step above.
- Tools still missing after setup: restart the client or open a new chat; check the server is enabled in the client's MCP or connector list.
