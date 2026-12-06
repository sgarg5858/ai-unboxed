# Agentic development frameworks: RePPIT / RPI, spec-driven development (OpenSpec, Spec Kit, Kiro), and Superpowers

Research date: 6 December 2026. All three ecosystems change fast (command names, versions, star counts), so treat command spellings and counts as of this date and re-check before recording.

## RePPIT and its ancestor Research → Plan → Implement (HumanLayer / Dex Horthy): origin, phases, artifacts, human review, and why splitting phases helps

### Takeaway
RePPIT (Research, Propose, Plan, Implement, Test) comes from Mihail Eric's course material (Stanford CS146S, "The Modern Software Developer", and his Maven course). It extends HumanLayer's Research → Plan → Implement (RPI) by adding a "Propose" step, where the agent offers alternative approaches, and an explicit "Test/review" step. The context-engineering reasoning comes from Dex Horthy (HumanLayer): each phase writes a short markdown artifact, the next phase starts from that artifact in a fresh, small context ("frequent intentional compaction"), and humans review the research and plan, where a mistake costs the most.

### Cited Findings
**Origin of RePPIT**
- The levelup-labs-ai/reppit-framework README says RePPIT was "designed by Mihail Eric (Head of AI, creator of Stanford's first AI software engineering course)" and links to themodernsoftware.dev. The README calls it a methodology for shipping production code with AI. — [levelup-labs-ai/reppit-framework](https://github.com/levelup-labs-ai/reppit-framework)
- That repo ships one prompt file per phase in `commands/`: `research-codebase.md`, `make-proposals.md`, `make-plan.md`, `implement.md`, and `review-code.md` (the Test step is a code review). It also has a `templates/` folder. The repo is small (2 commits, about 7 stars). — [levelup-labs-ai/reppit-framework](https://github.com/levelup-labs-ai/reppit-framework)
- Mihail Eric teaches "AI Software Development: From First Prompt to Production Code" (Maven, under "The Modern Software Developer"). The listing calls him "Created Stanford's first AI coding class. Former YC founder and Amazon AI lead." His GitHub hosts the CS146S assignments, taught at Stanford in fall 2025. — [Maven course](https://maven.com/the-modern-software-developer/ai-course); [assignments repo summary](https://github-trending-ai.pages.dev/news/en/mihail911-modern-software-dev-assignments)
- themodernsoftware.dev lists topics including "MCP, agent skills, spec-driven development, loop engineering, and the software factory". — [themodernsoftware.dev](https://themodernsoftware.dev)
- An MLOps Community blog post titled "RePPIT: A Framework to Ship Production Code 2-3X Faster" exists, but its URL now 301-redirects to aaif.io, which returns 404, so I could not read it. From the search snippet: "The proposal prompt takes the research doc plus your feature description and returns two distinct approaches", rather than several near-copies of the same idea. — [MLOps Community (search snippet only)](https://mlops.community/blog/reppit-a-framework-to-ship-production-code-2-3x-faster)
- Community variants exist. reppit-health adds a "Secure" stage and HIPAA/SOC2/HITRUST compliance gates; its flow runs Research → Propose → Plan, then "pauses for your review". — [carainc/reppit-health](https://github.com/carainc/reppit-health)
- One practitioner comparison (search snippet) places RePPIT between strict Spec Kit and the more autonomous OpenSpec, and says it gives the most direct control over each step. — [PapersPod Framework_RePPIT.md](https://github.com/bt-dot-cs/PapersPod/blob/main/Framework_RePPIT.md) (secondary; only the snippet was read)

**Phases of RePPIT (as described across the sources)**
- Research: get familiar with the relevant part of the codebase and write a research doc.
- Propose: give 2 distinct options or approaches, informed by the research doc.
- Plan: a human-in-the-loop checkpoint covering design, file changes, tasks and testing strategy.
- Implement: carry out the plan.
- Test: unit, integration and user testing, plus code review (the prompt file is `review-code.md`).
- Sources: [search summary of MLOps/PapersPod/gist](https://gist.github.com/vijaybhorems/d5681b85e2611c7702cba1ade782bee7); [reppit-framework](https://github.com/levelup-labs-ai/reppit-framework)

**RPI (HumanLayer, Dex Horthy): the context-engineering basis**
- The source document is "Advanced Context Engineering for Coding Agents" (ace-fca.md) in HumanLayer's GitHub repo, tied to an August 2025 talk. It calls the core practice "frequent intentional compaction". — [humanlayer/advanced-context-engineering-for-coding-agents](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)
- Core claim: "the contents of your context window are the ONLY lever you have". The whole workflow is designed around context management, "keeping utilization in the 40%-60% range" depending on complexity. — [ace-fca.md](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)
- Compaction means distilling noisy material (file searches, build logs, big JSON blobs) into structured artifacts. — [ace-fca.md](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)
- Research understands the relevant code, the information flow and possible causes, and outputs a research document. Plan lists exact steps, files to edit, and testing and verification per phase, and outputs a plan document. Implement executes the plan phase by phase. On complex work, status is compacted back into the plan file after each verified phase. — [ace-fca.md](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)
- Only Implement runs in a git worktree; the other phases run on main. Steps are sometimes skipped or repeated. — [ace-fca.md](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)
- Human review leverage: "A bad line of code is… a bad line of code. But a bad line of a **plan** could lead to hundreds of bad lines of code." A bad line of research "could land you with thousands of bad lines of code." A ~200-line plan is easier to review than 2,000 lines of Go. "you build high-leverage human review into your pipeline." — [ace-fca.md](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)
- Subagents: "Subagents are about context control", not role-play. They run searches and summaries in a fresh context so the parent isn't filled with Glob, Grep and Read output. — [ace-fca.md](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)
- Reported results:
  - A bug-fix PR in BAML (300k lines of Rust), a codebase the author had never worked in, done in about an hour and approved by the maintainer the next morning.
  - About 35k lines of code (cancellation plus WASM support) shipped in about 7 hours: 3 hours on research and plans, 4 on implementation. Estimated at 3–5 senior-engineer days per feature.
  - An intern shipped 2 PRs on day 1 and 10 by day 8.
  - A team of 3 spends about $12k a month on Opus.
  - Failures: a parquet-java effort to remove Hadoop dependencies failed after 7 hours because research missed deep dependency chains.
  - Source: [ace-fca.md](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)
- Follow-up talk: "No Vibes Allowed: Solving Hard Problems in Complex Codebases" (Dex Horthy, AI Engineer Code 2025).
  - It introduces the informal "dumb zone": results degrade as the context fills, with diminishing returns perhaps from around 40% utilization. This is a variable guideline, not a fixed threshold.
  - Research should be grounded in the current code rather than in onboarding docs, which drift out of date.
  - Horthy says the RPI labels may not be permanent; the lasting principles are compaction and avoiding overloaded context.
  - Reported result: about 2–3x throughput after 8 hard weeks, for a 3-person team.
  - Source: [AI Engineer talk page](https://ai.engineer/talks/context-engineering-for-complex-codebases)
- A Feb 2026 podcast describes RPI as forcing agents to "generate intermediate design artifacts and align on architectural decisions" before code. — [Dev Interrupted](https://devinterrupted.substack.com/p/dex-horthy-on-ralph-rpi-and-escaping)

### Inferences
- For slides, RePPIT can be presented as "RPI + Propose + Test". Each phase is a separate prompt or slash command whose only output is a small markdown file. The next phase starts in a fresh session and reads only that file. This is the "intentional compaction" idea: you choose what survives instead of letting auto-compact choose.
- Human checkpoints in RePPIT: after Research (is the map of the code right?), after Propose (pick option A or B), and after Plan (approve the exact steps). Code review happens at Test. The leverage argument is that the earlier the review, the more downstream code it protects.
- A good beginner example: "Add CSV export to the reports page".
  - research.md lists the files that build reports and the existing export helpers.
  - proposal.md offers (A) client-side export or (B) a server endpoint.
  - plan.md lists the phases, files and tests for the chosen option.
  - The diff is then implemented phase by phase and checked against tests and review.

### Gaps
- I could not find a primary written definition of RePPIT by Mihail Eric; the MLOps/AAIF blog post is now a 404. The exact artifact file names RePPIT prescribes (e.g. `research.md`, `proposal.md`, `plan.md`) are unverified; only the prompt-file names are confirmed.
- I could not confirm the syllabus week title "Advanced prompting + agentic dev frameworks" from a primary source.
- HumanLayer's exact folder for artifacts (often reported as `thoughts/shared/research/` and `thoughts/shared/plans/`) and command names (`research_codebase`, `create_plan`, `implement_plan`) could not be verified: the commands URL returned 404.
- A reported later evolution, "QRSPI" (Question → Research → Spec → Plan → Implement), appears only on a third-party wiki and is unverified.

## OpenSpec: workflow, commands, folder layout, supported agents, comparison with Spec Kit and Kiro, example change folder

### Takeaway
OpenSpec (Fission-AI, MIT, about 76.5k stars, v2.x) is a lightweight, brownfield-first spec layer. `openspec/specs/` holds the current truth about system behaviour. Each piece of work is a change folder under `openspec/changes/<name>/` containing `proposal.md`, delta specs, an optional `design.md` and `tasks.md`. The flow is explore (optional) → propose → apply → archive; archiving merges the deltas into the main specs. Spec Kit (GitHub) is heavier and more gated, and Kiro (AWS) is an IDE/CLI product with a built-in requirements → design → tasks flow.

### Cited Findings
**What OpenSpec is and its commands**
- Tagline: "Spec-driven development (SDD) for AI coding assistants". It aims for humans and AI to agree on what to build before code is written. MIT licence, about 76.5k stars. The README mentions "Upgrade to 2.0" and "Coming from 1.x". — [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec)
- Workflow:
  - `/openspec-explore` (optional) is a "no-stakes thinking partner".
  - `/openspec-propose <what-you-want-to-build>` creates the change folder and its artifacts.
  - `/openspec-apply-change` works through the tasks.
  - `/openspec-archive-change` archives the change and updates the specs.
  - Codex uses `$openspec-propose`; plain-language requests also work.
  - Source: [OpenSpec README](https://github.com/Fission-AI/OpenSpec)
- The expanded profile (`openspec config profile`, then `openspec update`) adds `openspec-new-change`, `-continue-change`, `-ff-change` (fast-forward), `-verify-change`, `-bulk-archive-change` and `-onboard`. — [OpenSpec README](https://github.com/Fission-AI/OpenSpec)
- Install: `npm install -g @fission-ai/openspec@latest` (Node ≥ 22.20.0), or curl/PowerShell scripts or Homebrew. Then `openspec init` in the repo. — [OpenSpec README](https://github.com/Fission-AI/OpenSpec)
- "Works with 30+ AI assistants via skills"; the full list is on the Supported Tools page. — [OpenSpec README](https://github.com/Fission-AI/OpenSpec)

**Folder layout and artifacts**
- Layout:
  - `openspec/specs/` holds the live specs, organized by domain.
  - `openspec/changes/<change-name>/` holds in-flight changes.
  - `openspec/changes/archive/<date-change-name>/` holds completed changes.
  - Source: [OpenSpec README](https://github.com/Fission-AI/OpenSpec); [concepts.md](https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/docs/concepts.md)
- Change folder:
  - `proposal.md`: why and what, with Intent, Scope (in and out) and Approach.
  - `specs/`: delta requirements and scenarios.
  - `design.md`: technical approach, architecture decisions, data flow and file changes.
  - `tasks.md`: a numbered checklist, e.g. `- [ ] 1.1 Create ThemeContext with light/dark state`.
  - Source: [concepts.md](https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/docs/concepts.md)
- Artifact dependencies: proposal → (specs, design, in either order) → tasks. Dependencies are "enablers, not gates". The first principle is "fluid not rigid — no phase gates, work on what makes sense". The approach is brownfield-first: "Most software work isn't building from scratch." — [concepts.md](https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/docs/concepts.md)
- Spec format:
  - `### Requirement:` and `#### Scenario:` headings.
  - RFC 2119 keywords (SHALL/MUST, SHOULD, MAY).
  - GIVEN/WHEN/THEN scenarios, e.g. "The system MUST expire sessions after 30 minutes of inactivity."
  - Source: [concepts.md](https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/docs/concepts.md)
- Delta spec:
  - Heading `# Delta for <domain>`, with sections `## ADDED Requirements` (appended), `## MODIFIED Requirements` (replaces the existing requirement; can note "(Previously: 30 minutes)") and `## REMOVED Requirements` (deleted).
  - Archive applies the deltas, then moves the folder to `changes/archive/` with a date prefix, keeping all artifacts for history.
  - Source: [concepts.md](https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/docs/concepts.md)
- Third-party guides add detail:
  - A MODIFIED requirement must be copied in full, or content is lost at archive.
  - The schema asks REMOVED entries for a Reason and a Migration.
  - Some sources mention a RENAMED section, which the official concepts.md does not document.
  - Source: [search results incl. OpenSpec schema.yaml on unpkg](https://app.unpkg.com/@fission-ai/openspec@1.1.1/files/schemas/spec-driven/schema.yaml)
- Example in the README: `openspec/changes/add-dark-mode/{proposal.md, design.md, tasks.md, specs/}`. After archive, it becomes `openspec/changes/archive/2025-01-23-add-dark-mode/`. — [OpenSpec README](https://github.com/Fission-AI/OpenSpec)
- Extras: "Stores" (beta) are shared planning repos for cross-repo features. The README recommends high-reasoning models for planning and implementation. Anonymous telemetry can be turned off. — [OpenSpec README](https://github.com/Fission-AI/OpenSpec)

**OpenSpec's own comparison**
- Spec Kit is "Thorough but heavyweight", with "Rigid phase gates, lots of Markdown, Python setup".
- Kiro is "Powerful", but locks you into "their IDE" and is "limited to Claude models".
- Source: [OpenSpec README](https://github.com/Fission-AI/OpenSpec) (vendor's own framing)

**GitHub Spec Kit**
- About 154k stars; the latest news entry is dated 16 Oct 2026.
- Commands:
  - Core: `/speckit-constitution`, `/speckit-specify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement` and `/speckit-converge` (hyphenated now; older docs used `/speckit.specify`).
  - Extensions for bug fixing (`/speckit-bug-assess`, `-fix`, `-test`) and idea assessment.
  - CLI: `specify init`.
  - Tagline: "Build with a spec, fix a bug, or assess an idea — with your coding agent."
  - Source: [github/spec-kit](https://github.com/github/spec-kit)
- Böckeler (Oct 2025): the flow is Constitution → Specify → Plan → Tasks.
  - The constitution holds immutable principles and acts as a "memory bank".
  - One spec folder held about 8 files (spec, plan, tasks, research, data-model, api…).
  - Each spec gets its own branch.
  - Source: [Böckeler, martinfowler.com](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)

**Kiro (AWS)**
- Every spec produces `requirements.md` (or `bugfix.md` for bug fixes), `design.md` and `tasks.md`.
  - Feature specs use user stories with acceptance criteria, with a Requirements-First or Design-First option.
  - Bugfix specs record current, expected and unchanged behaviour.
  - "Quick Spec" generates all three files in one pass without approval gates.
  - "Run all tasks" builds a dependency graph and runs independent tasks concurrently in waves.
  - Markdown Review lets you comment on passages.
  - The page was updated 15 Nov 2026 and is available in the IDE, CLI and Web.
  - Source: [Kiro docs: Specs](https://kiro.dev/docs/specs/)
- Böckeler: requirements use GIVEN/WHEN/THEN acceptance criteria, and tasks trace back to requirement numbers. The "steering" memory bank defaults to product.md, structure.md and tech.md. — [Böckeler](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)

### Inferences
- Concrete slide example (synthesized from the concepts.md formats). The change is `add-remember-me`.
  - `proposal.md`: "Intent: users get logged out too often. Scope: add 'remember me' (in), SSO (out)."
  - `specs/auth/spec.md` (delta): `## MODIFIED Requirements` / `### Requirement: Session expiry` / "The system MUST expire sessions after 30 minutes of inactivity unless 'remember me' is checked (Previously: 30 minutes always)", followed by a `#### Scenario` with WHEN/THEN lines.
  - `tasks.md`: `- [ ] 1.1 Add checkbox`, `- [ ] 1.2 Extend cookie TTL`, `- [ ] 2.1 Tests`.
  - After `/openspec-archive-change`, `openspec/specs/auth/spec.md` contains the new rule.
  - Label this as illustrative, not from the repo.
- Main difference: OpenSpec stores specs as changes against a living spec (deltas, which suits brownfield work). Spec Kit writes a full spec package per feature branch, with a constitution. Kiro builds the three-file flow into its own tool.

### Gaps
- I did not see the official Supported Tools list (the README says 30+).
- I could not verify the exact current Spec Kit artifact file names from the README (they were linked to spec-driven.md, which I didn't read). The file list comes from Böckeler's Oct 2025 article.
- I could not confirm the Kiro `.kiro/specs/<feature>/` path or EARS notation from the fetched page (both widely reported, but not on that page).

## Superpowers (Jesse Vincent / obra): what it is, core workflow, skill names, triggering, installation

### Takeaway
Superpowers is an MIT plugin and skills library (about 333k stars) that turns a coding agent into a disciplined dev process. A session-start bootstrap tells the agent that skills are mandatory. The agent then runs: brainstorming (a design doc) → a git worktree → writing-plans (2–5-minute tasks with exact files, code and verification) → subagent-driven-development (a fresh subagent per task, each reviewed) or executing-plans → strict TDD → code review → finishing-a-development-branch.

### Cited Findings
- It describes itself as "a complete software development methodology for your coding agents, built on top of a set of composable skills and some initial instructions." MIT licence, about 333k stars, 687 commits; no version is shown. — [obra/superpowers](https://github.com/obra/superpowers)
- Launched 9 Oct 2025, the same day Anthropic released Claude Code plugins. — [blog.fsck.com](https://blog.fsck.com/2025/10/09/superpowers/)
- Install in Claude Code with `/plugin install superpowers@claude-plugins-official`, or add the `obra/superpowers-marketplace` marketplace. Also available for Codex (App and CLI), Cursor (`/add-plugin superpowers`), Gemini CLI (`gemini extensions install https://github.com/obra/superpowers`), GitHub Copilot CLI, OpenCode, Antigravity, Devin CLI, Factory Droid, Grok Build, Kimi Code, Pi, Qwen Code, Hermes and Muse. — [obra/superpowers](https://github.com/obra/superpowers)
- Basic workflow:
  1. brainstorming asks questions and plays back its understanding. Small changes are agreed in chat; projects get a written design doc.
  2. using-git-worktrees runs after design approval. It makes an isolated branch workspace, runs setup and checks for a clean test baseline.
  3. writing-plans makes tasks of about 2–5 minutes, each with "exact file paths, complete code, and verification steps".
  4. subagent-driven-development (a fresh subagent per task, with a review after each) or executing-plans (inline in one session, with one final review).
  5. test-driven-development "Enforces RED-GREEN-REFACTOR: write failing test, watch it fail, write minimal code, watch it pass, commit" and "Deletes code written before tests".
  6. requesting-code-review reviews against the plan; "Critical issues block progress".
  7. finishing-a-development-branch verifies tests, offers merge/PR/keep/discard and cleans up the worktree.
  - Source: [obra/superpowers](https://github.com/obra/superpowers)
- The 15 skills:
  - test-driven-development
  - systematic-debugging (a four-phase root-cause process: root-cause tracing, defense-in-depth, condition-based waiting)
  - verification-before-completion
  - diagnosing-superpowers
  - brainstorming
  - writing-plans
  - executing-plans
  - dispatching-parallel-agents
  - requesting-code-review
  - receiving-code-review
  - using-git-worktrees
  - finishing-a-development-branch
  - subagent-driven-development ("two-stage review: spec compliance, then code quality")
  - writing-skills
  - using-superpowers
  - Source: [obra/superpowers](https://github.com/obra/superpowers)
- Triggering: "because the skills trigger automatically, you don't need to do anything special"; "The agent checks for relevant skills before any task"; "Mandatory workflows, not suggestions". — [obra/superpowers](https://github.com/obra/superpowers)
- Mechanism (Oct 2025):
  - A session-start hook injects a bootstrap ("You have Superpowers") that points to a getting-started SKILL.md.
  - The bootstrap rule is "If you have a skill to do something, you must use it to do that activity."
  - Vincent applied Cialdini's persuasion principles (authority, commitment) to make skills stick. He cites a study he co-authored with Cialdini and Dan Shapiro, which found that LLMs respond to such principles.
  - Skills are "pressure-tested" on subagents in realistic scenarios (a production outage costing money each minute, a sunk-cost situation), because a simple quiz gave a meaningless "perfect score".
  - Source: [blog.fsck.com](https://blog.fsck.com/2025/10/09/superpowers/)
- The project generally does not accept outside contributions of new skills. — [obra/superpowers](https://github.com/obra/superpowers)

### Inferences
- In context-engineering terms, Superpowers keeps the parent context small. The design and plan live in files, each task runs in a fresh subagent that receives only its task text, and the parent receives only review verdicts. Its human review points are design approval (after brainstorming), plan approval, and the merge/PR decision.
- Its distinctive features versus OpenSpec and RePPIT: it enforces engineering discipline (TDD with deletion of untested code, verification before claiming done, systematic debugging) and tiny bite-sized tasks, rather than a spec format.

### Gaps
- I did not find an official version number or changelog date. The star count is unusually high and should be re-checked before citing it on a slide.
- I did not find the exact file paths where the brainstorming design doc and plan are saved (reportedly `docs/plans/…`, unverified).

## Common ground, trade-offs, criticisms, and evidence

### Takeaway
All three share one idea: they write intent down as small, reviewable markdown (research, proposal or spec, plan, tasks) before code. Each step then starts from that distilled file, not a long chat, and humans review early, cheap artifacts. The critics' strongest points are ceremony on small tasks, verbose markdown nobody wants to review, agents ignoring the spec anyway, specs drifting out of date, and a feel of "waterfall". Evidence of benefit is mostly practitioner anecdote, not controlled study.

### Cited Findings
- Böckeler defines three levels of SDD:
  - spec-first: a spec is written for the current task.
  - spec-anchored: the spec is kept for "evolution and maintenance of the respective feature".
  - spec-as-source: humans edit only the spec, as in Tessl, whose generated code carries "GENERATED FROM SPEC - DO NOT EDIT".
  - Source: [Böckeler, 15 Oct 2025](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)
- Böckeler's criticisms:
  - Kiro turned a small bug into 4 user stories with 16 acceptance criteria, "like using a sledgehammer to crack a nut".
  - Spec Kit felt like overkill for a medium feature, and its files were verbose and tedious to review ("rather review code").
  - "False sense of control": agents ignored instructions (e.g. duplicated classes that the research step had documented) or over-applied rules.
  - She draws an analogy to model-driven development: "inflexibility" plus LLM "non-determinism".
  - "Semantic diffusion": "spec" is drifting into a synonym for "detailed prompt".
  - She ends with *Verschlimmbesserung* (making something worse in the attempt to improve it).
  - Source: [Böckeler](https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html)
- Marmelab, "Spec-Driven Development: The Waterfall Strikes Back" (12 Nov 2025):
  - Spec Kit produced 8 files and 1,300 lines of text to display the current date in an app.
  - Built-in plan modes often give the same benefit.
  - Agents still miss existing functions, so expert review is still needed.
  - Source: [Marmelab](https://marmelab.com/blog/2025/11/12/spec-driven-development-waterfall-strikes-back.html)
- Counterpoints:
  - SDD is waterfall only if the spec is frozen; a mutable, iterated spec is not. — [Scrum.org](https://www.scrum.org/resources/blog/spec-driven-development-isnt-waterfall-unless-youre-using-it-way); [Augment Code](https://www.augmentcode.com/guides/spec-driven-development-vs-waterfall)
  - O'Reilly Radar notes that agents gradually stop updating natural-language specs (drift), and that specs eat context. — [O'Reilly Radar](https://www.oreilly.com/radar/?p=19398) (via search summary)
- Tool vendors acknowledge the size problem:
  - OpenSpec: "fluid not rigid — no phase gates". — [concepts.md](https://raw.githubusercontent.com/Fission-AI/OpenSpec/main/docs/concepts.md)
  - Kiro added "Quick Spec" without approval gates. — [Kiro docs](https://kiro.dev/docs/specs/)
  - Superpowers' brainstorming agrees small changes in chat and writes design docs only for projects. — [superpowers](https://github.com/obra/superpowers)
- Evidence:
  - HumanLayer anecdotes: BAML fix in about an hour; 35k lines of code in 7 hours; about 2–3x team throughput after 8 weeks. — [ace-fca.md](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md); [AI Engineer](https://ai.engineer/talks/context-engineering-for-complex-codebases)
  - The RePPIT blog title claims "2-3X faster". — [MLOps Community title](https://mlops.community/blog/reppit-a-framework-to-ship-production-code-2-3x-faster)
  - Documented failures: parquet-java (research missed deep dependency chains); a race condition took 2 weeks. — [ace-fca.md](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents/blob/main/ace-fca.md)

### Inferences
- Comparison table for a slide:
  - RePPIT/RPI:
    - Unit: one task.
    - Artifacts: research → proposal → plan, then code and tests.
    - Its strength is that the human picks between options and reviews early.
    - The docs are throwaway (spec-first).
  - OpenSpec:
    - Unit: a change.
    - Artifacts: proposal, delta specs, design and tasks.
    - Its strength is a living spec that stays current through archive (spec-anchored), and it is light and brownfield-friendly.
  - Spec Kit:
    - Unit: a feature branch.
    - Artifacts: constitution, spec, plan and tasks (about 8 files).
    - It is thorough but heavy.
  - Kiro:
    - Artifacts: requirements, design and tasks inside the IDE.
  - Superpowers:
    - Artifacts: design doc → bite-size plan → a subagent per task.
    - It enforces process discipline (TDD, verification, review) more than a spec format.
- Rule of thumb for beginners, synthesized from the critics and the vendors' own "quick" modes:
  - Use plain prompting or plan mode for small, local changes (a bug in one file, a copy tweak).
  - Use a framework when the change spans many files, touches an unfamiliar codebase, takes more than one session, or needs a teammate's sign-off.
  - Keep the artifacts short enough that you'll actually read them.
- Context-engineering summary for narration:
  - Each phase ends by writing a file and clearing context, which is intentional compaction.
  - Heavy reading runs in subagents, so the main agent sees only summaries.
  - Humans review the smallest, highest-leverage artifact.
  - The aim is to stay out of the "dumb zone" (roughly under 40% context, a heuristic rather than a measurement).

### Gaps
- No controlled studies comparing these frameworks with plain prompting were found. Every productivity number is self-reported by practitioners or vendors.
- I found no data on how often OpenSpec or Spec Kit specs drift in real repos.
