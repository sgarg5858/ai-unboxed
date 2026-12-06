# The context tax and when to compact a coding agent's context

Research date: 2026-12-06. Product docs (Claude Code, Claude API, Codex, Cursor) change often. Version-specific details are flagged.

Course overlap check: `26-context-window.json` already covers what limits the window, budgeting, "bigger isn't always better", managing a long conversation, and auto-compact basics. Those basics are: compaction summarises; what is kept, reloaded or forgotten; `/compact focus…`, `/clear`, `/context`, `/autocompact`; API threshold compaction at 150k by default; compaction is itself a request; and the cache after compaction. `25-prompt-caching.json` covers what breaks and keeps the cache. Each section below tags findings **[REPEATS]** or **[BEYOND]**.

## 1. What the LangWatch "Context Tax: When to Compact" post claims

### Takeaway
LangWatch's CTO measured his own Claude Code usage. He found that token cost rises with context size much faster than linearly (power-law exponent about 2.55). He also found that the context the agent actually uses per step stays flat at about 8k tokens, while compaction causes a real but temporary "fog" of rediscovery and user corrections. His recommendation is to compact at about 200k–450k tokens depending on the kind of work, rather than letting a 1M window fill up. **[BEYOND]**: none of these numbers are in the course yet.

### Cited Findings
**Who and what**
- The author is Rogerio Chaves, co-founder and CTO of LangWatch, writing on 2 Aug 2026. The data set is 2,451 agent sessions, 287,748 traced API calls, 873 compactions and 201 manually audited steps. It all comes from his own Claude Code use, mostly on the LangWatch codebase. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- Headline claims: "You should compact, and probably more often than you do." and "Each doubling of context costs roughly 6x more." He found no benefit that justified letting an agent run near 1M. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

**What the "context tax" is**
- The post gives no formal one-line definition. The idea is that every API call re-reads the whole accumulated context, so cost compounds with the number of steps. A 25-tool-call follow-up at 500k context is "25 x 500k, and increasing", not one request. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- Cached reads are about 10x cheaper, but "a cached token is still a token you buy again on every single step." — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

**The incident that started it**
- The author hit his session limit within minutes. Traces showed 2.25 billion tokens in one day, 82% of them from subagents.
- 1.14 billion of those tokens came from 2 forked subagents out of 34. One ran 10.7 hours with 1,301 API calls; the other ran 8.7 hours with 595 calls.
- The forked subagents started at 523k and 304k tokens, against about 30k for a fresh subagent. One peaked at 997,634 tokens, within 0.3% of the ceiling.
- At that worker's average context, one `pnpm test` cost about 568,000 tokens.
- — all from [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

**Cost curve**
- Total tokens spent to *reach* a given context size: median 1.4M to reach 100k, 9M to reach 200k, 338M to reach 800k. A power-law fit gives an exponent of 2.55 (R² 0.994); sub-ranges give 2.36–2.66. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- Why the cost grows faster than quadratically: the context added per step falls from about 3,200 tokens (below 50k) to about 1,470 tokens (above 200k). Late growth therefore arrives in many small steps, and each one pays for the full window. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- The "tax rate" (tokens read per output token) is U-shaped. It bottoms out near 75k at 217:1 and reaches 2,290:1 at 900k. Very small windows (<50k) are also inefficient. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- Step counts vary a lot. Across 2,107 subagents the median was 20 API calls, p90 72, p99 359 and the maximum 1,545. The top 10% of subagents made half of all calls. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

**Used context stays flat**
- The window grew 16.6x (38,886 → 644,962 tokens), but the context the agent actually used per step only went from 7,949 to 8,452 tokens. The share in use fell from 47.5% (below 50k) to 2.5% (above 600k). The minimum needed per step was about 1,500 tokens. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- Reference distance: across 10,037 repeat file references, the median was 7,430 tokens back. A 100k window catches 72.4% of them, 200k catches 77.6% and 500k catches 82.6%. A 200k window gets 94% of what any window can reach, and coverage per unit of cost peaks at 240k. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- Verbatim dependence: 28 of 195 judged steps (14%) needed exact old context, mostly for exact-string edits and literal commands. PR-driving work showed 2%. In a counterfactual that keeps the last 30k and replaces the rest with a 5k summary, 85% of steps were unaffected, 15% were slightly degraded, 4 of 195 were materially degraded and none became impossible. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

**What compaction costs: the "fog"**
- Across 873 compactions, the median compaction turned a 574,875-token window into a 4,382-token summary, so under 1% survived. It took a median 142 s. Afterwards, for about 28 steps, the agent re-read files and rebuilt its state ("rediscovery"). — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- User corrections: 41.9% of user messages in the 5 steps after a compaction contained a correction, against a 17.7% baseline (2.37x). Corrections stayed elevated for 30 or more steps and had not fully recovered by step 120. Tool error rates stayed flat at 2.6–3.2%, so the calls still worked but the decisions got worse. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- The share of steps spent in the fog depends on the threshold: about 29% at a 220k threshold (a 105-step cycle) and about 9% at 577k (a 348-step cycle). — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

**Thresholds**
- The cost-optimal threshold is 220k (anything from 170k to 316k is within 10% of the optimum). Compacting 90k too early costs 1.79x the optimum; compacting 96k too late costs 1.10x. **Letting a 1M window fill is 2.3x worse than compacting at 220k.** — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- The optimum depends on how much one compaction disrupts the work:

  | Steps lost per compaction | Optimal threshold |
  |---|---|
  | 28 | 220k |
  | 31 | 232k |
  | 65 | 350k |
  | 113 | 500k |
  | 138 | 577k |
  | 145 | 600k |

  Under a revised model where each compaction costs 55 steps, the optimum is 314k (239k–453k is within 10%), with a floor of about 146k. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- Suggested thresholds by kind of work: driving a PR 200–250k; research 250–300k; QA and dogfooding 250–350k; building 300–450k; code understanding 300–450k. Below about 200k, the fog eats working time. Above about 600k, the extra cost buys a benefit he could not find. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

**Recommended workflow**
- Be deliberate about which work earns a large window.
- Choose a threshold per kind of work, not one global number.
- "When you are unsure, err late."
- Don't compact constantly; there is a floor.
- The bigger lever: keep a 30–60k verbatim tail instead of a 4.4k digest. Under his model, compacting at 350k with a 60k tail costs 25% less per unit of work than 600k with a digest.
- Start subagents fresh rather than forking a loaded parent.
- — all from [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- Companion paper with the cost model: "Finding the Optimal Context Window for Coding Agents". Tracking tool: `npx langwatch claude`. — [LangWatch research](https://langwatch.ai/research/finding-the-optimal-context-window), [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

**Caveats the author states**
- The data comes from one user. He expects the *shapes* (power law, flat used context, post-compaction spike) to transfer better than the constants.
- Kind of work and window size are confounded.
- The audit has survivorship bias.
- The correction data is observational.
- — all from [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

### Inferences
- The post contains a tension worth teaching. Compacting *more often* saves tokens. But a summary that is too small and too early creates "fog", and the post's own advice is to err late. The resolution is to compact at a moderate threshold and keep a verbatim tail.
- "Each doubling costs ~6x" is consistent with the exponent: 2^2.55 ≈ 5.9.
- For slides, the strongest beginner image is the incident: one forked subagent re-reading about 568k tokens for every `pnpm test`.
- LangWatch's 200–450k range lines up closely with Claude Code's newer default "auto" window of 400k (see section 3). That gives the course independent corroboration from the vendor.

### Gaps
- I did not read the companion paper, so its method details are unverified beyond what the blog states.
- The post does not publish prices or dollar figures.
- The numbers are not independently replicated.

## 2. Context rot and long-context degradation: the evidence

### Takeaway
Several independent benchmarks show that models use long inputs less reliably as length grows, even on simple retrieval tasks, well before the advertised window is full. This is the *quality* half of the context tax. **[REPEATS, partly]**: "Bigger isn't always better" covers the idea; the specific numbers below may be new.

### Cited Findings
- **Chroma, "Context Rot"** (14 Jul 2025; Hong, Troynikov, Huber; 18 models including GPT-4.1, Claude 4, Gemini 2.5 and Qwen3): "Across all experiments, model performance consistently degrades with increasing input length." — [Chroma](https://www.trychroma.com/research/context-rot)
  - Needles with lower similarity to the question degrade faster as input grows. — [Chroma](https://www.trychroma.com/research/context-rot)
  - Even one distractor reduces performance, and four compound the drop. — [Chroma](https://www.trychroma.com/research/context-rot)
  - Shuffled (incoherent) haystacks beat coherent ones across all 18 models. — [Chroma](https://www.trychroma.com/research/context-rot)
  - LongMemEval: the full prompt averaged about 113k tokens, against about 300 tokens for a focused prompt containing only the relevant part. All models did significantly better on the focused version. — [Chroma](https://www.trychroma.com/research/context-rot)
  - Their conclusion: "Whether relevant information is present in a model's context is not all that matters." — [Chroma](https://www.trychroma.com/research/context-rot)
- **NoLiMa** (Adobe Research, arXiv 2502.05167, ICML 2025) tests retrieval where the question shares no literal words with the answer. At 32k tokens, 11 of 13 models drop below 50% of their short-context baseline. GPT-4o falls from 99.3% to 69.7%. "Effective length" is the longest context where a model keeps at least 85% of its base score. — [arXiv](https://arxiv.org/html/2502.05167v3), [HF dataset card](https://huggingface.co/datasets/amodaresi/NoLiMa/blob/main/README.md?code=true). An earlier version says 10 of 12 models; the counts differ by paper version.
- **Lost in the Middle** (Liu et al., TACL 2023/2024) uses multi-document QA and key-value retrieval. Performance is "often highest when relevant information occurs at the beginning or end of the input context" and degrades in the middle, even for long-context models. — [arXiv 2307.03172](https://arxiv.org/abs/2307.03172)
- Anthropic: as tokens increase, "the model's ability to accurately recall information from that context decreases". Context is an "attention budget", and "Every new token introduced depletes this budget by some amount." — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- The Claude API compaction docs give "response quality degrades as a conversation grows" as a reason to compact. — [Claude API Compaction](https://platform.claude.com/docs/en/build-with-claude/compaction)

### Inferences
- For coding agents, rot compounds with LangWatch's finding that only 2.5–8% of a huge window is ever used. Most of the window is noise and distractors, which is exactly the condition Chroma shows hurts models.

### Gaps
- I did not fetch exact numbers from RULER or the Lost-in-the-Middle paper (only its abstract), so its U-curve accuracy values are not cited.
- Most of these benchmarks predate the 2026 models (Opus 5.5 and others). Newer models may degrade less; I found no 2026 replication.

## 3. How real coding agents compact today

### Takeaway
Claude Code compacts automatically near its "auto-compact window". **[BEYOND]**: as of late 2026, this is about 400k (it fires at about 367k) on 1M-context models, chosen to reduce cost. The course should check that its auto-compact slide matches this. `/compact`, `/clear`, `/rewind` summarise-from-here and `/autocompact` give manual control. The Claude API offers on-demand and threshold compaction plus context editing. Codex and Cursor have similar features that are less well documented.

### Cited Findings
**Claude Code: auto-compact thresholds** [BEYOND, version-specific]
- On current 1M-native models (Fable, Sonnet 5+, Haiku 5.5, Opus 4.7+), the default `auto` window is 400k, "so your session compacts near 400K tokens". "On `auto` at 400K, compaction runs at about 367K tokens." It exists "to lower the cost of long sessions".
- To opt out, run `/autocompact 1M`; compaction then runs at about 967k.
- Sonnet 4.6 and Opus 4.6 without extended context compact at 200k.
- The window can be set with `/autocompact 500k`, `--autocompact`, the `autoCompactWindow` setting, or `CLAUDE_CODE_AUTO_COMPACT_WINDOW`. The minimum is 100k.
- Sessions on versions before v2.1.334 default to 1M.
- — [Claude Code model config](https://code.claude.com/docs/en/model-config)

**Claude Code: what survives compaction** [REPEATS mostly]
- After compaction, the following still apply or are reloaded:
  - The system prompt still applies.
  - Project-root CLAUDE.md and auto memory are re-injected from disk.
  - The plan-mode plan is re-injected.
  - Up to 5 most recently modified files are re-read; a file over 5k tokens comes back as a path reference only.
  - Invoked skill bodies are re-injected, capped at 5k per skill and 25k in total.
  - SessionStart hooks matching `compact` run again.
- Path-scoped rules and nested CLAUDE.md files are summarised away until they reload on demand.
- Docs example: 22,225 tokens before `/compact`, 17,095 after, including a 1,725-token summary.
- — [Claude Code context window](https://code.claude.com/docs/en/context-window)

**Claude Code: manual tools**
- `/compact focus on the auth bug fix`.
- `/rewind` → "Summarize from here / up to here" (partial compaction) **[possibly BEYOND]**.
- `/clear` between unrelated tasks.
- Delegating large reads to subagents.
- A "# Compact instructions" section in CLAUDE.md.
- — [Claude Code context window](https://code.claude.com/docs/en/context-window), [Claude Code costs](https://code.claude.com/docs/en/costs)

**Claude Code: idle compaction** [BEYOND]
- Claude Code can compact a long conversation left idle on the 1-hour cache TTL. This is controlled by `idleCompaction` (v2.1.290+). — [Claude Code prompt caching](https://code.claude.com/docs/en/prompt-caching)

**Claude Code: `/usage` recommendations** [BEYOND]
- The `/usage` command can recommend "Compact before you step away · run /compact". — [Claude Code costs](https://code.claude.com/docs/en/costs)

**Anthropic's description of Claude Code compaction**
- It "preserves architectural decisions, unresolved bugs, and implementation details", discards redundant tool outputs, and continues with "the five most recently accessed files." — [Anthropic, Effective context engineering](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

**Claude API**
- Three ways to compact:
  - On demand: beta header `compact-2026-09-04`, top-level `compaction` parameter; "Use on-demand compaction wherever it is available".
  - At a token threshold.
  - Your own summariser.
- On-demand compaction supports keeping recent turns verbatim and running in the background.
- Context editing clears old tool results or thinking blocks by rule instead.
- — [Claude API Compaction overview](https://platform.claude.com/docs/en/build-with-claude/compaction)
- **Threshold compaction**
  - Default trigger is 150,000 input tokens; the minimum is 50,000. **[REPEATS]**
  - `instructions` *replaces* the default prompt rather than adding to it. **[BEYOND]**
  - `pause_after_compaction` lets you re-insert recent turns. **[BEYOND]**
  - Default summary prompt (one variant): "...provide continuity so you can continue to make progress... Write down anything that would be helpful, including the state, next steps, learnings etc." **[BEYOND]**
  - — [Claude API threshold compaction](https://platform.claude.com/docs/en/build-with-claude/compaction-threshold)
- Older beta identifiers `compact_20260112` / `compact-2026-01-12` appear in search snippets. These look superseded; flag them as possibly outdated. — [search results, Claude API docs](https://platform.claude.com/docs/en/build-with-claude/compaction-threshold)

**Codex CLI (OpenAI)**
- Config keys:
  - `model_auto_compact_token_limit`: "Token threshold that triggers automatic history compaction (unset uses model defaults)".
  - `model_auto_compact_token_limit_scope`: `total` by default.
  - `model_post_turn_compact_threshold_percent`: turn-end compaction, off by default.
  - `compact_prompt` and `experimental_compact_prompt_file`: override the compaction prompt.
  - `remote_compaction` provider capability.
- — [Codex config reference](https://learn.chatgpt.com/docs/config-file/config-reference.md)
- The default numeric threshold is not stated officially. Third-party posts disagree: about 200k, 80% of the window, 244,800 on a 1.05M window, and a cap at 90% of the window. All unverified. — [Daniel Vaughan blog](https://codex.danielvaughan.com/2026/04/16/codex-cli-context-compaction-tuning-long-sessions/), [OpenAI community](https://community.openai.com/t/why-does-codex-report-a-258-400-token-context-window-for-gpt-5-6-sol/1394346)
- A user issue reports that auto-compaction firing mid-task caused context loss. — [GitHub issue #4106](https://github.com/openai/codex/issues/4106)

**Cursor**
- Cursor automatically summarises older messages when a chat exceeds the context window. — [Cursor docs](https://docs.cursor.com/agent/chat/summarization)
- Manual `/summarize` arrived in Cursor 1.6. — [Cursor changelog 1.6](https://www.cursor.com/changelog/1-6)
- Staff on the forum advise running it at natural task boundaries. In the CLI, calling it mid-task stops the work. — [Cursor forum](https://forum.cursor.com/t/calling-summarize-while-work-is-being-done-stops-it-instead-of-queueing-it/163978.md)

### Inferences
- Every major agent has converged on the same design: an automatic threshold, a manual compact command, and custom compaction instructions. That makes it a stable concept to teach.
- The vendor default moving from "fill 1M" to about 400k is a real-world echo of LangWatch's thesis.

### Gaps
- I did not verify the Codex default threshold or the details of the `/compact` command from official docs.
- Cursor's current summarisation trigger percentage is undocumented.
- Not checked: the Claude API context-editing parameters and the memory tool's current status (GA vs beta).

## 4. Anthropic's "Effective context engineering for AI agents" (29 Sep 2025)

### Takeaway
Anthropic frames context as a finite "attention budget". It names three techniques for long-horizon work: compaction, structured note-taking, and sub-agents, plus just-in-time retrieval. **[REPEATS/BEYOND mix]**: compaction overlaps the course; note-taking and sub-agent summary sizes are probably new.

### Cited Findings
- **Compaction**
  - Definition: "taking a conversation nearing the context window limit, summarizing its contents".
  - Tuning advice: start by "maximizing recall", then improve precision.
  - Tool-result clearing is "one of the safest lightest touch forms of compaction."
  - — [Anthropic](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- **Structured note-taking**: the agent "regularly writes notes persisted to memory outside of the context window", for example to-do lists or "a NOTES.md file". In the Pokémon example, the agent tracks progress such as "Pikachu has gained 8 levels toward the target of 10", then reads its notes after a context reset and continues. The post also mentions a file-based memory tool (beta at the time). — [Anthropic](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- **Sub-agents**: they explore with clean windows, can use tens of thousands of tokens, and return "a condensed, distilled summary", "often 1,000-2,000 tokens." — [Anthropic](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- **Just-in-time retrieval**: the agent keeps "lightweight identifiers (file paths, stored queries, web links, etc.)" and loads data at runtime. A hybrid approach is recommended: CLAUDE.md up front, plus glob and grep. — [Anthropic](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

### Inferences
- LangWatch's warning about *forked* subagents (which start at 300–500k tokens) sharpens Anthropic's sub-agent advice. A subagent's value comes from a *clean* window, and forking throws that away.

### Gaps
- None material.

## 5. Cost: compaction, prompt caching and per-turn growth

### Takeaway
The per-turn cost of a long session scales with the whole context, cached or not. Compaction rebuilds the conversation part of the cache but makes every later turn far cheaper. The cost of the compaction call itself depends mainly on whether the cache is warm. **[REPEATS, mostly]**: the prompt caching chapter and the auto-compact slide already say compaction invalidates the conversation cache and that a warm-cache compaction is cheap. The per-turn growth numbers and the cold-cache case are **[BEYOND]**.

### Cited Findings
- "Claude Code sends your full conversation with every request... a one-line question in a session that has been open all day still draws usage for the whole conversation." — [Claude Code costs](https://code.claude.com/docs/en/costs)
- `/compact` "reads the conversation it summarizes, so compacting a large context is itself a large request. When you want a fresh start instead of continuity, `/clear` costs nothing." — [Claude Code costs](https://code.claude.com/docs/en/costs)
- **What compaction does to the cache**
  - Compaction "invalidates the conversation layer". Project context (CLAUDE.md) is reloaded and its cache rebuilt; the system prompt usually stays cached.
  - With a warm cache, a mid-session `/compact` "costs a fraction of what the context size suggests". After a break longer than the TTL, the summarisation reprocesses the history uncached, which is why `/compact` "costs the most when you resume an old session". **[BEYOND]**
  - Tip: "save `/compact` for natural breaks between tasks". To abandon a path, use `/rewind`, which truncates back to an already-cached prefix.
  - — [Claude Code prompt caching](https://code.claude.com/docs/en/prompt-caching)
- `/usage` now reports "expected rebuilds (compaction or tool-result clearing)" separately from cache misses (v2.1.251+). — [Claude Code costs](https://code.claude.com/docs/en/costs)
- API usage counting: the compaction step is a separate `usage.iterations` entry that the top-level counts do *not* include. Docs example: a compaction iteration of 180,000 input + 3,500 output, then a message of 23,000 input. Add `cache_control` to the compaction block and at the end of the system prompt to keep caching across compactions. — [Claude API threshold compaction](https://platform.claude.com/docs/en/build-with-claude/compaction-threshold)
- LangWatch worked numbers: one `pnpm test` at about 568k average context; 25 tool calls at 500k means ≥12.5M tokens read; letting 1M fill is 2.3x the cost of compacting at 220k. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)

### Inferences
- A simple worked example (my arithmetic, not from a source): 30 more steps at 400k context read about 12M tokens. After compacting to about 20k (system + CLAUDE.md + summary + files), the same 30 steps read about 0.6–1M. That is roughly 12–20x fewer input tokens, before the one-off cost of the compaction call. Cache-read discounts lower both sides equally, so they do not change the ratio.

### Gaps
- I did not fetch current per-token prices for cache read and cache write, so there is no dollar example. The course's prompt caching chapter may already have them.

## 6. Practical rules: when to compact vs clear vs start fresh

### Takeaway
Compact at natural breaks between subtasks, with a focus instruction, when continuity matters. Use `/clear` (or a new session) for unrelated work. For multi-session work, persist progress to files (notes, plan, handoff) so a fresh session can rebuild state cheaply. Avoid compacting mid-edit, because exact strings matter there. **[Partly REPEATS]**: "Managing a long conversation" likely covers clear between tasks. Thresholds by kind of work, the verbatim tail, the fog, and handoff via files are **[BEYOND]**.

### Cited Findings
- **Compact between tasks**
  - Run `/compact` "at a natural break in your work, such as between tasks, instead of waiting for auto-compaction to trigger mid-task." — [Claude Code prompt caching](https://code.claude.com/docs/en/prompt-caching)
  - Cursor staff give the same advice. — [Cursor forum](https://forum.cursor.com/t/how-does-summarize-actually-work/167893)
  - A Codex user reports quality loss when compaction fires mid-task. — [GitHub #4106](https://github.com/openai/codex/issues/4106)
- **Clear for unrelated work**: "Stale context wastes tokens on every subsequent message"; use `/rename` before `/clear` and `/resume` later. — [Claude Code costs](https://code.claude.com/docs/en/costs)
- **Steer the summary**: `/compact focus on…`, or a "# Compact instructions" section in CLAUDE.md, e.g. "focus on test output and code changes". — [Claude Code costs](https://code.claude.com/docs/en/costs)
- **What a summary should keep**
  - "state, next steps, learnings" (the API's default prompt). — [Claude API](https://platform.claude.com/docs/en/build-with-claude/compaction-threshold)
  - "architectural decisions, unresolved bugs, and implementation details". — [Anthropic](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
  - Exact strings needed for edits and commands: 14% of steps depended on them. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- **Keep a verbatim tail**: keep the recent 30–60k tokens word for word, not only a digest. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
  - Claude Code's "Summarize up to here" and the API's "Compaction that keeps recent turns" implement this. — [Claude Code context window](https://code.claude.com/docs/en/context-window), [Claude API](https://platform.claude.com/docs/en/build-with-claude/compaction)
- **Make important rules survive compaction**: put must-survive rules in the project-root CLAUDE.md, not in path-scoped rules, and put key skill instructions at the top of `SKILL.md` (truncation keeps the start). — [Claude Code context window](https://code.claude.com/docs/en/context-window)
- **Write progress to files**: NOTES.md, to-do lists, and reading notes after a reset. — [Anthropic](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)
- **Use clean subagents**: delegate verbose work (tests, logs, docs) to subagents and start them fresh, not forked. — [Claude Code costs](https://code.claude.com/docs/en/costs), [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- **Expect a correction spike after compaction**: watch the agent more closely for about 30 steps after it compacts. — [LangWatch](https://langwatch.ai/blog/context-tax-when-to-compact)
- **Rewind rather than compact a dead end**: `/rewind` to drop it. — [Claude Code prompt caching](https://code.claude.com/docs/en/prompt-caching)

### Inferences
Suggested slide structure for the course author:

1. **"The context tax"**: every step re-reads the whole window. Show the power-law chart (100k → 1.4M, 200k → 9M, 800k → 338M tokens to get there) and the flat ~8k "actually used" line.
2. **"Compaction has a price too"**: <1% of the window survives; about 28 steps of rediscovery; corrections rise 2.37x. Then the sweet spot: about 200–450k by kind of work, and Claude Code's own default moving to about 400k.
3. **"A compaction playbook"**:
   - Compact at task boundaries with a focus.
   - Keep a recent tail.
   - Persist notes and a plan to files.
   - `/clear` for unrelated work.
   - Use fresh (not forked) subagents for noisy work.
   - Rewind dead ends.

A good narrated example is the forked subagent paying about 568k tokens for every `pnpm test`.

A "handoff doc" for starting a fresh session follows logically from the note-taking advice.

### Gaps
- I found no official Anthropic doc that prescribes a specific "handoff document" workflow under that name. The closest are NOTES.md/memory, the plan-mode plan (which survives compaction) and `/rename` + `/resume`. The course's existing "Tickets and build: small steps, fresh context" slide (AI skills chapter) may already cover fresh-context hand-offs.
- I found no controlled study (as opposed to observational data) of compacting at a fixed trigger. LangWatch itself flags this.
