# Week 3 "Agent Skills and CLI": syllabus readings, lecture slides and guest talk (themodernsoftware.dev, Stanford CS146S, Fall 2026)

Research date: 2026-12-06. All star counts and versions are "as of 2026-12-06" from the GitHub REST API / raw files.

Method note: the syllabus is a client-rendered Next.js page. WebFetch of https://themodernsoftware.dev/ returns no schedule, so the Week 3 data was read from the page's own JS bundle (the `eO` array of 2026 weeks in chunk `00w~e~guysevz.js`). Both slide decks are marked `gated: true` on the site, but both links turned out to be **publicly downloadable**: the Google Slides deck exports as plain text, and the Drive PDF downloads directly (46 pages, text decoded from its fonts). The slide text below is first-hand.

## 1. What exact URLs does the syllabus give for Week 3?

### Takeaway
Week 3 is titled "Agent Skills and CLI". It has three readings (pstack, Matt Pocock's Skills, browse.sh), a Tuesday 10/6 lecture "All about agent skills (including web skills)" and a Thursday 10/8 guest talk by Lee Robinson. Each session has one slide link.

### Cited Findings
Verbatim from the site's Week 3 data ([themodernsoftware.dev](https://themodernsoftware.dev/)):
- **Title:** "Week 3: Agent Skills and CLI"
- **Topics:** "What skills are and how SKILL.md + scripts encode a workflow"; "Web skills and extending agent capability beyond the repo"; "Working effectively from the CLI"
- **Readings:**
  - "pstack": https://github.com/cursor/plugins/tree/main/pstack
  - "Matt Pocock's Skills": https://github.com/mattpocock/skills
  - "browse.sh": https://browse.sh
- **Tue 10/6:** "All about agent skills (including web skills)". Slides: https://docs.google.com/presentation/d/15bPu5c-i8D8McTh6l7SpUPk2n9M_Y-CdDQLfyzL8RD8/edit?usp=sharing (marked gated)
- **Thu 10/8:** "Guest: Lee Robinson (Model Behavior @ SpaceX)". Profile link: https://leerob.com. Slides: https://drive.google.com/file/d/1b8WiBk_lcB3ue-jZMLijSUMLj6SDiF6Z/view?usp=drive_link (marked gated)
- Unlike Weeks 1–2, Week 3 lists **no transcript** and no assignment link in the data. Weeks 1–2 had transcripts at `/materials/…-transcript.txt`.
- Context: the instructor is Mihail Eric. Classes are Tue/Thu 5:30–6:20 PM ([themodernsoftware.dev](https://themodernsoftware.dev/)). The Week 4 readings include "I Still Prefer MCP Over Skills" (https://david.coffee/i-still-prefer-mcp-over-skills), which may be useful for a skills-vs-MCP slide.

### browse.sh (recorded only; another researcher covers it)
- URL: https://browse.sh. The site describes it as a "Browser CLI and open web skill catalog for agents". It installs with `npm install -g browse` and gives an agent browser primitives (click, scroll, type, hover, press) plus network/console tailing. It runs locally or in Browserbase cloud sessions (`browse cloud …`). It also has a catalog of reusable, site-specific "web skills" (for example SAM.gov, Ticketmaster, FlightAware), offered to agents through `llms.txt` and `llms-full.txt` (the full SKILL.md content). The page did not clearly name its maker. The Browserbase link and the fact that Browserbase is a course sponsor suggest Browserbase, but this is unverified. — [browse.sh](https://browse.sh)

### Inferences
- The "gated" flag seems to be only a UI hint on the site, since both decks downloaded without signing in. This could change at any time.

### Gaps
- There is no recording or transcript of either Week 3 session, so the spoken content of the demos ("DEMO: Provide a skills.md", the code-style and browse.sh demos) is unknown.

## 2. pstack: what it is, who made it, contents, workflow, what's opinionated

### Takeaway
pstack is Lauren Tan's ("poteto") personal skill pack. It ships as an official Cursor plugin and installs in Claude Code too. It has about 60 skills (including 24 one-principle "principle" skills), 2 subagents and a dormant automation pack. Everything runs through one entry skill, `/poteto-mode`, which matches a task to one of 22 playbooks and calls the other skills as needed. It is strongly opinionated: quality over volume of code, every claim proven by running code, several models reviewing each other's work, and "i don't believe in planning".

### Cited Findings
**Identity and metadata**
- It lives at `cursor/plugins/pstack`, inside Cursor's repo "Cursor plugin specification and official plugins". That repo has 22,014 stars and was last pushed 2026-12-05 (GitHub API, as of 2026-12-06). — [cursor/plugins](https://github.com/cursor/plugins)
- `plugin.json`: name "pstack", **version 0.15.51**, author "Lauren Tan", license MIT, category "developer-tools". Description: "if you want to go fast, go deep first. pstack helps you write less, but higher quality code. rigorous agent workflows you can parallelize with confidence." It declares `"skills": "./skills/"` and `"agents": "./agents/"`. — [plugin.json](https://github.com/cursor/plugins/blob/main/pstack/.cursor-plugin/plugin.json)
- The author describes herself in the README as "poteto", someone who has "worked with millions of lines of code at Meta, Netflix, and Cursor" and is "on the react core team where i help build and maintain react compiler". — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)
- Pitch, quoted: "there's a growing sense that ai writes too much slop code. i agree… if you want to go fast, go deep first… pstack helps you write less, but higher quality code." It also promises "fearless parallelism": once you can trust one agent, you can run several. — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)

**Install**
- In Cursor: `/add-plugin pstack`. In Claude Code: `/plugin marketplace add cursor/plugins` then `/plugin install pstack@cursor-plugins`. Claude Code prefixes the names, so the command becomes `/pstack:poteto-mode`. Auto-update is off by default for third-party marketplaces. A Claude Code adapter (`docs/harness/claude-code.md`) maps Cursor-only names, and steps that need Cursor-only features (Bugbot, Automations) are skipped. — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)
- Getting started takes two steps: run `/setup-pstack` (choose a reasoning budget and which model plays each role), then use `/poteto-mode` "whenever you're doing anything that requires rigor". Default model routing, quoted: code work, prose and judgment go to "opus 5.5 at xhigh". "fable 5.2" runs only when named or after two failed Opus runs. The default review panel is "fable 5.2 / opus 5.5 / gemini 4 neon". — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)

**Structure (repo tree, as of 2026-12-06)**
- `pstack/skills/`: 60 `SKILL.md` folders. `pstack/agents/`: `poteto-agent.md` and `comment-sicko.md`. `pstack/automations/benny/`: a Slack-issue triage/reproduce/fix pack, Cursor-only and dormant. `pstack/docs/guide/`: a 10-chapter guide (01-setup through 10-recipes-and-pitfalls, including "07-overnight" and "09-make-it-yours"). — [GitHub tree API for cursor/plugins](https://api.github.com/repos/cursor/plugins/git/trees/main?recursive=1)
- Skills bundle more than prose. `poteto-mode/` has `playbooks/` (22 files) and `scripts/` (a TypeScript `watch-pr` CLI with tests, `bootstrap.ts`, `package.json`). `statechart/` has hundreds of script files. `create-verification-skill/`, `show-me-your-work/` and others have `references/` or `scripts/`. — [GitHub tree API](https://api.github.com/repos/cursor/plugins/git/trees/main?recursive=1)

**The workflow it encodes (`/poteto-mode`)**
- When invoked, it: "1. matches your task to a playbook and opens a todo list whose first items are its steps, copied in verbatim. 2. routes to the other skills as the steps fire. 3. writes unslopped replies…". — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)
- The 22 playbooks are: investigation, bug fix, perf, hillclimb, runtime forensics, trace forensics, feature, refactoring, prototype, visual parity, **authoring a skill** ("writing or editing a SKILL.md"), **eval** ("test how a skill or prompt change affects agent behavior, blinded"), babysit, shipping, autonomous run, autopilot-full, autopilot-stack, session pickup, pause safely, multi-phase plan, worktree cleanup, and opening a pr ("invoked at the end of every other playbook"). — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)
- Example prompts from the README: "/poteto-mode this pr has a subtle bug where the scroll drifts every 750ms even when idle. repro first, then fix and verify." and "/poteto-mode i'm going to bed. land the stack even if ci flakes. i want everything merged by morning." — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)
- It can stay on as a Cursor "custom mode" (Option/Alt+Enter) and "works extremely well with cursor's `/loop` command… work for many hours without sacrificing rigor". — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)

**Skill list (the README's table, abridged)**
- Entry and help: `/poteto-mode`, `/poteto-help`, `/setup-pstack`.
- Understanding: `/how` (walk through a subsystem), `/why` (answer "from the record, not the code", meaning commits and PR discussion), `/recall`, `/teach`, `/ketchup` and `/ketchup-video` (catch-ups), `/bro` (restate in plain language).
- Prompting: `/in-your-own-words` (play the goal back before starting), `/sharpen` (make a prompt "deeper, not bigger"), `/reframe` (give you the expert vocabulary for a problem you can't name).
- Design and parallelism: `/architect`, `/arena` ("N parallel attempts at the same thing, then … grab the best parts"), `/swarm` (N workers across slices, one report).
- Verification: `/blast-radius`, `/interrogate` ("different models try to break it, keeping only findings a run proves"), `/tdd`, `/benchmark-checklist`, `/create-verification-skill` and `/maintain-verification-skill`, `/create-formal-verification-skill` and `/maintain-formal-verification-skill`, `/statechart` (TLA+/Lean shown as Mermaid).
- Writing and cleanup: `/unslop` ("removes AI tells"), `/no-comments`, `/no-prose`, `/technical-writing`, `/typescript-best-practices`.
- Skills about making skills: `/automate-me` ("drafts a `<your-name>-mode` skill from how you've actually worked", mined from your transcripts), `/reflect` ("capture the recipe as a skill edit" after a long task), `/correct` (mines history for repeated corrections and fixes each "at the highest level that works (architecture, then types, lint, and ci, then tests, with docs last)"), `/figure-it-out` (designs a new playbook when none fits), `/show-me-your-work` (decision log as a TSV).
- Other: `/make-bot-ui`.
- Source: [pstack README](https://github.com/cursor/plugins/tree/main/pstack)
- There are 24 "principle" skills, one rule each, grouped core / architecture / verification / delegation / meta. Examples: laziness-protocol ("Bias toward deletion and the smallest change…"), build-the-lever ("Build the tool that does it or proves it… instead of working by hand"), prove-it-works ("Verify against the real artifact… not a proxy, self-report, or 'it compiles'"), guard-the-context-window ("Route bulk to subagents; keep summaries in the main thread"), never-block-on-the-human, encode-lessons-in-structure ("Encode the rule as a lint, metadata flag, runtime check, or script instead of more text"). `poteto-mode` keeps an inline index of them. — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)
- Subagents: `poteto-agent` wraps any helper agent so it "reads `poteto-mode` in full… before doing any work" ("substituting `generalPurpose` skips that read and drifts"). "Comment Sicko" is a read-only comment reviewer. — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)

**Opinionated points**
- "why are there no planning skills? … personally, i don't believe in planning. the best spec is code." This is the opposite of Matt Pocock's spec-first flow and of RePPIT/OpenSpec from Week 2. — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)
- It uses several models on purpose ("many of my skills use multi-model workflows to take advantage of each model's unique strengths"), and only keeps review findings that a run proves. — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)
- "make it yours": `poteto-mode` "is my style. you may not want exactly that", so `/automate-me` builds your own mode skill on top. — [pstack README](https://github.com/cursor/plugins/tree/main/pstack)

**Three concrete skills (from their SKILL.md files)**
- **`tdd`**: frontmatter `disable-model-invocation: true`, so it runs only when you type it. Description: "Use only when the user explicitly asks for TDD… OR when the bug has an obvious cheap local test target. Skip when the test path is unclear, expensive, integration-heavy…". Steps: understand the bug → choose the narrowest executable check → write the failing test first → run it and confirm it fails *for the intended reason* → smallest fix → rerun. It insists "Prefer no new test over a bad test". The final report must name the failing-before and passing-after evidence. No scripts. — [pstack/skills/tdd/SKILL.md](https://github.com/cursor/plugins/blob/main/pstack/skills/tdd/SKILL.md)
- **`blast-radius`**: finds what a change could break elsewhere. Key idea: "Listing the callers is not the job. The agent can grep those in a second. The job is the breakage grep won't show you." It uses a 5-rung "How sure are you" ladder: 1 "You said so. Worthless on its own" → 2 pointed at a `file:line` → 3 walked the failure → 4 "You ran it" → 5 reproduced in the running app. Find "the one fact it's safe because of" and prove it with a script. For big changes, run it as an `arena` across models. — [pstack/skills/blast-radius/SKILL.md](https://github.com/cursor/plugins/blob/main/pstack/skills/blast-radius/SKILL.md)
- **`interrogate`**: "Adversaries try to break a change or a design. A finding survives only when a run proves it. Report the findings. Do not apply fixes." It states the intent using `in-your-own-words`, fans out adversary agents in separate worktrees using the `arena` skill's phases, and gives each the brief "Break this change. Prove each finding with a run against the real code… Leave out anything you did not run." Then it reruns each finding's command and keeps only the reproducible ones. This shows skills composing other skills. — [pstack/skills/interrogate/SKILL.md](https://github.com/cursor/plugins/blob/main/pstack/skills/interrogate/SKILL.md)
- **`poteto-mode`** shows the "SKILL.md + scripts" pattern: its folder bundles a tested TypeScript `watch-pr` CLI for babysitting PRs. — [GitHub tree](https://github.com/cursor/plugins/tree/main/pstack/skills/poteto-mode)

### Inferences
- For beginners, pstack illustrates three ideas: (1) a **router skill** (`poteto-mode`) sitting on top of many small skills, (2) **skills calling other skills** (interrogate → arena, in-your-own-words), and (3) skills that hold rules (principles) rather than procedures.
- Many skills set `disable-model-invocation: true`, so the user has to type them. This is the same user-invoked vs model-invoked split that Matt Pocock's repo now makes explicit.

### Gaps
- I did not read `poteto-mode/SKILL.md` itself or the guide chapters. The playbook descriptions come from the README.
- No external date for pstack's first release was checked. The version number is 0.15.51.

## 3. Matt Pocock's Skills: what exists now, organisation, install, flow, and what's new

### Takeaway
github.com/mattpocock/skills ("Skills For Real Engineers") is now a versioned plugin (changelog at 1.3.2) in the official Claude Code marketplace. It also installs for Codex, Copilot, Gemini CLI, and through `npx skills`. Skills are grouped by **Engineering / Productivity** and labelled **User-invoked vs Model-invoked**. The core flow is the same one the course already teaches, but the names changed: `to-prd` became **`to-spec`**, `to-plan` and `to-issues` merged into **`to-tickets`**, the build step is **`implement`** (driving `tdd` and `code-review`), and **`pr`** and **`retro`** close it out. New additions include `ask-matt`, `implement-spec`, `wayfinder`, `grilling`, `wait-what` and `writing-for-agents` (his current skill about writing skills).

### Cited Findings
**Metadata**
- Repo description: "Skills for Real Engineers. Straight from my .agents directory." Created 2026-02-03, last pushed 2026-12-05. The GitHub API reports **340,870 stars** (as of 2026-12-06). That number is unusually high, so verify it before quoting it on a slide. — [GitHub API: mattpocock/skills](https://api.github.com/repos/mattpocock/skills)
- Latest changelog entry: **1.3.2** (Patch). Earlier: 1.3.1, 1.3.0, 1.2.x, 1.1.0, 1.0.0. — [CHANGELOG.md](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)
- README pitch: "My agent skills that I use every day to do real engineering - not vibe coding." It contrasts itself with GSD, BMAD and Spec-Kit, which "try to help by owning the process… they take away your control". His skills are "small, easy to adapt, and composable. They work with any model." — [README](https://github.com/mattpocock/skills)

**Install (README)**
- Claude Code: `claude plugin install mattpocock-skills@claude-plugins-official` (updates itself).
- Codex: `codex plugin marketplace add mattpocock/skills` then `codex plugin add mattpocock-skills@mattpocock`.
- GitHub Copilot CLI/VS Code: `copilot plugin marketplace add mattpocock/skills`, `copilot plugin install mattpocock-skills@mattpocock`.
- Gemini CLI: `gemini skills install https://github.com/mattpocock/skills.git --path skills/engineering` (and `skills/productivity`).
- Anything else: `npx skills@latest add mattpocock/skills -a <agent>`. This copies editable files. "Pick one per agent, because installing both gives you every skill twice."
- Then run `/setup-matt-pocock-skills` once per repo. It asks for the issue tracker (GitHub, GitLab, local files…), triage labels, and where to save docs.
- Source: [README](https://github.com/mattpocock/skills)

**Organisation and current skill list (README "Reference")**
- The split is about who can trigger a skill. "User-invoked skills are reachable only when you type them… their job is to orchestrate. Model-invoked skills can be invoked by you or reached for automatically by the agent… they hold the reusable discipline. A user-invoked skill may invoke model-invoked skills, but never another user-invoked one." — [README](https://github.com/mattpocock/skills)
- **Engineering, user-invoked:** ask-matt, grill-with-docs, triage, improve-codebase-architecture, setup-matt-pocock-skills, to-spec, to-tickets, implement, implement-spec, wayfinder, retro.
- **Engineering, model-invoked:** prototype, diagnosing-bugs, research, tdd, domain-modeling, codebase-design, code-review, pr, wizard.
- **Productivity, user-invoked:** grill-me, handoff, teach, to-questionnaire, wait-what.
- **Productivity, model-invoked:** grilling, writing-for-agents.
- Source: [README](https://github.com/mattpocock/skills)
- Skill folders hold more than SKILL.md: Codex metadata (`agents/openai.yaml`), disclosed reference files (`codebase-design/DEEPENING.md`, `DESIGN-IT-TWICE.md`; `domain-modeling/ADR-FORMAT.md`, `GLOSSARY-FORMAT.md`; `prototype/LOGIC.md`, `UI.md`) and scripts (`diagnosing-bugs/scripts/hitl-loop.template.sh`). — [GitHub tree API](https://api.github.com/repos/mattpocock/skills/git/trees/HEAD?recursive=1)

**The flow and how it is framed now (README "Why These Skills Exist")**
- #1 "The Agent Didn't Do What I Want" → a grilling session: `/grill-me` (non-code) or `/grill-with-docs`. "These are my most popular skills… Use them every time you want to make a change."
- #2 "The Agent Is Way Too Verbose" → a shared language (Domain-Driven Design's "ubiquitous language") kept in a glossary file. `/grill-with-docs` builds it and records decisions as ADRs. Example: "BEFORE: 'There's a problem when a lesson inside a section of a course is made real…' AFTER: 'There's a problem with the materialization cascade'." He calls it "the single coolest technique in this repo".
- #3 "The Code Doesn't Work" → feedback loops: types, browser access, tests. `/tdd` (red-green-refactor) and `/diagnosing-bugs` ("build a feedback loop that goes red on this bug → minimise → hypothesise → instrument → fix → regression-test").
- #4 "We Built A Ball Of Mud" → `/to-spec` asks which modules you're touching. `/improve-codebase-architecture` surveys the codebase for "deepening opportunities" (Ousterhout's deep modules) and outputs a visual HTML report. "I recommend running it on your codebase once every few days."
- Source: [README](https://github.com/mattpocock/skills)
- Main flow: grill → `to-spec` → `to-tickets` → `implement` (drives `/tdd` "at pre-agreed seams" and closes with `/code-review` before committing) → `pr` → `retro`. The changelog says `retro` is "the last step of the main flow, after `code-review`" and `pr` is "the PR-body close-out". — [README](https://github.com/mattpocock/skills); [CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)

**What's NEW or changed compared with the course's existing chapter (grill-me → PRD → issues → fresh-session TDD → review)**
- **Renames and merges:** "`to-prd` is renamed to `to-spec`… (it still opens with 'you may know this document as a PRD')". "`to-plan` and `to-issues` are merged into one `to-tickets` skill". `diagnose` became `diagnosing-bugs`. The `review` skill became `code-review`. `CONTEXT.md`/`CONTEXT-MAP.md` became **`GLOSSARY.md`/`GLOSSARY-MAP.md`**. The taxonomy "Commands / Skills" became "User-invoked / Model-invoked". — [CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)
- **`to-tickets`** writes "tracer-bullet tickets, each declaring its blocking edges", either in a local file or as native blocking links on a tracker. In 1.3.2 each ticket became a sub-issue of its source issue. It also handles a "wide refactor" whose blast radius would break thousands of call sites. — [README](https://github.com/mattpocock/skills); [CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)
- **`implement`** is new as a named build step. It builds a spec or tickets, drives `/tdd` and closes with `/code-review` before committing. Changesets in progress include "implementer-fresh-per-ticket" (a fresh session per ticket is now enforced) and "implement-commit-before-review". — [README](https://github.com/mattpocock/skills); [.changeset listing](https://github.com/mattpocock/skills/tree/main/.changeset)
- **`implement-spec`** (graduated in 1.3.0) implements a whole spec in one run. It "reads the tickets as a task graph, runs implementer subagents in their own worktrees across the ready frontier, and lands everything on one integration branch, closing out with `code-review`." This is the parallel alternative to running `implement` per ticket. — [CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)
- **`code-review`** is "Two-axis review… **Standards** (does it follow the repo's coding standards, plus a Fowler smell baseline?) and **Spec** (does it faithfully implement the originating issue/spec?), run as parallel sub-agents so neither pollutes the other." — [README](https://github.com/mattpocock/skills)
- **`wayfinder`** plans "a huge chunk of work, more than one agent session can hold, as a shared map of decision tickets on the issue tracker". It is deliberately a "situational on-ramp, not the new main entry flow". — [README](https://github.com/mattpocock/skills); [CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)
- **`ask-matt`** is a router over the user-invoked skills ("Ask which skill or flow fits your situation"). **`grilling`** is the model-invoked interview primitive shared by grill-me, grill-with-docs, triage, wayfinder and improve-codebase-architecture. 1.3.2 phrases each question "so 'yes' accepts the recommended answer". — [README](https://github.com/mattpocock/skills); [CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)
- Other additions: `research` (a background agent that writes a cited Markdown file from primary sources), `prototype` (a throwaway single HTML file or UI variants), `pr` (PR body: smallest visual, before/after evidence, "one-way or two-way door" merge risk), `retro`, `wizard` (generates an interactive bash script for steps only a human can do), `handoff`, `teach`, `to-questionnaire`, `wait-what` ("Fire this the moment a message doesn't land"). — [README](https://github.com/mattpocock/skills)
- **Removed:** `caveman`, `zoom-out`, `resolving-merge-conflicts` ("the agent works through an in-progress merge or rebase conflict without a dedicated skill"). — [CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)
- Packaging: "Ship the skill set as a native Claude Code plugin, listed in Claude Code's official marketplace", plus Codex metadata next to each skill's frontmatter "so the set works in both harnesses without generated copies". — [CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md)

**Skills about writing skills**
- The history is `write-a-skill` → replaced by `writing-great-skills` → **breaking rename to `writing-for-agents`** (model-invoked, Productivity). Its description: "Writing documents for agents. Use when creating or editing skills, or modifying AGENTS.md or CLAUDE.md." Skill-specific mechanics (frontmatter, invocation choice, router skills) are in a disclosed `SKILL-MECHANICS.md`. — [CHANGELOG](https://github.com/mattpocock/skills/blob/main/CHANGELOG.md); [writing-for-agents/SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md)
- Key concepts in `writing-for-agents`, beginner-friendly and quotable ([SKILL.md](https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md)):
  - **Context pointer:** "a reference held in the agent's context that names some out-of-context material and encodes the condition for reaching it. A skill's description is one." "The pointer's wording, not its target, decides when the agent reaches the material."
  - **Two loads:** *context load* (always-loaded text costs tokens and attention every turn) versus *cognitive load* (the human has to know which documents exist).
  - **Information hierarchy / progressive disclosure:** in-file steps → in-file reference → disclosed reference in a separate file. "Inline what every branch needs, and push behind a pointer what only some branches reach."
  - **Completion criteria:** every step needs a clear "done" condition, or the agent stops too early ("premature completion").
  - **Leading words:** pick a single word the model already knows to stand for a behaviour (e.g. "fast, deterministic, low-overhead" → *tight*; a loop that goes *red*).
  - **Negation:** "steering by prohibition drags the forbidden behaviour into context… Don't think of an elephant". State the positive target instead.
  - **Pruning:** keep a single source of truth. Don't restate what the environment (`package.json`, `--help`) already says. Delete "no-ops", meaning instructions the model already follows by default.
- `retro` also feeds back into skills. It suggests improvements to "steering files, tooling" after a session. — [README](https://github.com/mattpocock/skills)

### Inferences
- If the course chapter uses "PRD", "to-issues" or "CONTEXT.md", it is out of date. Current names: `to-spec`, `to-tickets`, `GLOSSARY.md`, `implement`/`implement-spec`, `code-review`.
- Matt Pocock and pstack disagree on planning: Matt is spec-first, pstack says "the best spec is code". That contrast could make a good beginner slide.

### Gaps
- The GitHub tree API response was truncated, so the full per-skill file list (especially under `skills/productivity/`) comes from the README, not the tree. `chief-of-staff` and `triage` appear in the changelog/README, but their folders were not confirmed in the tree.
- `SKILL-MECHANICS.md` was not read.
- The star count (340,870) is unverified beyond the API response.

## 4. Lee Robinson's guest talk (Thu 10/8)

### Takeaway
The talk is titled **"How always-on agents work"** (Lee Robinson · Stanford CS146S · October 8, 2026), 46 slides, and the PDF is publicly downloadable. It is mostly not about skills. It starts from the Week 1 agent loop and explains how to turn it into a server-hosted, event-triggered agent with its own VM, memory and skills (SpaceX's "Bot", i.e. Grok Bot). It covers the harness, context engineering (prompt caching, small main context, memory tiers) and where things are heading. His site says he works "on Product at SpaceX… where I help build Grok Bot", while the syllabus calls him "Model Behavior @ SpaceX".

### Cited Findings
All from the slide PDF ([Drive PDF](https://drive.google.com/file/d/1b8WiBk_lcB3ue-jZMLijSUMLj6SDiF6Z/view?usp=drive_link)) unless noted. The deck carries a "Confidential / Safe Harbor Statement" slide about forward-looking statements.
- **Role:** the syllabus says "Lee Robinson (Model Behavior @ SpaceX)" ([themodernsoftware.dev](https://themodernsoftware.dev/)). leerob.com says "I work on Product at SpaceX, where I help build Grok Bot", "formerly at Cursor", and earlier Vercel/Next.js. "Model behavior" appears there only in the URL of a July 2026 post titled "How we teach AI models" ([leerob.com](https://leerob.com)). The two role descriptions differ slightly.
- **Slide 3 "You built this in week one":** shows the Week 1 while-loop agent. "This agent stops when you close the terminal. Today: how to build one that keeps running."
- **Slide 4, your agent vs an always-on agent:** it runs on a server instead of in your terminal. It has its own cloud computer (a small VM with a desktop, browser and files). It remembers across months instead of only the messages list. It messages you only through a send tool. It starts on events (messages, schedules, Slack, phone calls) rather than when you type.
- **Agenda:** How we got here / What changed in the models / Inside an always-on agent / The harness / Context engineering / Where this is going / Q&A.
- **Timeline (slide 7):** 2022–23 copy and paste → 2024–25 agents in the terminal → 2025–26 apps built for agents (parallel, background) → now always-on agents. Slide 9: "As models get more capable, the interface gets simpler. Our implementation of this always-on agent is called a Bot."
- **Six new model capabilities (slide 11):** work for hours; hand off to helpers with fresh context; use real tools (shell, files, browser, MCP); use a computer (screen and click); **keep knowledge in files** ("Skills and memories are stored as plain files that the agent reads and updates itself"); **learn by watching** ("Show it how you do a task… it saves the steps as a skill it can reuse").
- **Slide 12, "What the agent knows lives in files":** an example tree with `memory/profile.md` (always in the prompt), `memory/log/2026-10.md`, `skills/linkedin-sourcing/SKILL.md` ("Use this when…"), `skills/weekly-metrics/SKILL.md`, and `routines/morning-brief` (prompt + weekdays 8:00). Points: models are "extremely good at using Linux"; plain text can be read and edited by both you and the agent; "Skills load only when needed, so having many of them is cheap"; "Everything is computer".
- **Inside the agent:** triggers wake it, the process runs a turn then stops, the VM sleeps when idle, state is always saved on the server. A router drops duplicates and a per-conversation queue runs one turn at a time. "Anything worth saying?" → message or stay quiet. The computer is a Firecracker VM per user with a Debian container, virtual displays with Chrome, snapshotted when idle and restored on the next tool call. "Save everything on the server. The virtual machine can then always be rebuilt." It uses durable workflows (e.g. Temporal) instead of job queues, with idempotent steps. In 1:1 chats your new message interrupts the turn; group messages are batched.
- **Harness:** a single `SendToUser` tool talks to you; the model's regular text is never shown. "Quiet is allowed." Tools are paired with UI (sign-in forms that keep passwords from the model, payment approvals, email drafts). "Load tool details only when needed" (names first, details on demand). "Try the cheapest option first": what it knows → app API connector → web search → its own signed-in browser → full desktop → ask you. Three ways to use a computer: read the page structure, click on pixels (1280×800), or ask a person at logins, captchas and payments. One main agent with helpers (general, computer-use, video, cloud coding agent).
- **Tool design tips (slide 30):** "Don't add or remove tools between turns. If a tool can't be used right now, have it return a clear error". "Keep each tool's description and schema under 4,000 characters". Use a dedicated state-saving tool rather than shell. "Write errors that say what to do next".
- **Safety (slide 31):** a separate model reviews risky actions ("No answer in 15 seconds means blocked"). Email and webhook text is labelled untrusted. "Memories are treated as information, not instructions". New routines need your OK. Secrets go in env vars, never to the model.
- **Context engineering:** keep the start of the prompt identical so the provider's cache is reused (tools → system prompt + memory snapshot → first message → history appended → newest message last). "Treat a cache miss like a bug", with each section hashed separately. Keep the main context small: long outputs go to files, screenshots to helpers, "Instructions become skills. The prompt keeps a one-line pointer." Summarise a big turn (>100,000 tokens) about 10 minutes later while the cache is still warm. Memory tiers: Profile (up to 100 facts / 4,000 chars, always in the prompt), Log (30 most relevant dated events), Notes, and everything else via a memory search tool.
- **Where it's going:** the model is trained for the product (SFT on the harness; RL on long instructions, "using skills and memories", grounding). Inner loop: every failure becomes an eval. "Delete the product. Assume models will get much better. Build as little as you can around them". 6–12-month predictions: longer projects, better memory, "Skills they weren't trained for", "Knowledge written down". Open problems: testing long-running agents, correct memory, prompt injection, when to speak, coordination, cost. "Every agent product will have: Durable workflows… Memory and skills, Triggers and scheduled jobs…".
- **Takeaways (slide 45):** "Architecture compounds"; "Build your own: start from your week-one agent and add a server, a computer, and memory"; "Learn the fundamentals".

### Inferences
- The skills-related content in this talk is: skills as plain files loaded on demand ("having many of them is cheap"), "instructions become skills, the prompt keeps a one-line pointer" (progressive disclosure), and agents learning new skills by watching a demonstration. Most of the rest (caching, memory, harness) overlaps with existing course chapters such as context engineering and agent architecture.

### Gaps
- No recording or transcript. Figures like "100 facts in 4,000 characters" are as stated on the slides; the deck itself marks them as "Simplified example" or "Illustrative" in places.

## 5. Tuesday 10/6 lecture slides: "All about agent skills (including web skills)"

### Takeaway
It is a short deck (Mihail Eric). It defines skills as "a standard for dynamically loaded agent capabilities… like scripts for agents", groups example skills into categories (each tied to the readings: Matt Pocock's grill skills, pstack's create-verification-skill, browse.sh for browser work), gives best practices, and ends with an APIs vs MCP vs Skills comparison.

### Cited Findings
All from the Google Slides text export ([slides](https://docs.google.com/presentation/d/15bPu5c-i8D8McTh6l7SpUPk2n9M_Y-CdDQLfyzL8RD8/edit?usp=sharing)):
- **Logistics:** "Assignment 3 due Friday", Claude Code and Cursor credits, "Austin from Cmux!", guest lecture Lee Robinson.
- **Why:** "MCP is good for 3rd party integrations for coding agents". "LLMs are amazingly good at following longer form procedures and exposing such capabilities is an important part of any harness".
- **Agent skills:** "A standard for dynamically loaded agent capabilities". Domain-specific; "Combine code and prompts"; "Loaded by agent as needed". Use cases: document authoring, PowerPoint creation, data analysis. "Like scripts for agents". Followed by "DEMO: Provide a skills.md".
- **Skill categories:** code understanding and planning; verification; code style; miscellaneous; browser parsing.
  - Code understanding and planning: "RePPIT skills", "grill-me / grill-with-docs - Matt Pocock", "Develop a mental model of a task".
  - Verification: "create-verification-skill" (the pstack skill).
  - Code style: "Define code-level best practices", "Useful for code review agents" (Demo).
  - Browser parsing: "https://browse.sh/" (Demo).
- **Best practices (slide 1):** "Keep scope focused: One skill, one clearly defined task". "Maintain your own collection of skills that you can easily port across projects". "Mine your own transcripts: Skills are processes written as markdown – dig your own chats to see where you intervened or corrected". "Chefs bring their own knives between kitchens - poteto". "Don't burn tokens/time reinventing the wheel: Equip agents with a CLI tool and wrap the boilerplate in a skill".
- **Best practices (slide 2):** "Include situations and request phrases that should trigger the skill". "Progressive disclosure: Reference specific files as needed with additional context". "Modularize and compose skills". "Maintain a verification skill to have an agent check its work. Allows for improvement loop".
- **APIs vs MCP vs Skills:**
  - APIs: "HTTP/REST/GraphQL service interfaces exposed by app for developers to call". You call them (or an SDK does), and "You decide auth, retries, paginations, input validation".
  - MCP: "Tool definitions exposed by a server so an LLM agent can invoke them in a standardized way". Used by the "model/agent runtime (as 'tool calls')". "Main mechanism for interacting with external resources, data, services".
  - Skills: "Reusable task packages / procedures that teach an agent how to do a job, often by orchestrating multiple tools/endpoints". Used by the "Agent or agent framework as higher level capability it can reach for". "Workflow abstraction - 'here's the repeatable way to complete X.'"

### Inferences
- The "CLI" half of the week title shows up in the lecture as one best practice ("Equip agents with a CLI tool and wrap the boilerplate in a skill") and in browse.sh, which is itself a CLI. There is no separate CLI section in the deck.
- The best practices line up with the readings: "mine your own transcripts" matches pstack's `/automate-me` and `/correct`; "trigger phrases" and "progressive disclosure" match Matt's `writing-for-agents`; "maintain a verification skill" matches pstack's `create-verification-skill`.

### Gaps
- The text export leaves out images and speaker notes, and the demos aren't recorded, so the example skills.md and the code-style skill shown in class are unknown.
