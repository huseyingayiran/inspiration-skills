# Evals

A [`claude plugin eval`](https://code.claude.com/docs/en/plugin-evals) suite for the three skills. Runs are real model calls on your account.

- `triggers/`: natural requests that should invoke a given skill without naming it.
- `negatives/`: requests that should not invoke any Inspiration skill or touch the MCP server (a CSS bug, a refactor, a git question, a color conversion).
- `quality/`: full requests graded on behavior (tool calls, batching, budget, board writes, files written) and by an LLM rubric (fidelity, no invented ids, honest labels).
- `mocks/inspiration/`: the MCP server is mocked, so runs need no account. `_server.md` has the judge model play the server from the real tool schemas in `_tools.json`. A few cases override single tools with fixed answers (quota exhausted, not signed in, capped results). The mock cannot return pixels, so `get_image` says images are unavailable: the rubrics check that the agent then says so instead of describing images it never saw.

Run from the plugin root. By default each case also runs without the plugin (no skills and no MCP server), and the report shows the difference.

```
claude plugin eval . --trust-plugin --allow-tools Write Edit --runs 3 --threshold 0.8 --max-cost-usd 30
claude plugin eval . --trust-plugin --tag trigger --tag negative --runs 3
claude plugin eval . --trust-plugin --allow-tools Write Edit --case 'quality/references-*'
```

`--tag slow` marks the full art-direction build, the most expensive case. Pin `--model` and `--judge-model` when comparing runs over time. Results go to `evals/results/`, which is gitignored.
