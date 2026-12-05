# Other coding agents and research on coding-agent design (gap check for "The internals of coding agents", as of Dec 2026)

Chapter checked: `src/content/chapters/27-coding-agents.json` (9 slides: loop; 200-line agent; read/write/edit/run; one task traced; the harness; inside one request; tool definitions are prompt; system prompt + CLAUDE.md/AGENTS.md; plan mode/skills/sub-agents/compaction/hooks). Sibling chapters 28 (advanced context), 29 (skills/CLI), 30 (customising), 32 (security), 33 (background agents) are "Coming soon" stubs; 31 (agentic review) is written. Topics whose natural home is a sibling are flagged below.

What the chapter already covers well: the loop, harness vs model, exact-string edit and why (briefly), Bash as general tool, stop conditions, request anatomy, tool-definition cost, AGENTS.md, plan mode/skills/sub-agents as text+tools. It mentions Grep/Glob search only in one line and verification only in one sentence.

## How do Codex, Cursor, Aider, OpenHands, SWE-agent, Cline and Gemini CLI implement the loop, tools, edits, search and context?

### Takeaway
All of them run the same model-in-a-loop; they differ mainly in (a) how the model edits files (exact string replace vs patch/diff vs whole-file vs a separate "apply" model), (b) how relevant code is found (agentic grep/read vs embedding index vs a ranked "repo map"), and (c) how tool output is kept from flooding the context. These three choices are the clearest gaps in the chapter.

### Cited Findings

**OpenAI Codex CLI (loop, request, caching, compaction)** — Jan 23, 2026 post by Michael Bolin
- The loop cycles model call -> tool call until the model returns an assistant message instead of a tool call; one turn can contain many iterations. — [OpenAI: Unrolling the Codex agent loop](https://openai.com/index/unrolling-the-codex-agent-loop/)
- Request has three fields: `instructions`, `tools`, `input`. Tools include `shell`, `update_plan` (built-in plan/to-do tool), `web_search`, and MCP tools named like `mcp__weather__get-forecast`. — [same](https://openai.com/index/unrolling-the-codex-agent-loop/)
- Before the user message, `input` gets: a developer "permissions" message describing the sandbox; optional developer instructions from config; a user message with aggregated AGENTS.md (gathered from `$CODEX_HOME` and each folder from git root to cwd, default limit "32 KiB"); and an `<environment_context>` message (cwd, shell). — [same](https://openai.com/index/unrolling-the-codex-agent-loop/)
- Codex does not use `previous_response_id`; it resends the full history every call (stateless; supports Zero Data Retention). Prompt caching only matches exact prefixes, so changes are appended as new messages rather than editing earlier ones; changing tools mid-conversation, the model, sandbox config, approval mode or cwd breaks the cache. A bug listing MCP tools in inconsistent order caused cache misses. — [same](https://openai.com/index/unrolling-the-codex-agent-loop/)
- The post concedes the JSON sent is "quadratic" over a conversation; with cache hits sampling cost is linear. Compaction: early versions needed manual `/compact`; now Codex automatically calls a `/responses/compact` endpoint when `auto_compact_limit` is exceeded, which returns an opaque encrypted `compaction` item that replaces prior input. — [same](https://openai.com/index/unrolling-the-codex-agent-loop/)
- The sandbox applies only to the built-in shell tool; MCP tools are not sandboxed by Codex and must enforce their own guardrails. — [same](https://openai.com/index/unrolling-the-codex-agent-loop/)

**Codex / OpenAI edit format: `apply_patch` (V4A diff)**
- OpenAI's `apply_patch` tool: model emits `apply_patch_call` items with `create_file`, `update_file` (a V4A diff with `@@` hunks, context lines, -/+ lines) or `delete_file`. "Your patch harness is responsible for interpreting the V4A diff format and applying changes." Failures are returned with `status: "failed"` and a clear message (e.g. "Error: Invalid Context:") so the model can retry. No quantitative reliability claims are made. — [OpenAI docs: Apply patch tool](https://developers.openai.com/api/docs/guides/tools-apply-patch)
- GPT-4.1-era guidance (via a cookbook mirror, not the official page): use the `*** Begin Patch` / `*** Update File:` envelope and code context instead of line numbers ("GPT-4.1 does not rely on them"). — [HF mirror of OpenAI cookbook](https://huggingface.co/recursivelabsai/openai-cookbook-pro/blob/36cdf5a25daab0fcf432d0faffa883f83548e394/code_fixing_and_diff.md) (secondary; verify)
- Third-party write-up says Codex's apply_patch supports multi-file edits and renames in one patch. — [Daniel Vaughan blog, Mar 31 2026](https://codex.danielvaughan.com/2026/03/31/codex-cli-apply-patch-v4a-diff-format/) (unverified secondary)

**Cursor: separate "apply" model and codebase indexing**
- (May 14, 2024) Cursor splits an edit in two: a frontier model plans the change, a specialised fine-tuned "fast apply" model rewrites the whole file with it. Reasons models struggle with diffs: fewer tokens to "think" in, diffs rarer than full files in training data, and line numbers are hard for tokenizers/models. They tried Aider-style search/replace hunks; "most models produced inaccurate diffs" (Claude Opus did well). — [Cursor: Instant Apply](https://cursor.com/blog/instant-apply)
- Speed: ~1,000 tokens/s (~3,500 chars/s) on a 70B model via "speculative edits" (predicting unchanged code from the original file instead of a draft model): ~13x faster than vanilla Llama-3-70B, ~9x faster than their earlier GPT-4 speculative-edits deployment. — [same](https://cursor.com/blog/instant-apply)
- (Nov 6, 2025) Cursor's semantic (embedding) search for its agent: answer accuracy +12.5% on average (6.5% to 23.5% depending on model) vs grep alone; code retention +0.3% overall and +2.6% on codebases with 1,000+ files; dissatisfied follow-ups +2.2% without semantic search. Cursor concludes grep + semantic search together give "the best outcomes". — [Cursor: Improving agent with semantic search](https://cursor.com/blog/semsearch)

**Aider: edit formats and repo map**
- Edit formats: `whole` (return the full file; simple but "slow and costly"), `diff` (SEARCH/REPLACE blocks), `diff-fenced` (path inside fence, for Gemini), `udiff` (simplified unified diff, used for GPT-4 Turbo to reduce placeholder "lazy" comments), `editor-diff`/`editor-whole` used in architect mode, where an architect model reasons in plain text and an editor model turns it into formatted edits. — [Aider: Edit formats](https://aider.chat/docs/more/edit-formats.html)
- Benchmark (GPT-4 Turbo `gpt-4-1106-preview`, late 2023; page undated): unified diffs scored 61% with lazy comments on 4 tasks vs SEARCH/REPLACE 20% with lazy comments on 12 tasks — the edit format alone tripled the score for that model. — [Aider: Unified diffs make GPT-4 Turbo 3X less lazy](https://aider.chat/docs/unified-diffs.html)
- Repo map: a concise map of the repo's most important classes/functions with signatures, sent with each request; files are graph nodes with dependency edges, ranked by a graph-ranking algorithm, keeping identifiers most referenced by other code; budget `--map-tokens` default 1k tokens, expanded when no files are in the chat. — [Aider: Repository map](https://aider.chat/docs/repomap.html)

**SWE-agent: the agent-computer interface (ACI)** — Yang et al., NeurIPS 2024
- Argues LM agents are a new kind of user that benefits from interfaces designed for them, as humans benefit from IDEs. 12.5% pass@1 on SWE-bench (full) and 87.7% on HumanEvalFix at the time. — [arXiv 2405.15793](https://arxiv.org/abs/2405.15793)
- Ablations on SWE-bench Lite (GPT-4 Turbo, full config 18.0%): edit without linting 15.0% (-3.0); no edit command 10.3% (-7.7); search "summarized" 18.0% vs iterative 12.0% vs no search tools 15.7%; file viewer 100 lines 18.0% vs 30 lines 14.3% vs full file 12.7%; context = last 5 observations 18.0% vs full history 15.0%; no demonstration 16.3%. — [SWE-agent paper, Table 3](https://arxiv.org/html/2405.15793v3)
- Four ACI principles: simple actions with few options and concise docs; compact actions (few steps); informative but concise feedback; guardrails that stop error propagation (e.g. syntax check that rejects an edit that breaks the file). — [same](https://arxiv.org/html/2405.15793v3)
- 51.7% of trajectories (185/294) had at least one failed edit; an edit attempt eventually succeeds 90.5% of the time, but only 57.2% after one failed edit; cascading failed edits are 23.4% of failures on unresolved instances. — [same](https://arxiv.org/html/2405.15793v3)

**mini-swe-agent (same team, counterpoint)**
- ~"100 lines of python", no tools other than bash, no tool-calling API needed; each action runs as an independent `subprocess.run` (no persistent shell), linear history; claims ">74% on SWE-bench verified" (model/config not stated on the page). — [GitHub: SWE-agent/mini-swe-agent](https://github.com/SWE-agent/mini-swe-agent)

**Anthropic's SWE-bench agent (Jan 6, 2025)**
- Minimal scaffold: two tools, Bash and `str_replace_editor` (view, create, str_replace, insert, undo_edit); prompt suggests explore -> reproduce the error -> edit -> rerun the reproduction -> check edge cases; loop until the model says done or exceeds 200k context. 49% SWE-bench Verified (previous SOTA 45%); same scaffold gave 33% for old 3.5 Sonnet and 22% for Claude 3 Opus. — [Anthropic: Raising the bar on SWE-bench Verified](https://www.anthropic.com/engineering/swe-bench-sonnet)
- Tool-design lessons: require absolute paths ("poka-yoke") because the model got relative paths wrong after `cd`; exact-match string replacement (unique match, clear errors) was the most reliable edit strategy they tried; spend as much effort on tool descriptions as on human UIs. — [same](https://www.anthropic.com/engineering/swe-bench-sonnet)

**OpenHands**
- Generalist agent built on CodeAct (actions expressed as code in a unified action space), connected to the environment through a small set of general actions; ICLR 2025. — [arXiv 2407.16741](https://arxiv.org/html/2407.16741v3)
- 2025 Software Agent SDK redesign: event-sourced state with deterministic replay, immutable agent config, typed tools with MCP (MLSys 2026). — [arXiv 2511.03690](https://arxiv.org/abs/2511.03690)
- Context condensation: LLM summarises older history once it exceeds a limit; reported "up to 2x" per-turn API cost reduction, with per-turn cost bounded instead of climbing; on a SWE-bench Verified subset 54% solved vs 53% baseline (vendor-reported, small subset). — [OpenHands blog](https://openhands.dev/blog/openhands-context-condensensation-for-more-efficient-ai-agents); [SDK docs](https://docs.openhands.dev/sdk/guides/context-condenser)
- Independent study: simple observation masking (hide old tool outputs) halves cost vs raw agent while matching performance, and LLM summarisation does not consistently beat it. — [arXiv 2508.21433](https://arxiv.org/html/2508.21433v3)

**Cline**
- (May 27, 2025) Deliberately does not index the codebase with embeddings: chunking splits related code apart, indexes go stale, a vector index is a second copy of sensitive code; instead the agent explores like a developer (reads files, follows imports, traces callers). Concedes RAG can save tokens. — [Cline blog](https://cline.bot/blog/why-cline-doesnt-index-your-codebase-and-why-thats-a-good-thing)

**Claude Code (for contrast)**
- Boris Cherny (Latent Space podcast, May 2025): early Claude Code used a local vector index, then switched to agentic search (grep/glob/read), which did better "by a lot", backed by "some internal benchmarks also, but mostly vibes"; also avoids indexing/staleness burden. Trade-off: more tokens and latency. — [OfficeChai report](https://officechai.com/ai/claude-researcher-explains-how-agentic-search-performed-better-than-rag-for-code-generation/) (secondary report of podcast)

### Inferences
- Edit format is a real design axis the chapter only half-covers: it explains exact-string Edit but not that others use patches (Codex V4A), whole-file rewrite by a second model (Cursor), or several selectable formats (Aider), nor the evidence that the format changes scores (Aider 20% -> 61%; SWE-agent no-edit-command 10.3% vs 18.0%).
- Code search is the biggest missing slide: "how does the agent find the right file in a 10,000-file repo?" Three answers (agentic grep/read: Claude Code, Cline, Codex; embedding index + grep: Cursor; ranked symbol map: Aider) with real trade-offs (staleness, privacy, tokens, latency) and data (Cursor +12.5%).
- The "tool definitions are prompt" slide could gain SWE-agent's evidence that the *shape of tool output* matters too: 100-line windows beat whole files (18.0 vs 12.7), summarised search beats iterative, and a lint guardrail adds 3 points.
- Codex's `update_plan` is a direct analogue of a to-do tool; the chapter only shows "to-do lists" in a figure alt text.

### Gaps
- Gemini CLI internals (tools, edit tool, search, 1M-token context use) not researched within budget; no source collected.
- Cursor agent's current (2026) edit/apply pipeline not verified; Instant Apply data is from May 2024 and may be superseded.
- Codex cloud's container setup and the details of Codex sandbox modes (workspace-write, on-request) were not fetched; OpenAI's post defers them to a future post.
- Codex CLI system prompt file (`codex-rs/core/prompt.md`) returned 404; could not quote its guidance on testing/validation.

## What do papers and blogs show about which design choices matter?

### Takeaway
Evidence points to: interface (tool) design and edit format move scores by large margins on the same model; simple scaffolds with a strong model now score very high (mini-swe-agent bash-only >74% Verified); non-agent fixed pipelines (Agentless) were competitive in 2024; context management mostly affects cost; and benchmark numbers themselves are now suspect.

### Cited Findings
- Interface/ACI ablations: same model 10.3%-18.0% on SWE-bench Lite depending on editor, search and viewer design. — [SWE-agent paper](https://arxiv.org/html/2405.15793v3)
- Edit format: GPT-4 Turbo 20% (search/replace) vs 61% (udiff) on Aider's refactoring benchmark. — [Aider](https://aider.chat/docs/unified-diffs.html)
- Model matters as much as scaffold: Anthropic's identical scaffold gave 22% (Claude 3 Opus), 33% (3.5 Sonnet), 49% (upgraded 3.5 Sonnet) on Verified. — [Anthropic](https://www.anthropic.com/engineering/swe-bench-sonnet)
- Agentless (Jul 2024): fixed three-phase pipeline, localisation -> repair -> patch validation (generate reproduction tests, run them, pick a patch), no model-chosen actions or complex tools; 32.00% (96 issues) on SWE-bench Lite at ~$0.70 per issue, best among open-source approaches at the time. — [arXiv 2407.01489](https://arxiv.org/abs/2407.01489)
- Thin harness trend: mini-swe-agent, bash only, ~100 lines, >74% Verified. — [GitHub](https://github.com/SWE-agent/mini-swe-agent); Anthropic's 2025 aim was to "give as much control as possible to the language model itself, and keep the scaffolding minimal." — [Anthropic](https://www.anthropic.com/engineering/swe-bench-sonnet)
- Search: Cursor reports semantic search + grep beats grep alone (+12.5% accuracy avg). — [Cursor](https://cursor.com/blog/semsearch); Claude Code team reports agentic search beat its earlier vector index (mostly anecdotal). — [OfficeChai](https://officechai.com/ai/claude-researcher-explains-how-agentic-search-performed-better-than-rag-for-code-generation/). These conflict at the level of "is an index worth it"; both agree grep-style search is essential.
- Context: SWE-agent keeping only the last 5 observations beat full history (18.0 vs 15.0). — [SWE-agent](https://arxiv.org/html/2405.15793v3); observation masking halves cost with no loss. — [arXiv 2508.21433](https://arxiv.org/html/2508.21433v3)
- Verification: Anthropic's prompt explicitly tells the model to reproduce the bug and rerun the reproduction after editing [Anthropic](https://www.anthropic.com/engineering/swe-bench-sonnet); Agentless's final phase is patch validation with reproduction and regression tests [arXiv 2407.01489](https://arxiv.org/abs/2407.01489); SWE-agent's lint guardrail rejects syntactically broken edits (+3 points). — [SWE-agent](https://arxiv.org/html/2405.15793v3)
- Benchmarks: Feb 23, 2026, OpenAI stopped reporting SWE-bench Verified, calling it contaminated (gains "increasingly reflect how much the model was exposed to the benchmark at training time") and recommended SWE-bench Pro. — [OpenAI](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/). A later OpenAI post estimated about 30% of SWE-bench Pro tasks are broken and withdrew that recommendation. — [OpenAI: Separating signal from noise](https://openai.com/index/separating-signal-from-noise-coding-evaluations) (date not confirmed)

### Inferences
- A beginner-friendly "what actually matters" slide could say: model quality first, then interface (how tools present code and accept edits), then verification; elaborate scaffolding matters less as models improve. This complements the chapter's existing "thin harness" paragraph with numbers.
- Agentless is a good counterexample to the chapter's claim that agency is defined by choosing each step: a fixed pipeline with built-in testing was competitive in 2024. Useful as a "more" box ("Do you even need the loop?"). It also echoes the existing LangGraph/Devin note.
- All SWE-bench numbers in a slide should carry a date and a caveat about contamination.

### Gaps
- No current (Dec 2026) leaderboard numbers collected; given OpenAI's critique, I'd avoid quoting leaderboard positions.
- No controlled study found comparing V4A patches vs exact string replace on modern models.

## Common beginner misconceptions the chapter could address

### Takeaway
Several misconceptions are directly contradicted by the sources above; the chapter addresses "the model edits files itself" and "it remembers" but not the rest.

### Cited Findings
- "The agent has read / indexed my whole codebase." Most agents search on demand (Cline, Claude Code) [Cline](https://cline.bot/blog/why-cline-doesnt-index-your-codebase-and-why-thats-a-good-thing); Aider sends only a ~1k-token ranked map by default [Aider](https://aider.chat/docs/repomap.html); Cursor indexes embeddings but still uses grep [Cursor](https://cursor.com/blog/semsearch).
- "Showing the model more (whole files, full history) is always better." SWE-agent: full-file viewer 12.7% vs 100-line window 18.0%; full history 15.0% vs last 5 observations 18.0%. — [SWE-agent](https://arxiv.org/html/2405.15793v3)
- "Models can just use line numbers / write diffs easily." Cursor: line numbers are hard for models and diffs are rare in training data [Cursor](https://cursor.com/blog/instant-apply); OpenAI guidance: use code context not line numbers [HF mirror](https://huggingface.co/recursivelabsai/openai-cookbook-pro/blob/36cdf5a25daab0fcf432d0faffa883f83548e394/code_fixing_and_diff.md).
- "A failed edit is harmless, it'll just retry." After one failed edit, eventual success drops from 90.5% to 57.2%. — [SWE-agent](https://arxiv.org/html/2405.15793v3)
- "Sandbox protects everything." In Codex, the sandbox covers only the built-in shell, not MCP tools. — [OpenAI](https://openai.com/index/unrolling-the-codex-agent-loop/) (natural home: security chapter 32, but one line fits the harness slide)
- "High SWE-bench score = good at my repo." Verified judged contaminated by OpenAI (Feb 2026). — [OpenAI](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)

### Inferences
- Candidate new slides for this chapter (in priority order): (1) "Finding the right code: search, indexes and maps"; (2) "Edit formats: why how the model writes a change matters" (exact replace vs patch vs whole-file vs apply model, with Aider/SWE-agent numbers); (3) "Designing the agent's interface" (SWE-agent ACI principles: windowed views, concise output, lint guardrails, absolute paths); (4) "Checking its own work" (reproduce -> edit -> rerun, lint, tests; Agentless validation). Context trimming of tool outputs (observation masking, condensation) belongs mainly in chapter 28 Advanced context engineering; sandbox detail in 32 Security; cloud containers in 33 Background agents.
- Codex's `update_plan` and its "append, don't edit, to keep the cache" rule are concrete cross-agent examples that would let the chapter show it isn't Claude-Code-specific.

### Gaps
- No user-study source on beginner misconceptions specifically; the list is inferred from the design evidence.
