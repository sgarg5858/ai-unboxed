# Working effectively with coding agents from the command line (Claude Code, Codex CLI), as of December 2026

Version context (flag uncertainty: CLIs change weekly). The Claude Code docs fetched on 2026-12-06 mention features gated at v2.1.286, v2.1.295 and v2.1.302, so the current Claude Code is roughly **v2.1.30x** (inferred, not stated). The Codex CLI docs show a sample session with **Codex CLI v0.143.0** (model "gpt-6.1-sol"), with no page date. Official doc URLs moved: `developers.openai.com/codex/*` now 308-redirects to `learn.chatgpt.com/docs/...`.

What the course already covers (per the brief): the agent loop, core tools, plan mode, sub-agents and skills (as text), `/compact`, `/clear`, `/rewind`, prompt caching. **New material** below is marked **[NEW]**.

## 1. Why the terminal: the agent runs any CLI tool and pipes text

### Takeaway
A terminal agent's shell tool gives it every CLI you have installed (git, gh, npm, test runners, jq, curl). Its prompt input and output are just text, so it composes with Unix pipes in both directions. Anthropic's own best-practices page says a system's CLI is "usually the easiest way in". **[NEW]** for the course: pipes and `gh`.

### Cited Findings
- Anthropic best practices: "Some of what Claude can't see lives in another system entirely, like your issue tracker or your error dashboard. If that system has a CLI, that's usually the easiest way in. With `gh` installed and signed in, for example, Claude will open pull requests and read review comments without any explanation from you. For a CLI it hasn't seen before, pointing it at `--help` is enough." — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- Hand it the thing, don't describe it: "Command output: pipe it in from your shell with `cat error.log | claude -p "what's going on here"`." Also: `@` plus a path includes a file, and you can paste a screenshot. — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- Pipe in and redirect out: `cat build-error.txt | claude -p 'concisely explain the root cause of this build error' > output.txt`. Piped stdin is capped at 10MB. For larger inputs, write a file and reference its path. — [Run Claude Code programmatically](https://code.claude.com/docs/en/headless)
- Agent as a project linter inside `package.json`: `"lint:claude": "git diff main | claude -p \"you are a typo linter. for each typo in this diff, report filename:line on one line and the issue on the next. return nothing else.\""`. Piping the diff "means Claude doesn't need Bash permission to read it". — [headless docs](https://code.claude.com/docs/en/headless)
- `gh` composes with the agent: `gh pr diff "$1" | claude -p --append-system-prompt "You are a security engineer. Review for vulnerabilities." --output-format json` (saved as `review.sh` and run as `bash review.sh 123`). — [headless docs](https://code.claude.com/docs/en/headless)
- Codex equivalent: `npm test 2>&1 | codex exec "summarize the failing tests and propose the smallest likely fix" | tee test-summary.md`. `cat prompt.txt | codex exec -` reads the whole prompt from stdin. — [Codex non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)
- Simon Willison defines coding agents as systems where "an LLM writes code which is then compiled, executed, tested or otherwise exercised by tools in a loop". His tag pages list Claude Code, OpenAI Codex (CLI) and Gemini CLI as popular examples. — [Simon Willison, coding-agents tag](https://www.simonwillison.net/tags/coding-agents/)

### Inferences
- The slide message: "the terminal is the agent's toolbox". Anything you can type, it can type, and anything that prints text, it can read. Pipes let you feed it exactly the evidence it needs: a log, a diff, test output.
- A good concrete trio for beginners is `cat error.log | claude -p "explain"`, `! npm test` inside a session (below), and "open a PR with gh".

### Gaps
- No measured data on how much faster or more accurate agents are with pipes than with copy-paste. This is a practitioner claim only.

## 2. Non-interactive / headless use: `claude -p`, output formats, `codex exec`, scripts and CI

### Takeaway
`claude -p "..."` and `codex exec "..."` run once, print the result to stdout and exit with a status code, so they fit in scripts, git hooks, loops and CI. Both have JSON output and JSON-Schema-constrained output. Defaults are locked down: Claude `-p` starts in Manual mode, and anything needing approval is denied. Codex exec defaults to a read-only sandbox. **[NEW]**

### Cited Findings
**Claude Code `-p` (print mode)** — [Run Claude Code programmatically](https://code.claude.com/docs/en/headless)
- `claude -p "What does the auth module do?"`. Exit code 0 on success, non-zero on failure, "so your scripts can branch on the exit status".
- `--output-format`: `text` (default), `json` (result, session ID, metadata, including `total_cost_usd`, a client-side estimate), `stream-json` (newline-delimited events; use with `--verbose`, and add `--include-partial-messages` for token streaming).
- `claude -p "Summarize this project" --output-format json | jq -r '.result'`.
- Structured output: `--output-format json --json-schema '{...}'` puts the result in `structured_output`. Check that the field exists before using it, because a declined run has none.
- Multi-step scripts: `--continue` continues the most recent conversation. Capture an ID with `session_id=$(claude -p "Start a review" --output-format json | jq -r '.session_id')`, then `claude -p "Continue that review" --resume "$session_id"`.
- Permissions in scripts: `--allowedTools "Bash,Read,Edit"`. A scoped example is `--allowedTools "Bash(git diff *),Bash(git log *),Bash(git status *),Bash(git commit *)"`. The space before `*` matters: without it, `Bash(git diff*)` also matches `git diff-index`.
- "With Claude Code v2.1.302 or later, `claude -p` runs start in Manual mode when nothing sets a permission mode". In Manual `-p`, a call needing approval is denied unless something approves it.
- `--permission-mode` options for scripts: `auto` (a classifier reviews actions), `dontAsk` ("denies every call that would otherwise prompt, which is useful for locked-down CI runs"), `acceptEdits`. `--permission-prompts none` (v2.1.259+) suits unattended scheduled jobs.
- `--bare` skips auto-discovery of hooks, skills, custom commands, subagents, MCP servers, auto memory and CLAUDE.md. It "is the recommended mode for scripted and SDK calls that don't need hooks, and will become the default for `-p` in a future release". Bare mode needs `ANTHROPIC_API_KEY` (it doesn't use your subscription login).
- Security warning: "If you omit `--bare`, `claude -p` runs the hooks in a project's `.claude/settings.json` and connects the MCP servers in its `.mcp.json`, even in a folder you've never trusted."
- Slash commands in `-p`: user skills and custom commands work (start the prompt with `/skill-name`). Terminal-only commands such as `/login` don't.

**Canonical script loop** (Anthropic best practices) — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
```bash
for file in $(cat files.txt); do
  claude --bare -p "Migrate $file to the new logger API and commit. Reply OK or FAIL." \
    --allowedTools "Read,Edit,Bash(git add *),Bash(git commit *)" \
    --permission-mode dontAsk \
    --max-turns 20
done
```
- A pre-flight checklist before leaving a run unattended: (1) does it know what done looks like, (2) can it check its own work, (3) what is it allowed to touch, (4) what stops it (`--max-turns`, `--max-budget-usd`), (5) where does the result go and who signs off. — [best practices](https://code.claude.com/docs/en/best-practices)

**Codex `codex exec`** — [Codex non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode)
- Streams progress to stderr and prints only the final message to stdout.
- `--json` emits JSON Lines events (`codex exec --json "summarize the repo structure" | jq`). `-o/--output-last-message <file>` writes the final message to a file. `--output-schema ./schema.json` enforces a JSON shape.
- `codex exec resume --last "fix the race conditions you found"` resumes a run. `--ephemeral` saves no session files. `--skip-git-repo-check` lets it run outside a git repo.
- "Exec mode defaults to a read-only sandbox." Use `--sandbox workspace-write` to allow edits. Reserve `danger-full-access` for controlled environments.
- **`--full-auto` is "no longer supported"**. Use `--sandbox workspace-write`, or `--approve-for-me` for automatic review of approvals. Many 2025 tutorials still show `--full-auto`, so flag this change on the slide.
- CI: the docs recommend the GitHub Action `openai/codex-action`. The sample runs Codex with only `contents: read` and saves a patch artifact. A separate job with write permission opens the PR without receiving the API key. Use `CODEX_API_KEY=<key> codex exec --json "..."` for a single run, and "avoid setting the key at the job level in workflows that run repository-controlled code".
- Claude Code has GitHub Actions and GitLab CI/CD integrations, linked from the headless page. — [headless docs](https://code.claude.com/docs/en/headless)

### Inferences
- One beginner-level message for the slide: "`-p` / `exec` turns the agent into a Unix command: text in, text (or JSON) out, an exit code for success." The safety default ("denies what it would have asked") is worth stating, because beginners expect scripts to just work.
- Both vendors converge on the same shape: a print/exec mode, JSON or JSON-Schema output, resume by session ID, locked-down default permissions, and keeping API keys out of steps that run repo code.

### Gaps
- `--max-budget-usd` is named in the docs, but I didn't fetch its exact semantics.
- I didn't verify whether `--approve-for-me` is a stable Codex flag name or a recent one. Only one doc page mentions it.

## 3. Interactive power features: which matter for beginners

### Takeaway
For beginners, the high-value interactive features are few: `Shift+Tab` to cycle permission modes, `Esc` to interrupt, `Esc Esc` / `/rewind`, `@file`, `!` shell mode, `/clear` between tasks, `/resume` / `--continue`, and `claude -w` worktrees for parallel work. Vim mode, the status line and keybinding customisation are nice-to-haves. Significant change: **new Claude Code terminal sessions now start in auto mode by default**. **[NEW]** apart from plan mode, `/compact`, `/clear` and `/rewind`.

### Cited Findings
**Permission modes (Claude Code)** — [Permission modes](https://code.claude.com/docs/en/permission-modes)
| Mode | What runs without asking | Best for |
|---|---|---|
| `default` (shown as "Manual"; CLI alias `manual`) | File reads in working dirs and actions needing no approval | Sensitive work, unfamiliar code |
| `acceptEdits` | Reads, file edits, common fs commands (`mkdir`, `touch`, `mv`, `cp`) | Iterating on code you're reviewing |
| `plan` | Reads (plus classifier-approved commands when auto is available); no source edits until you approve the plan | Exploring before changing |
| `auto` | Everything, with background safety checks | Long tasks, reducing prompt fatigue |
| `dontAsk` | Reads plus pre-approved tools; everything else is denied | Locked-down CI and scripts |
| `bypassPermissions` | Everything | "Isolated containers and VMs only" |
- Switch modes with `Shift+Tab` mid-session ("From `auto`, the first press switches to `default`, and the cycle then runs `default` → `acceptEdits` → `plan`"), at startup with `claude --permission-mode plan`, or set a default in `permissions.defaultMode` in settings. — [Permission modes](https://code.claude.com/docs/en/permission-modes)
- "To let commands run without you approving each one, new terminal and VS Code sessions start in auto mode." — [best practices](https://code.claude.com/docs/en/best-practices)

**Keyboard and input** — [Interactive mode](https://code.claude.com/docs/en/interactive-mode)
- `Esc`: "Stop the current response or tool call mid-turn so you can redirect. Claude keeps the work done so far."
- `Esc` + `Esc` on an empty prompt opens the rewind menu "to restore or summarize code and conversation from a previous point".
- `!` at start is shell mode: `! npm test`, `! git status`. It "Adds the command and its output to the conversation context" and "Doesn't require Claude to interpret or approve the command". Claude then responds to the output automatically, at the cost of a normal prompt. Note that `!` commands run outside the sandbox (unless strict sandbox mode is on), "because the sandbox applies to the commands Claude runs".
- `@` triggers file path autocomplete, and `/` at start runs a command or skill.
- `Ctrl+B` sends a running Bash command or agent to the background (tmux users press it twice). A command that hits its timeout moves to the background automatically. `/tasks` lists running shells and subagents.
- `Ctrl+O` opens the transcript viewer (detailed tool calls), `Ctrl+R` searches history, `Ctrl+G` edits the prompt in `$EDITOR`, `Ctrl+T` shows the task checklist.
- Multiline input: `\` + `Enter` works everywhere, and `Ctrl+J` works in any terminal. `Shift+Enter` works natively in iTerm2, WezTerm, Ghostty, Kitty, Warp and Windows Terminal 1.25+.
- You can queue messages: press `Enter` while Claude works and the message is queued, not an interruption.
- `/diff` reviews changes, and `/btw` asks a side question.

**Session habits** — [best practices](https://code.claude.com/docs/en/best-practices)
- "Watch the first minute, press `Esc` the moment Claude drifts, and after two failed corrections run `/clear` and write a better prompt instead of a third."
- `/clear oauth-migration` names the session you're leaving so you can come back to it.
- Old advice now retired: "Most current models have a 1M-token window and compaction happens on its own, so running out is rare. `/clear` between tasks is still worth doing."
- Other useful commands named on the page: `/init` (generates CLAUDE.md), `/goal <condition>` (a separate model checks the condition after each turn), `/code-review` (fresh-subagent review of the diff), `/verify` (builds and runs the app and looks at the result), `/usage`, `/fewer-permission-prompts`, `/sandbox`, `/batch` (splits a big mechanical change into 5–30 worktree units).

**Parallel sessions with git worktrees** — [best practices](https://code.claude.com/docs/en/best-practices)
- "`claude -w feature-auth` starts a session in a new worktree." A worktree is a fresh checkout, so gitignored files like `.env` aren't there and dependencies aren't installed. List the needed small files in `.worktreeinclude`. Clean up `claude -p --worktree` runs yourself with `git worktree remove <path>`.
- `claude agents` (research preview) shows one screen for everything running in the background.

**Codex CLI interactive** — [Codex CLI](https://learn.chatgpt.com/docs/codex/cli)
- Install with `curl -fsSL https://chatgpt.com/codex/install.sh | sh` (npm and Homebrew also listed), then run `codex` and "Sign in with ChatGPT".
- Slash commands: `/init` ("create an AGENTS.md file with instructions for Codex"), `/status`, `/permissions` ("choose what Codex is allowed to do"), `/model` (model and reasoning effort), `/review` (presets: base branch, uncommitted changes, a commit, custom). `codex resume` reopens a recent chat.
- Other flags: `--image`, `--search` (live web search), `codex mcp`, `codex cloud`.

### Inferences
- A suggested beginner "top 6" for one slide: **Shift+Tab** (mode), **Esc** (stop and redirect), **Esc Esc / /rewind** (undo), **@file** (hand over a file), **! cmd** (run it yourself and share the output), **/clear** (new task, fresh context). Second tier: `claude -c` / `/resume`, `claude -w`, `Ctrl+B`.
- Because auto mode is now the default, the beginner framing shifts from "approve every prompt" to "know what auto blocks, and when to drop back to Manual or plan".

### Gaps
- The Codex page doesn't name its permission presets (e.g. "Read-only / Auto / Full access") and doesn't cover `@` mentions, `!` commands or `/compact`. I couldn't confirm the current Codex equivalents from official docs.
- I didn't fetch the status line docs. Customising it is a power-user feature and low priority for beginners.

## 4. Giving the agent good CLI tools: `gh`, a "Commands" section, CLI vs MCP

### Takeaway
The highest-leverage setup is (a) install and sign in to the CLIs the agent will need (`gh auth login`), and (b) put the exact build/test/lint commands in CLAUDE.md or AGENTS.md. Practitioners generally prefer a documented CLI or a Makefile target over an MCP server when the agent has a shell: CLIs are pay-per-use in context, composable, and often known from training. A careful benchmark (Zechner) found the protocol matters less than tool design. Use MCP when no CLI exists or the tool needs state. **[NEW]**

### Cited Findings
- "If your repo already has one of these [test file, build exit code, linter...], the single most useful line in your `CLAUDE.md` is the command that runs it." — [best practices](https://code.claude.com/docs/en/best-practices)
- Example short CLAUDE.md with a `# Commands` section (`pnpm install`, `pnpm vitest run path/to/file.test.ts`, `pnpm tsc --noEmit`), then Conventions and Gotchas. Keep it short: "every line in it takes a little of Claude's attention on every task". The memory guide recommends staying under 200 lines. `/init` drafts it and `/doctor` suggests cuts. — [best practices](https://code.claude.com/docs/en/best-practices)
- "Describe your architecture and file layout in CLAUDE.md" is listed as retired advice: "Claude reads the repo itself. Only write down what isn't in there." — [best practices](https://code.claude.com/docs/en/best-practices)
- Claude Code now reads AGENTS.md when no CLAUDE.md is present (Simon Willison quoting Thariq Shihipar, 18 Sep 2026). — [Simon Willison, coding-agents tag](https://simonwillison.net/tags/coding-agents/)
- MCP context cost: "Connected servers add their tool names and instructions to the context even when you're not using them", so turn off servers you don't need. Add one with `claude mcp add --transport http notion https://mcp.notion.com/mcp` when the system has no CLI. — [best practices](https://code.claude.com/docs/en/best-practices)
- `gh` in non-interactive settings: `GH_TOKEN` (which takes precedence over `GITHUB_TOKEN`) "avoids being prompted to authenticate and takes precedence over previously stored credentials". `GH_PROMPT_DISABLED` "disable[s] interactive prompting in the terminal". — [gh environment help](https://cli.github.com/manual/gh_help_environment)
- Armin Ronacher (June 2025): put critical tools behind Makefile targets. Send all logs to one place with an easy "last N lines" command. Keep logs concise because verbose output burns tokens. Tools must clearly report misuse or errors. He'd rather "write a script or add a Makefile command and tell the agent to use that" than add an MCP tool (Playwright was his one MCP). — [Armin Ronacher, Agentic Coding Recommendations](https://lucumr.pocoo.org/2025/6/12/agentic-coding/). He adds nuance in [Aug 2025](https://lucumr.pocoo.org/2025/8/18/code-mcps/): CLIs can be platform-dependent, version-dependent or undocumented, which causes first-use failures (from a search summary; I didn't fetch the full text).
- Mario Zechner's benchmark (Aug 2025): 3 tasks × 4 tools × 10 reps = 120 runs in Claude Code. Both MCP and CLI versions of his terminalcp tool hit 100% success, and costs were about $19.45 vs $19.95. "MCP vs CLI truly is a wash." Tool output design mattered more ("terminalcp's cleaner output gives it a 39% cost advantage over tmux" on one task). "If your users already have a shell tool available, just make a good CLI." This is a single-author, small evaluation. — [Mario Zechner, MCP vs CLI](https://mariozechner.at/posts/2025-08-15-mcp-vs-cli/)
- Vendor and blog token claims (lower quality, not verified): a standard GitHub MCP server exposes about 90 tools with full schemas. A "Scalekit benchmark" claims MCP costs 4–32× more tokens than CLI for identical operations. Checkly argues the real axis is "eager vs lazy" loading, not MCP vs CLI. — [Checkly](https://www.checklyhq.com/blog/mcp-vs-cli-token-efficiency/), [CircleCI](https://circleci.com/blog/mcp-vs-cli), [Apideck](https://www.apideck.com/blog/mcp-server-eating-context-window-cli-alternative.md) (search snippets only)

### Inferences
- Slide framing: "The agent already knows `git`, `gh`, `npm`, `jq` and `curl` from training. For your own scripts, one line in CLAUDE.md/AGENTS.md is all it needs. For an unfamiliar CLI, `--help` is cheap and loads only when it's used. An MCP server's tool list sits in context all the time." Pair it with the caveat that this is about loading cost, not a law: well-designed MCP tools perform equally well (Zechner).
- Practical beginner checklist: `gh auth login` once, a `# Commands` section with test/build/lint, and a single `make logs`-style command for recent logs.

### Gaps
- I didn't fetch the `gh auth login` manual page (I relied on general knowledge that `gh auth login` is the interactive sign-in). Verify the wording before quoting it.
- The 4–32× figure comes from secondary blogs citing a vendor benchmark. Treat it as a vendor claim or omit it.

## 5. Safety on the CLI: permissions, allow/deny rules, sandboxing, destructive commands, secrets

### Takeaway
Layered defences: permission modes decide when to ask, `allow`/`ask`/`deny` rules match specific tool calls (deny holds in every mode, even bypass), the OS-level sandbox (`/sandbox`) confines shell commands' filesystem and network access, and the auto-mode classifier blocks risky actions such as `curl | bash`, force pushes and prod deploys. Rules match tool calls, not intent, so a script can still read a file a `Read` rule denies. Keep secrets out of the agent's reach and out of CI steps that run repo code. **Partly [NEW]**: the course covers the agent loop but not these controls.

### Cited Findings
- Example `.claude/settings.json`: `"allow": ["Bash(pnpm tsc --noEmit)"]`, `"ask": ["Bash(git push *)"]`, `"deny": ["Read(./.env)", "Read(./.env.local)", "Read(./secrets/**)"]`. "`deny` rules hold in every permission mode, including auto and `bypassPermissions`." — [best practices](https://code.claude.com/docs/en/best-practices)
- The limits of rules: the `Read` rule also applies to some Bash commands such as `cat .env`. It "doesn't apply to a script that opens the file". "A `WebFetch` deny rule for a domain does nothing about `curl` to that same domain, unless the sandbox is on." — [best practices](https://code.claude.com/docs/en/best-practices)
- Sandbox: `/sandbox` "confines Claude's shell commands on macOS, Linux, and WSL2" and picks up `Read` deny and `WebFetch(domain:)` rules. Strict mode turns off the "retry outside the sandbox" request. — [best practices](https://code.claude.com/docs/en/best-practices)
- Guideline vs enforcement: "If something has to happen every time, make it a hook, a deny rule, or a managed setting. `CLAUDE.md` is for guidelines, and Claude is allowed to decide a guideline doesn't apply." — [best practices](https://code.claude.com/docs/en/best-practices)
- Auto mode: "Auto mode reduces permission prompts but does not guarantee safety." A separate classifier model reviews actions. It blocks by default "downloading and executing code (like `curl | bash`), force pushes, production deploys and migrations, and sending sensitive data to external endpoints". After 3 consecutive or 20 total blocks it pauses and resumes prompting. Broad allow rules like `Bash(*)` are dropped on entering auto. Admins can disable it with `permissions.disableAutoMode`. It needs a supported model (not Sonnet 4.5 or Opus 4.5). — [Permission modes](https://code.claude.com/docs/en/permission-modes)
- `bypassPermissions`: "Only use this mode in isolated environments like containers, VMs, or dev containers without internet access." — [Permission modes](https://code.claude.com/docs/en/permission-modes)
- Untrusted repos and `-p`: without `--bare`, `claude -p` runs project hooks and MCP servers "even in a folder you've never trusted" with no trust dialog. — [headless docs](https://code.claude.com/docs/en/headless)
- Codex: exec defaults to a read-only sandbox. `danger-full-access` is for controlled environments only. CI keeps the API key out of the job that runs repo-controlled code and splits read and write jobs. — [Codex non-interactive](https://learn.chatgpt.com/docs/non-interactive-mode)
- Simon Willison's "External sandboxes for coding agents" (17 Nov 2026): the agent runs on the host, but code it executes goes through a localhost API to a separate sandbox (v86/WebAssembly Alpine, Apple Containers, or Microsoft Quicksand/QEMU). It adds an optional HTTP allow-list proxy and a credential-replacement mechanism "without giving the agent the secret itself". The motivation is that "a mistake or prompt injection attack might cause them to take damaging actions on a machine." — [Simon Willison, 17 Nov 2026](https://simonwillison.net/2026/Nov/17/)
- Willison also released `llm-keys-ui` (Sep 2026), a local web UI for storing API keys "so agents never need the keys pasted into chats", and argued for default hard budget caps (Oct 2026). — [Simon Willison, coding-agents tag](https://simonwillison.net/tags/coding-agents/)
- Geoffrey Huntley's tip (via Willison, Oct 2026): use pre-commit hooks to enforce project conventions on agents by failing commits that bypass the required library. — [Simon Willison, coding-agents tag](https://simonwillison.net/tags/coding-agents/)

### Inferences
- A beginner rule-set for one slide: (1) read what a command will do before approving it, and never approve unknown `rm -rf`, `git push --force`, `curl … | sh` or DB migrations; (2) put `.env` and `secrets/` in `deny`; (3) turn on `/sandbox` for anything touching the network; (4) bypass/YOLO only in a throwaway container; (5) in CI, use the narrowest permissions and keep keys out of steps that run repo code.
- The key conceptual point: **prompt instructions are suggestions, settings are enforcement**. This links naturally to the course's existing agent-loop material.

### Gaps
- Willison's tag page summary mentioned "a handful of reports where GPT-5.6 unexpectedly deleted files", but the fetched list didn't include that post. I couldn't verify it, so don't cite it.
- I didn't fetch the Codex sandboxing page to describe its macOS/Linux mechanism.

## 6. Measured productivity and practice reports

### Takeaway
Rigorous evidence is still thin and messy. METR's early-2025 RCT found experienced open-source developers were 19% *slower* with AI (they had expected a speedup). Its late-2025 follow-up points to speedups but is, in METR's words, "only very weak evidence", because developers refused to work without AI and biased the sample. Most other numbers are self-reports or vendor claims.

### Cited Findings
- METR early-2025 RCT: AI use made tasks take 19% longer (95% CI +2% to +39%). — [METR uplift update, 24 Feb 2026](https://metr.org/blog/2026-02-24-uplift-update/); original [METR July 2025](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)
- METR late-2025 study: 57 developers, 143 repos, 800+ tasks, median 10 years' experience. Returning developers (10): −18% time (a speedup; CI −38% to +9%). New developers (47): −4% (CI −15% to +9%). 30–50% of surveyed developers withheld tasks they didn't want to do without AI. METR: "we believe it is likely that developers are more sped up from AI tools now", but "our data is only very weak evidence for the size of this increase" and the estimate "is a lower-bound". METR is redesigning the study. — [METR uplift update](https://metr.org/blog/2026-02-24-uplift-update/)
- METR survey (May 2026; 349 respondents, Feb–Apr 2026): self-reported value uplift of about 1.6–2.1×. Self-reports "plausibly overestimate". — [METR AI usage survey](https://metr.org/blog/2026-05-11-ai-usage-survey/) (from a search snippet; not fetched)
- Practice reports (qualitative or vendor-adjacent): GitHub Octoverse 2026 reports sharp rises in merged PRs, commits and new repos, which Willison ties to agentic engineering. A game company describes shipping agent-written changes to production hourly. Willison's note "Harder" says working with coding agents makes software engineering harder, not easier. — [Simon Willison, coding-agents tag](https://simonwillison.net/tags/coding-agents/)
- Anthropic's own guidance on the decisive practice: "Give Claude something it can run that comes back pass or fail. Once it has that, it can keep going on its own and you don't have to watch." It also says to ask for evidence (the command and its output), since "'All tests pass' on its own tells you very little". (Vendor guidance, not a measurement.) — [best practices](https://code.claude.com/docs/en/best-practices)

### Inferences
- For a beginner course, present productivity honestly: there are big claims and rising activity metrics, but the best controlled study found a slowdown in 2025 and can't yet measure the 2026 effect reliably. The practices that consistently matter are giving the agent a check to run, a short command list, and a fresh context per task.

### Gaps
- No independent, controlled measurement specific to *CLI vs IDE* agent use was found.
- I didn't fetch Octoverse 2026 for exact figures. I found no Anthropic- or OpenAI-published productivity statistic for Claude Code or Codex CLI on this pass, and any I add should be labelled as a vendor claim.
