# PANO skills

Agent skills that make your coding agent design from real references instead of defaults. They run on the hosted MCP server of [PANO](https://pano.vasa.works), a searchable, described and tagged library of design work: website sections and full-site styles, UI and product screens, slide decks, branding and brand guidelines, fonts, color palettes, editorial and print, illustration, motion, photography, mockups, data visualization, OG images and emails.

## The skills

| Skill | What it does |
|---|---|
| `inspiration-art-direction` | The flagship. Brief, then research (mood searches plus one search per key page section, fonts, palettes, brand styles), view the actual images, keep 5 to 8, write a specimen sheet (what each reference gives, what it leaves, what it becomes), derive a direction (type, palette, grid, sections, motion, one signature detail), build, then screenshot the build in a real browser and fix it against the references. |
| `inspiration-brand-kit` | A starter brand kit from a hex, a name or a few adjectives: color ramps and roles with checked contrast, a font pairing with rendered specimens, on-brand references, and tokens as CSS variables, Tailwind and JSON. |
| `inspiration-references` | Find, show, compare and critique references for any page, section, deck or brand question, find more like one you like, and save sets to your PANO boards. |

## Requirements

- **All skills:** an MCP-capable agent connected to the PANO MCP (the server named `inspiration`; the plugin does this for you). New accounts start with a 14-day free trial of everything in Pro, no card needed. Each skill keeps a run to about 5 to 12 tool calls.
- **Image fallback.** If the server cannot return images, the agent can open public image links in its browser or image viewer.
- **Visual review.** Art direction uses the agent's browser or the project's existing browser tools to check the build at 1440 and 390 px. Screenshots and review notes go under `.inspiration-out/` when available. Without a browser, the agent reviews the code and lists skipped checks. For optional browser tooling, see the [Playwright installation guide](https://playwright.dev/docs/intro).

## Install

### Claude Code (plugin, recommended)

PANO by VASA Works installs all three skills and registers the MCP server for you.

```
/plugin marketplace add huseyingayiran/inspiration-skills
/plugin install inspiration@vasa-works
```

Then run `/mcp`, pick the PANO MCP (`plugin:inspiration:inspiration`, or `inspiration` if added by hand), and sign in in the browser. Accounts on the free trial and on Pro both work.

### Cursor CLI

Download the `pano-cursor` ZIP from [GitHub Releases](https://github.com/huseyingayiran/inspiration-skills/releases/latest) and extract it. Keep the hidden files. The standalone CLI works without the desktop app. From your project, run:

```sh
cursor-agent --plugin-dir /full/path/to/pano
```

Replace the example path with the extracted `pano` folder. For persistent installation, you can put that folder under `~/.cursor/plugins/local/` and start `cursor-agent` normally. Choose one installation method.

#### First sign-in for the bundled server

Cursor CLI identifies the plugin connection as `plugin-PANO-inspiration`. A login for a manually added `inspiration` server is separate. If the plugin asks for authentication, follow these steps from the same project and CLI profile.

1. The CLI login command looks for an explicit server entry. Temporarily add the following entry to the project's `.cursor/mcp.json`. If the file exists, merge only the new entry under `mcpServers`. Preserve existing settings.

   ```json
   {
     "mcpServers": {
       "plugin-PANO-inspiration": {
         "type": "http",
         "url": "https://mcp.vasa.works/mcp"
       }
     }
   }
   ```

2. Run the following commands in order. Complete PANO sign-in in a browser on the same machine when prompted.

   ```sh
   cursor-agent mcp enable plugin-PANO-inspiration
   cursor-agent mcp login plugin-PANO-inspiration
   cursor-agent mcp list-tools plugin-PANO-inspiration
   ```

3. Once the list includes `search_inspiration`, remove only the temporary entry you added. Keep credentials out of project files. Start a new plugin session in the same project. The plugin now supplies the server configuration. The separate `mcp list-tools` command may stop finding it after cleanup.
4. Ask "Find two ceramics studio homepage references in PANO, show both images and compare their layouts." Approve the read-only search and image tools if asked. This example leaves your boards unchanged.

### Cursor editor (local plugin)

The PANO plugin includes all three skills and the `inspiration` MCP server. Use one installation method. If you already added the skills or server by hand, disable the duplicate entries before testing.

1. Extract the `pano-cursor` ZIP from [GitHub Releases](https://github.com/huseyingayiran/inspiration-skills/releases/latest). Copy the plugin folder to `~/.cursor/plugins/local/pano/`, including the hidden files. Check that `pano/.cursor-plugin/plugin.json`, `pano/.mcp.json` and `pano/skills/` sit at that level.
2. Reload the editor window. In Customize, check that PANO is enabled. Connect its `inspiration` server and sign in to PANO in your browser.
3. Open a new chat and ask "Find two dark editorial hero sections with oversized type. Show me both and compare their layouts." This only reads references.

If you prefer individual skills, use the instructions below and connect the server manually.

### Codex and other agents (skills only)

Follow the [Skills CLI installation guide](https://skills.sh/docs/cli) with `huseyingayiran/inspiration-skills` as the repository. Choose one or all three skills, then connect the MCP server for your client below.

## Connect the PANO MCP

Connect to `https://mcp.vasa.works/mcp` over streamable HTTP and sign in through your client's browser-based OAuth flow.

**Claude Code** (only if you skipped the plugin):

```
claude mcp add --transport http inspiration https://mcp.vasa.works/mcp
```

Then `/mcp`, pick the PANO MCP (`inspiration`), and sign in.

**Cursor** (manual setup only, in `~/.cursor/mcp.json` or `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "inspiration": {
      "url": "https://mcp.vasa.works/mcp"
    }
  }
}
```

Connect `inspiration` in the MCP settings and follow the browser sign-in.

**Codex** (`~/.codex/config.toml`):

```toml
[mcp_servers.inspiration]
url = "https://mcp.vasa.works/mcp"
```

Run `codex mcp login inspiration` and sign in through the browser.

**Claude.ai and Claude Desktop:** Settings, Connectors, add a custom connector with `https://mcp.vasa.works/mcp`, approve the sign-in.

**ChatGPT:** Settings, Apps and Connectors, create a connector with `https://mcp.vasa.works/mcp` and OAuth, sign in, enable it in a chat.

## Free trial, then Pro

Every PANO account gets a 14-day free trial of everything in Pro, with no card. During the trial and on Pro there is no call allowance; a full art-direction run still keeps to about 12 calls so it stays fast. After the trial, PANO needs Pro: see [pricing](https://pano.vasa.works/pricing). If the trial has ended, the tools answer `plan_required` instead of results. The skills then stop calling the library, tell you, and finish with what they already have. The connection stays in place and nothing in your account is deleted.

## Example prompts

- "Design a landing page for our open-source observability tool. Make it feel editorial, not like a template."
- "Art direct the homepage of my ceramics studio, then build it in this Next.js app."
- "This pricing page looks generic. Find references and redo it."
- "Make a brand kit from #1F6F5C for a calm fintech app, with a font pairing."
- "Show me dark SaaS heroes with oversized serif type and compare the three best."
- "Find more like this one and save the set to a board called Q3 relaunch."

## Never copy

The skills take principles, not pixels. Every reference the art-direction skill keeps is written up with what it borrows and what it deliberately leaves behind. They never lift a layout wholesale, and never reuse a reference's copy, images, logos or licensed typefaces. References are only described from images the agent actually viewed.

## Files in the source repository

The local Cursor ZIP includes the Cursor manifest, shared MCP configuration, logo, skills, README, changelog and license.

```
.cursor-plugin/plugin.json        Cursor plugin manifest for PANO
assets/logo.svg                   PANO icon
.claude-plugin/plugin.json        Claude Code plugin manifest
.claude-plugin/marketplace.json   marketplace "vasa-works" listing the plugin
.mcp.json                         registers the inspiration MCP server
skills/inspiration-art-direction/ SKILL.md, references/
skills/inspiration-brand-kit/     SKILL.md, references/
skills/inspiration-references/    SKILL.md, references/
evals/                            claude plugin eval suite (see evals/README.md)
CHANGELOG.md                      release notes; every SKILL.md carries the same metadata.version
```

`references/setup.md` and `references/library-rules.md` are identical in every skill on purpose, so each skill also works when installed on its own.


## Privacy

Searches and other PANO tool requests go to the hosted MCP server. Review the [Privacy Policy](https://pano.vasa.works/privacy) before connecting. The skills only save to a board when you ask.

## License

MIT, see [LICENSE](LICENSE). Copyright 2026 VASA Works ltd. The skills are open source; the design library and MCP server are a service of [PANO](https://pano.vasa.works).
