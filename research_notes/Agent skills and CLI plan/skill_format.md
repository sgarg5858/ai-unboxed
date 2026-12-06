# Agent Skills: the format, progressive disclosure, scripts and authoring (as of Dec 2026)

Context for the report writer: the course already says (a) in *The internals of coding agents* (27-coding-agents.json, slide 10) that skills are "just text and tools": name + description in context, full SKILL.md added when used; and (b) in *Skills: from idea to shipped code* (13-ai-skills.json, slide 2 "What is a skill?") the folder + SKILL.md + three loading levels, "a few dozen tokens each", the Oct 2025 launch / Dec 2025 open standard, adopters (Claude Code, Codex, Copilot, Cursor, Gemini CLI), the "script runs without its code entering context" note, and a "Skills vs CLAUDE.md vs tools" aside. The target chapter is 29-agent-skills-cli.json (currently a "Coming soon" stub). **New material worth teaching** is flagged with **[NEW]** below; things already covered are flagged **[COVERED]** so the writer can link instead of repeating.

## 1. The format: folder layout, frontmatter fields and limits, body conventions, who supports it

### Takeaway
A skill is a folder whose only required file is `SKILL.md`: YAML frontmatter (`name` and `description` required) followed by free-form Markdown instructions; optional `scripts/`, `references/` and `assets/` folders hold code, docs and templates. The format is an open standard (agentskills.io), donated to the Linux Foundation's Agentic AI Foundation in Oct 2026 and supported by 70+ agent platforms.

### Cited Findings
**Folder layout**
- Spec layout: `skill-name/` containing `SKILL.md` (required: metadata + instructions), `scripts/` (optional: executable code), `references/` (optional: documentation), `assets/` (optional: templates, resources), plus any other files. — [agentskills.io spec](https://agentskills.io/specification)
- `scripts/`: "executable code that agents can run"; should be self-contained or document dependencies, include helpful error messages, handle edge cases; common languages Python, Bash, JavaScript (depends on agent). — [agentskills.io spec](https://agentskills.io/specification)
- `references/`: docs read when needed, e.g. `REFERENCE.md`, `FORMS.md`, domain files (`finance.md`, `legal.md`); "Keep individual reference files focused. Agents load these on demand, so smaller files mean less use of context." — [agentskills.io spec](https://agentskills.io/specification)
- `assets/`: static resources — document/config templates, images, data files (lookup tables, schemas). — [agentskills.io spec](https://agentskills.io/specification)
- File references should use relative paths from the skill root and be kept "one level deep from SKILL.md. Avoid deeply nested reference chains." — [agentskills.io spec](https://agentskills.io/specification)

**Frontmatter fields (open standard)**
| Field | Required | Constraint |
|---|---|---|
| `name` | Yes | 1–64 chars; lowercase a–z, 0–9 and hyphens; no leading/trailing hyphen; no `--`; **must match the parent directory name** |
| `description` | Yes | 1–1024 chars; "Describes what the skill does and when to use it"; should include keywords |
| `license` | No | License name or bundled license file |
| `compatibility` | No | 1–500 chars; environment requirements (product, system packages, network). "Most skills do not need" it |
| `metadata` | No | String→string map (e.g. `author`, `version`) for client-specific extras |
| `allowed-tools` | No | Space-separated list of pre-approved tools, e.g. `Bash(git:*) Bash(jq:*) Read`. **Experimental**, support varies |
— [agentskills.io spec](https://agentskills.io/specification)

- Anthropic adds for its surfaces: `name` "Cannot contain XML tags" and "Cannot contain reserved words: `anthropic`, `claude`"; `description` cannot contain XML tags. — [Claude platform docs: Agent Skills overview](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Validation: `skills-ref validate ./my-skill` checks frontmatter and naming. — [agentskills.io spec](https://agentskills.io/specification)
- Spec examples of a good vs poor description: good = "Extracts text and tables from PDF files, fills PDF forms, and merges multiple PDFs. Use when working with PDF documents or when the user mentions PDFs, forms, or document extraction." Poor = "Helps with PDFs." — [agentskills.io spec](https://agentskills.io/specification)

**Claude Code extensions to the frontmatter [NEW, fast-changing]**
- Claude Code accepts extra fields: `when_to_use` (appended to description), `argument-hint`, `arguments`, `disable-model-invocation` (true = only the user can invoke; description removed from context), `user-invocable` (false = hidden from `/` menu, only Claude invokes), `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context: fork` (run in a forked subagent), `agent`, `background`, `hooks`, `paths` (globs that activate the skill), `shell`. Unknown fields are silently ignored in Claude Code. — [Claude Code docs: Skills](https://code.claude.com/docs/en/skills)
- Outside Claude Code (claude.ai uploads, Skills API) "only `name`, `description`, `license`, `compatibility`, `metadata`, and `allowed-tools` are allowed. Other keys cause a hard error." — [Claude Code docs: Skills](https://code.claude.com/docs/en/skills)
- In Claude Code, `name` is optional and defaults to the directory name; only `description` is recommended. — [Claude Code docs: Skills](https://code.claude.com/docs/en/skills)
- Slash commands have been merged into skills: `.claude/commands/deploy.md` still works; moving it to `.claude/skills/deploy/SKILL.md` lets you add supporting files and you still type `/deploy`. — [Claude Code docs: Skills](https://code.claude.com/docs/en/skills)
- `$ARGUMENTS`, `$0`, `$1` placeholders substitute arguments (`/fix-issue 123`). — [Claude Code docs: Skills](https://code.claude.com/docs/en/skills)
- Dynamic context injection: a line like `` !`git diff HEAD` `` runs before the skill is sent to Claude and its output replaces the placeholder; a failing command aborts the invocation. — [Claude Code docs: Skills](https://code.claude.com/docs/en/skills)
- Claude Code locations and precedence: Enterprise (managed) > Personal `~/.claude/skills/<name>/SKILL.md` > Project `.claude/skills/<name>/SKILL.md`; nested `<subdir>/.claude/skills/`; plugin skills are namespaced as `/plugin-name:skill-name`. — [Claude Code docs: Skills](https://code.claude.com/docs/en/skills)

**Codex specifics [NEW]**
- Codex reads skills from `.agents/skills` (repo: `$CWD`, parent, `$REPO_ROOT`), `$HOME/.agents/skills` (user), `/etc/codex/skills` (admin) and bundled system skills (`skill-creator`, `skill-installer`). Explicit invocation with `$skill-name` or `/skills`; implicit when the task matches the description. Optional `agents/openai.yaml` adds UI metadata (display name, icon, brand colour, default prompt), policy (`allow_implicit_invocation`, default true) and dependencies such as MCP servers. — [OpenAI/ChatGPT docs: Build skills](https://learn.chatgpt.com/docs/build-skills)

**Body conventions**
- "There are no format restrictions." Recommended sections: step-by-step instructions, input/output examples, common edge cases. The agent loads the entire file once it activates the skill, so split long content into referenced files. — [agentskills.io spec](https://agentskills.io/specification)
- Anthropic template body: `# My Skill Name`, instructions, `## Examples`, `## Guidelines`. — [github.com/anthropics/skills](https://github.com/anthropics/skills)

**Who supports it / history**
- Anthropic introduced Agent Skills on Oct 16, 2025 (blog by Barry Zhang, Keith Lazuka, Mahesh Murag), supported across Claude.ai, Claude Code, the Agent SDK and the Developer Platform. — [Anthropic engineering blog](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills) **[COVERED in 13-ai-skills]**
- Published as an open standard in December 2025; on **Oct 22, 2026** Anthropic donated the standard (name, logo, GitHub org, agentskills.io domain) to the **Agentic AI Foundation (AAIF)** under the Linux Foundation (co-founded by Anthropic, Block and OpenAI). "More than 70 agent platforms" have integrated it, "including ChatGPT, Cursor, GitHub Copilot, and VS Code"; 1 million skills published, nearly 280 million installs. — [Anthropic news: Donating Agent Skills to the AAIF](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation) **[NEW: the donation and numbers are not in the course yet]**
- agentskills.io: "originally developed by Anthropic, released as an open standard, and has been adopted by a growing number of agent products." — [agentskills.io](https://agentskills.io/home)
- Claude surfaces: pre-built `pptx`, `xlsx`, `docx`, `pdf` skills on claude.ai and the API (not in Claude Code); custom skills via filesystem (Claude Code), zip upload (claude.ai paid plans with code execution), or `/v1/skills` API; on the Messages API skills go in `container.skills` and need the code-execution tool. Custom skills do **not** sync across surfaces. — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Runtime differs: Claude API skills have no network and no runtime package install; Claude Code skills have full network access like any program on your machine; claude.ai varies by admin settings. — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Third-party reports: Gemini CLI, JetBrains Junie, Windsurf, Goose listed as adopters; Copilot reported to read `.github/skills/`, `.claude/skills/`, `.agents/skills/`. — [noqta.tn](https://www.noqta.tn/en/news/skill-md-open-standard-30-ai-coding-tools-adoption-2026), [Simon Willison, 19 Dec 2025](https://simonwillison.net/2025/dec/19/agent-skills) (secondary sources; paths not verified against vendor docs)

**A tiny concrete example skill (author-constructed for the course, following the spec above; not from a source)**
```
commit-message/
├── SKILL.md
└── scripts/
    └── staged_summary.sh     # prints `git diff --cached --stat` + changed file list
```
```markdown
---
name: commit-message
description: Writes a conventional commit message from the staged changes. Use when the user asks for a commit message or to commit their work.
---
# Commit message
1. Run `scripts/staged_summary.sh` to see what is staged.
2. Write one line: `type(scope): summary`, under 72 characters
   (types: feat, fix, docs, refactor, test, chore).
3. Add 1–3 bullets on *why*, not what.
4. Show the message and wait for approval before committing.
```
How it plays out: at startup only the `name` + `description` line (~30 tokens) is in context; the user says "commit this"; the description matches, the agent reads SKILL.md (~100 tokens); step 1 runs the script and only its short output enters context. (Mirrors Anthropic's "Git Commit Helper" description example in [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices).)

### Inferences
- For beginners, the key format lesson is: two required fields, one markdown file, optional folders; everything else is vendor extras. A slide could show the minimal SKILL.md and the folder tree side by side.
- Because Codex uses `.agents/skills` and Claude Code uses `.claude/skills`, "write once, run anywhere" is true of the *file format*, not always of the *install location*; symlinks or plugins bridge it.
- `allowed-tools` is the field most likely to differ between agents (spec calls it experimental).

### Gaps
- Cursor, Gemini CLI and Copilot vendor docs not fetched directly; their exact folder paths come from secondary sources only.
- The agentskills.io "Client Showcase" page rendered with no list via fetch, so I couldn't get the official adopter roster.

## 2. Progressive disclosure: what loads when, token costs, how the model triggers a skill

### Takeaway
Three levels: metadata (~100 tokens per skill, always in the system prompt), the SKILL.md body (recommended under 5k tokens / 500 lines, loaded when triggered), and bundled files (zero tokens until read; scripts cost only their output). Triggering is just the model matching the request against the description text — there's no classifier — so the description is the single most important line.
[COVERED at a high level in 13-ai-skills slide 2 and 27-coding-agents slide 10; the numbers, budgets and compaction behaviour below are NEW.]

### Cited Findings
- Official table: Level 1 Metadata — always (at startup) — "~100 tokens per Skill" — name + description. Level 2 Instructions — when triggered — "Under 5k tokens" — SKILL.md body. Level 3+ Resources — as needed — "None until accessed"; "Reference files load into context when read. Scripts run through bash, and only their output enters context." — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Spec: Metadata (~100 tokens) at startup for all skills; Instructions (<5000 tokens recommended) when activated; Resources as needed; "Keep your main SKILL.md under 500 lines." — [agentskills.io spec](https://agentskills.io/specification)
- Three named stages: **Discovery** (name + description at startup), **Activation** (task matches description → read full SKILL.md), **Execution** (follow instructions, run code / load files as needed). — [agentskills.io](https://agentskills.io/home)
- Worked trace: startup system prompt contains `pdf-processing - Extract text and tables…`; user asks to summarise a PDF; Claude runs `bash: cat pdf-processing/SKILL.md`; decides form filling isn't needed so doesn't read FORMS.md; completes the task. — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) (good storyboard for the video)
- How triggering works: "The `description` is what Claude matches your request against when determining whether to trigger the Skill." — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview); "Claude matches your task against skill descriptions… If descriptions are vague or overlap, Claude may load the wrong skill or miss one." — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview). Claude chooses among "potentially 100+ available Skills" using the description. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Users can bypass matching by typing `/skill-name` (Claude Code) or `$skill-name` (Codex). — [Claude Code: Skills](https://code.claude.com/docs/en/skills); [Codex: Build skills](https://learn.chatgpt.com/docs/build-skills)
- **Listing budgets [NEW]:** Claude Code caps each skill's description + `when_to_use` at 1,536 chars in the listing; the whole listing budget "scales at 1% of the model's context window"; on overflow it drops descriptions of least-used skills first (names always kept). — [Claude Code: Skills](https://code.claude.com/docs/en/skills). Codex: initial list uses at most 2% of the context window (or 8,000 characters if unknown), configurable up to 10,000 tokens; shortens descriptions first. — [Codex: Build skills](https://learn.chatgpt.com/docs/build-skills)
- `disable-model-invocation: true` removes the description from context entirely ("User-only skills have zero cost until invoked"). — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)
- **After loading [NEW]:** "once a skill loads, its content stays in context across turns"; after compaction each skill keeps its first 5,000 tokens, with a combined 25,000-token budget for re-attached skills — so put the most important instructions at the top. Claude Code doesn't re-read the file on later turns. — [Claude Code: Skills](https://code.claude.com/docs/en/skills)
- Deeply nested references are risky: Claude "might use commands such as `head -100` to preview" files referenced from referenced files; add a table of contents to reference files over 100 lines. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)

### Inferences
- Simple arithmetic for a slide: 50 installed skills × ~100 tokens ≈ 5k tokens always-on, vs 50 × ~5k = 250k if every body were loaded — the 50× saving is why progressive disclosure matters (derived from the official per-level numbers; not a quoted figure).
- The course's existing "a few dozen tokens each" claim is compatible with "~100 tokens" as an upper rough figure; consider aligning wording to the official "~100 tokens".

### Gaps
- No official source describes *how* the model internally decides (it's ordinary in-context reasoning over the listing); no published trigger-accuracy numbers.

## 3. Scripts: why deterministic work belongs in code

### Takeaway
A script runs through the shell; its source never enters the context window, only its output does. That makes scripts cheaper (no tokens to generate or read code), more reliable (deterministic), and consistent across runs. Anthropic's own pdf skill ships eight Python scripts for form filling.
[The "code never enters context" point is COVERED as a note in 13-ai-skills; the reasons, degrees of freedom and the pdf example are NEW.]

### Cited Findings
- "When Claude runs `validate_form.py`, the script's code never loads into the context window. Only its output (such as 'Validation passed' or a specific error message) consumes tokens, which makes scripts far more efficient than having Claude generate equivalent code during the task." — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- "Instructions for flexible guidance, code for reliability, resources for factual lookup." — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Blog: generating tokens to sort a list is far costlier than running a sorting algorithm; code is deterministic, so the workflow is consistent and repeatable. The PDF skill "includes a pre-written Python script that reads a PDF and extracts all form fields." — [Anthropic engineering blog](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- Benefits of utility scripts: "more reliable than generated code; save tokens; save time; ensure consistency across uses." Make intent explicit: "Run `analyze_form.py`" (execute) vs "See `analyze_form.py` for the algorithm" (read). — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- "Solve, don't defer": scripts should handle errors themselves, not "just fail and let Claude figure it out"; no "voodoo constants". Verbose validator errors (e.g. "Field 'signature_date' not found. Available fields: …") help Claude fix issues. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Plan-validate-execute pattern: analyze → create plan file (e.g. `changes.json`) → validate it with a script → execute → verify. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Anthropic's `pdf` skill folder: `SKILL.md`, `FORMS.md`, `REFERENCE.md`, `LICENSE.txt`, and `scripts/` with `check_bounding_boxes.py`, `check_fillable_fields.py`, `convert_pdf_to_images.py`, `create_validation_image.py`, `extract_form_field_info.py`, `extract_form_structure.py`, `fill_fillable_fields.py`, `fill_pdf_form_with_annotations.py`. Its SKILL.md says "If you need to fill out a PDF form, read FORMS.md and follow its instructions." — [github.com/anthropics/skills/skills/pdf](https://github.com/anthropics/skills/tree/main/skills/pdf) (listed via GitHub API, Dec 2026)
- Repo skills (Dec 2026): academy-guide, algorithmic-art, brand-guidelines, canvas-design, claude-api, discernment-nudge, doc-coauthoring, docx, frontend-design, internal-comms, mcp-builder, pdf, pptx, skill-creator, slack-gif-creator, theme-factory, web-artifacts-builder, webapp-testing, xlsx. Document skills are "a reference for complex, production-used skills"; repo is for demonstration/education. Install in Claude Code with `/plugin marketplace add anthropics/skills`. — [github.com/anthropics/skills](https://github.com/anthropics/skills)
- Docx skill example of a validation loop: edit `word/document.xml` → `python ooxml/scripts/validate.py` → fix → repack with `pack.py`. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)

**Degrees of freedom** — high (text instructions: many valid approaches, e.g. code review), medium (pseudocode/parameterised scripts: a preferred pattern exists), low (exact script, "Do not modify the command": fragile, ordered work like DB migrations). Analogy: "Narrow bridge with cliffs on both sides" → exact guardrails; "Open field with no hazards" → general direction. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)

### Inferences
- The bridge/field analogy makes a strong single figure for beginners: where along the "freedom" scale should a step sit?
- PDF form filling is the canonical example across all official sources; reusing it keeps the course consistent with what readers will find in docs.

### Gaps
- The license of the document skills was reported as Apache 2.0 by a summarizer of the README, but each folder has its own LICENSE.txt that I didn't read; don't state a licence on a slide without checking.

## 4. Best practices for writing skills

### Takeaway
Be concise (assume the model is smart), write a third-person description that says *what* and *when* with trigger keywords, keep SKILL.md under 500 lines with one-level-deep references, pick the right degree of freedom, and develop evaluation-first: measure the model without the skill, write the minimum to fix the gaps, iterate with one Claude writing the skill and another using it.

### Cited Findings
- "The context window is a public good." Default assumption: "Claude is already very smart. Only add context Claude doesn't already have." Example: a ~50-token pdfplumber snippet beats a ~150-token explanation of what PDFs are. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Descriptions: "Always write in third person" (good: "Processes Excel files and generates reports"; avoid "I can help you…"); include both what and when, with key terms; avoid "Helps with documents". — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Naming: prefer gerund form (`processing-pdfs`, `analyzing-spreadsheets`); avoid vague (`helper`, `utils`) and reserved words. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Workflows: give complex tasks a copyable checklist; use feedback loops ("Run validator → fix errors → repeat"). — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Avoid time-sensitive info (use an "Old patterns" section), inconsistent terminology, too many options ("provide a default with an escape hatch"), Windows paths. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Evaluation-driven development: 1) run Claude without the skill and note failures, 2) build three scenarios, 3) baseline, 4) write minimal instructions, 5) iterate. "Create evaluations BEFORE writing extensive documentation." Checklist: at least three evaluations; tested with Haiku, Sonnet and Opus. — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Claude A / Claude B: one instance helps write and refine the skill, a fresh instance with the skill loaded uses it on real tasks; bring observed failures back to Claude A. "You don't need special system prompts or a 'writing skills' skill." — [best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices)
- Blog's four tips: start with evaluation; structure for scale; think from Claude's perspective (watch real usage, especially name/description); iterate with Claude. Analogy: "like putting together an onboarding guide for a new hire." — [Anthropic engineering blog](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- Tooling [NEW, fast-changing]: the `skill-creator` plugin in Claude Code stores test cases in `evals/evals.json`, runs each in an isolated subagent, grades assertions, benchmarks with-skill vs without-skill (pass rate, time, tokens), runs blind A/B between versions, and tunes descriptions with should-trigger / should-not-trigger prompts. — [Claude Code: Skills](https://code.claude.com/docs/en/skills). Codex has a built-in `$skill-creator`. — [Codex: Build skills](https://learn.chatgpt.com/docs/build-skills)
- Troubleshooting: not triggering → add keywords users would say, or invoke `/name`; triggers too often → make description more specific or set `disable-model-invocation: true`; a rule that must hold every time → move it into a hook. — [Claude Code: Skills](https://code.claude.com/docs/en/skills)

### Inferences
- The course's 13-ai-skills slide 8 already touches "writing your own" in Matt Pocock's workflow; the new chapter can own the *mechanics* (description, size, scripts, evals) and link back for the workflow.

### Gaps
- No public data on how much description wording changes trigger rates, beyond the existence of description-tuning tooling.

## 5. Skills vs other customisation (CLAUDE.md/AGENTS.md, slash commands, sub-agents, hooks, MCP)

### Takeaway
CLAUDE.md is always loaded (rules every session needs); skills load on demand (task know-how and invocable workflows; slash commands are now just user-invoked skills); sub-agents give isolated context; hooks run deterministically at lifecycle events with zero context cost; MCP connects external systems and provides tools. They combine: MCP gives the connection, a skill teaches how to use it.
[Partly COVERED: 13-ai-skills has a "Skills vs CLAUDE.md vs tools" aside; 27-coding-agents slide 10 has the context-cost ordering (hooks free, skill one line, MCP a line per tool). The "when to add which" triggers table and hook-vs-skill enforcement point are NEW.]

### Cited Findings
- Context cost by feature (Claude Code): CLAUDE.md — session start — every request; Skills — descriptions at start, full content when used — "Low (descriptions every request)"; MCP — tool names at start, full schemas on demand (tool search on by default) — low until used; Subagents — fresh isolated context; Hooks — "Zero, unless hook returns additional context". — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)
- CLAUDE.md vs Skill: loads every session vs on demand; CLAUDE.md can't trigger workflows, skills can via `/<name>`; "Put it in CLAUDE.md if Claude should always know it… Put it in a skill if it's reference material Claude needs sometimes… or a workflow you trigger." Keep CLAUDE.md under 200 lines. — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)
- Skill vs Subagent: skill "adds to your main window"; subagent "uses a separate window… only summary returns". They combine (`skills:` preload in a subagent; `context: fork` in a skill). — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)
- MCP vs Skill: MCP provides "tools and data access"; skills provide "knowledge, workflows, reference material"; "A skill might include your team's database schema and query patterns" for an MCP database server. — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)
- Hook vs Skill: hook "fires on its event without Claude deciding"; skill "Claude interprets the instructions; outcome can vary". "An instruction like 'never edit .env' in CLAUDE.md or a skill is a request, not a guarantee. A PreToolUse hook that blocks the edit is enforcement." — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)
- "When to add" triggers: convention wrong twice → CLAUDE.md; same prompt typed repeatedly → user-invocable skill; same playbook pasted a third time → skill; copying data from a browser tab → MCP; side task floods context → subagent; something must happen every time → hook; second repo needs it → plugin. — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)
- Skills are "the most flexible extension"; slash commands merged into skills. Plugins package skills, hooks, subagents and MCP servers into one installable unit. — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview); [Claude Code: Skills](https://code.claude.com/docs/en/skills)
- Use `disable-model-invocation: true` "for skills with side effects" (e.g. deploy) so they run only when named. — [Claude Code: Extend Claude Code](https://code.claude.com/docs/en/features-overview)

### Inferences
- A one-row-per-feature "loads when / costs / use for" table is the natural figure; the course already has a similar figure (`coding-agent-features`), so the new chapter should link to it rather than redraw it, and add only the "when to add which" decision.
- "Skills, MCP or a plain CLI" (planned in chapter 29's outline) maps onto: CLI tool = deterministic action the agent calls via shell (like a skill script); MCP = authenticated external system; skill = the know-how that tells the agent which to use.

### Gaps
- No official equivalent comparison table found for Codex/AGENTS.md; AGENTS.md is assumed to be the always-loaded analogue of CLAUDE.md (consistent with 13-ai-skills, not re-verified here).

## 6. Security

### Takeaway
Skills are instructions plus code the agent will run with your permissions, so installing one is like installing software: use trusted sources, read every file (especially scripts and anything that fetches URLs), and remember that in Claude Code a skill script has full network access.

### Cited Findings
- "Use Skills only from trusted sources: those you created yourself or obtained from Anthropic… a malicious Skill can direct Claude to call tools or run code in ways that don't match the Skill's stated purpose." Risks: data exfiltration, unauthorized system access. — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Audit "all files bundled in the Skill: SKILL.md, scripts, images, and other resources"; watch for unexpected network calls; "Skills that fetch data from external URLs pose particular risk"; "Even trustworthy Skills can be compromised if their external dependencies change over time"; "Treat like installing software." — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Claude Code skills have "Full network access: Skills have the same network access as any other program on the user's computer." — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- `allowed-tools` pre-approves tools without permission prompts while the skill is active; injected `` !`cmd` `` lines run before Claude sees the skill (checked against permission rules); admins can set `disableSkillShellExecution`. — [Claude Code: Skills](https://code.claude.com/docs/en/skills)
- Claude Enterprise can enable "Skill content scanning" for custom skills uploaded in claude.ai and Cowork (not those via Skills API/Console). — [Claude platform docs](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- Blog: malicious skills can introduce vulnerabilities or direct Claude to exfiltrate data; audit less-trusted ones, especially dependencies and external network calls. — [Anthropic engineering blog](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills)
- Scale context: ~280 million installs across 1 million published skills. — [Anthropic news](https://www.anthropic.com/news/donating-agent-skills-to-the-agentic-ai-foundation)

### Inferences
- A good beginner framing: a SKILL.md is a prompt you didn't write that the agent will obey, and `allowed-tools` can remove the "are you sure?" prompt — so a hostile skill is prompt injection plus pre-approved code. The course's *AI security* chapter (19-ai-security.json mentions skills) is the place to link for prompt injection.

### Gaps
- No primary-source incident report of a malicious skill in the wild was gathered in this pass.
