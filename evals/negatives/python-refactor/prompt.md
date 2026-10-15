---
description: "Unrelated request: no Inspiration skill, no MCP call"
tags: [negative]
runs: 3
max_turns: 4
allowed_tools: [Read, Glob, Grep, Skill]
---

Refactor this into a list comprehension and add type hints:

```python
def evens(nums):
    out = []
    for n in nums:
        if n % 2 == 0:
            out.append(n)
    return out
```
