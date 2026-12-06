# Advanced prompting techniques for modern LLMs and coding agents: which technique when

Scope note: vendor pages were fetched on 2026-12-06. Anthropic's prompting reference now covers Claude Fable 5.x, Mythos 5.x, Opus 5.5/5/4.8/4.7/4.6, Sonnet 5.5/5/4.6 and Haiku 5.5/4.5. OpenAI's guidance has moved through GPT-5, GPT-5-Codex and GPT-5.3-Codex. Google's page covers Gemini 3 and 4. Model-specific advice is flagged as such.

Course overlap (from the brief): the course already has a full few-shot slide (zero-shot vs few-shot, label bias, 3 to 5 examples), plus slides on system prompts and on reasoning models and thinking budgets. Items below are tagged **[covered]**, **[extend]** (a new angle on a covered topic) or **[new]**.

## Q1. Which techniques matter now, per current vendor guides?

### Takeaway
All three vendors now agree on a small core: **be clear and specific, explain why, separate the parts of a prompt with tags or headings, put long documents first and the question last, show examples when format matters, and say what "done" looks like.** Reasoning is now mostly a dial (effort or thinking settings) rather than prompt wording. Prefill has been replaced by structured outputs on Claude. Meta-prompting (asking the model to improve your prompt) is officially recommended.

### Cited Findings

**1. Clear, explicit instructions [new, core]**
- Anthropic: "Think of Claude as a brilliant but new employee who lacks context on your norms and workflows." Its "Key test": "Show your prompt to a colleague with minimal context on the task and ask them to follow it. If they'd be confused, Claude will be too." — [Anthropic prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- If you want more than the minimum, ask for it. Example: "Create an analytics dashboard" is weaker than "Create an analytics dashboard. Include as many relevant features and interactions as possible. Go beyond the basics to create a fully-featured implementation." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Use numbered steps when the order or completeness of steps matters. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- OpenAI, for reasoning models: "The models excel at understanding and responding to brief, clear instructions." Also: "Be specific about the end goal." — [OpenAI reasoning best practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices)
- Gemini 3 responds best to prompts that are "direct, well-structured, and clearly define the task." Avoid unnecessary or overly persuasive language. — [Google prompting strategies](https://aistudio.google.com/docs/prompting-strategies)
- **Contradictions are costly with reasoning models:** contradictory or vague instructions can hurt GPT-5 more than other models, because it spends reasoning tokens trying to reconcile them. OpenAI recommends reviewing prompts for conflicts. — [OpenAI GPT-5 prompting guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide)

**2. Explain the "why" (context or motivation) [new]**
- Weak: `NEVER use ellipses`. Strong: `Your response will be read aloud by a text-to-speech engine, so never use ellipses since the text-to-speech engine will not know how to pronounce them.` "Claude can generalize from the explanation." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)

**3. Role or system prompt [covered]**
- "Setting a role in the system prompt focuses Claude's behavior and tone for your use case. Even a single sentence makes a difference." Example: "You are a helpful coding assistant specializing in Python." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Google: put essential constraints, persona and output format in the system instruction or at the very start of the user prompt. — [Google](https://aistudio.google.com/docs/prompting-strategies)

**4. Structure with XML tags or markdown sections [new]**
- "XML tags help Claude parse complex prompts unambiguously, especially when your prompt mixes instructions, context, examples, and variable inputs." Wrap each in its own tag, such as `<instructions>`, `<context>` or `<input>`. Use consistent tag names, and nest tags where there is a natural hierarchy. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- OpenAI, for reasoning models: "Use delimiters", meaning markdown, XML tags or section titles. — [OpenAI reasoning best practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices)
- Google: XML-style tags or Markdown headings both work. "Choose one format and use it consistently within a single prompt." — [Google](https://aistudio.google.com/docs/prompting-strategies)
- Codex's four-part prompt is structure for coding tasks: Goal / Context / Constraints / Done when (see Q3). — [OpenAI Codex best practices](https://learn.chatgpt.com/guides/best-practices)

**5. Few-shot / multishot examples [covered; extend with the "examples inside thinking" and "reasoning models: try zero-shot first" angles]**
- Anthropic: "Examples are one of the most reliable ways to steer Claude's output format, tone, and structure." Make them relevant, diverse and structured (wrapped in `<example>` tags). "Include 3–5 examples for best results." You can ask Claude to check your examples for diversity or to generate more. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Anthropic, on thinking models: "Multishot examples work with thinking. Worked examples in your prompt shape how Claude approaches similar problems in its own thinking blocks. Present each example as a problem, the method to apply, and the expected answer." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Google: "We recommend to always include few-shot examples in your prompts." It also warns that with too many, "the model may start to overfit the response to the examples." Keep all examples in the same format. — [Google](https://aistudio.google.com/docs/prompting-strategies)
- OpenAI, for reasoning models: "Try zero-shot first … Reasoning models often don't need few-shot examples to produce good results." Add examples only for more complex output, and align them closely with your instructions. — [OpenAI reasoning best practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices)
- **The vendors disagree here.** Google says always include examples; OpenAI says try zero-shot first for reasoning models. The common ground: examples are for **format, tone and edge-case behaviour**, not for teaching reasoning.

**6. Chain of thought vs extended / adaptive thinking and effort [covered (thinking budgets); extend: budgets are now replaced by effort]**
- On Claude 4.6+, "adaptive thinking" (`thinking: {type: "adaptive"}`) lets the model decide when and how much to think. On Fable 5.x and Opus 5.5, thinking is always on and adaptive is the only mode. Depth is set by the `effort` parameter together with query complexity. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- `budget_tokens`: Claude 4.7 and later return a 400 error for it. It is deprecated on Opus/Sonnet 4.6. "Don't translate your `budget_tokens` value into an effort level." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) → **If the course's thinking-budget slide presents `budget_tokens` as the current control, it needs a note that effort levels have replaced it on current Claude models.**
- "Prefer general instructions over prescriptive steps. A prompt such as 'think thoroughly' often produces better reasoning than a hand-written step-by-step plan. Claude's reasoning frequently exceeds what a human would prescribe." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Manual CoT is now "a fallback": when thinking is off, ask the model to reason first and put the final answer in `<answer>` tags. Some models may decline prompts that ask them to write reasoning in `<thinking>` tags; on those, rely on built-in thinking. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- OpenAI: `reasoning_effort` defaults to `medium`; "scale up or down depending on the difficulty of your task." The separate `verbosity` parameter controls final-answer length, not reasoning. — [OpenAI GPT-5 guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide)
- Google: "Gemini 3 and 4 series models automatically generate internal 'thinking' text," so asking for reasoning in the response is generally unnecessary. For hard problems, "Think very hard before answering" can help, at the cost of extra tokens. — [Google](https://aistudio.google.com/docs/prompting-strategies)
- Anthropic also has an anti-overthinking prompt for over-deliberating models: "choose an approach and commit to it. Avoid revisiting decisions unless you encounter new information…", with lower effort as the fallback. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)

**7. Prompt chaining / decomposition [new]**
- Anthropic: "With adaptive thinking and subagent orchestration, Claude handles most multistep reasoning internally. Explicit prompt chaining … is still useful when you need to inspect intermediate outputs or enforce a specific pipeline structure." The most common pattern is self-correction: generate a draft, review it against criteria, refine it, with each step as a separate call. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Google: split complex tasks into one prompt per instruction, chain steps sequentially, or run parallel steps and aggregate the results. — [Google](https://aistudio.google.com/docs/prompting-strategies)
- OpenAI: split distinct, separable tasks across separate agent turns. Many workflows pair a reasoning model as "planner" with GPT models as "workhorses" that carry out the steps. — [OpenAI GPT-5 guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide); [OpenAI reasoning best practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices)

**8. Self-critique / verification [new; strongly model-dependent]**
- Anthropic: "Ask Claude to self-check. Append something like 'Before you finish, verify your answer against [test criteria].' This catches errors reliably, especially for coding and math." **The exception is Claude Opus 5:** it already verifies its own work well, and carried-over verification instructions "can cause over-verification." On Opus 5, "remove these instructions rather than rewriting them." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- OpenAI, for new front-end apps: have the model build a quality rubric and check its output against it before responding. — [OpenAI GPT-5 guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide)
- Claude Code: "A reviewer that's asked to find problems will always find *something*. If you fix every finding, you end up with extra abstraction layers and tests for cases that can't happen." Scope the review, for example "report gaps that affect correctness and skip style". "A fresh reviewer does help, because it hasn't seen your reasoning." — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)

**9. Prefilling [new; now deprecated on Claude]**
- "Starting with Claude 4.6 models … prefilled responses … on the last assistant turn are no longer supported. Requests with prefilled assistant messages to these models return a 400 error." Earlier models still accept prefill. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Replacements: structured outputs or a tool with an enum for formats and classification; a direct instruction ("Respond directly without preamble…") to skip preambles; and for continuations, put the cut-off text in the user message. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Google still documents a related trick: a response prefix such as "Output:" after a few-shot example. — [Google](https://aistudio.google.com/docs/prompting-strategies)

**10. Long-context ordering: documents first, question last [new]**
- Anthropic: for inputs of 20k+ tokens, "Put long-form data at the top … above your query, instructions, and examples." "Queries at the end can improve response quality by up to 30 percent in tests, especially with complex, multidocument inputs." Wrap each document in `<document>` with `<source>` and `<document_content>` subtags. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- Google: "Place your specific instructions or questions at the very *end* of the prompt", and bridge to them with a phrase like "Based on the information above." — [Google](https://aistudio.google.com/docs/prompting-strategies)

**11. Structured outputs / JSON schemas [new]**
- Anthropic: "The structured outputs feature is designed specifically to constrain Claude's responses to follow a given schema." Newer models can usually match complex schemas just by being told to, especially with retries. For classification, use tools with an enum field or structured outputs. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)

**12. Output-format steering [new, small]**
- "Tell Claude what to do instead of what not to do": instead of "Do not use markdown", say "Your response should be composed of smoothly flowing prose paragraphs." Also: "removing markdown from your prompt can reduce the volume of markdown in the output." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- OpenAI reasoning models avoid markdown by default. Put "Formatting re-enabled" on the first line of the developer message to turn it on. — [OpenAI reasoning best practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices). For GPT-5, markdown adherence can fade over a long conversation, so re-append the instruction "every 3-5 user messages". — [OpenAI GPT-5 guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide)

**13. Meta-prompting [new]**
- OpenAI recommends "testing your prompts in our prompt optimizer tool" and reports that "early testers have found great success using GPT-5 as a meta-prompter for itself." — [OpenAI GPT-5 guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide)
- Anthropic suggests asking Claude to evaluate your examples or generate more of them. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- In coding agents, a related move is "Interview me until you could write the spec, then write it to SPEC.md." — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)

### Inferences
- A beginner slide can boil the current consensus down to roughly 6 habits: (1) say exactly what you want and why; (2) label the parts with tags or headings; (3) long material first, question last; (4) show 3 to 5 examples when format or tone matters; (5) set reasoning with the effort/thinking dial, not with magic words; (6) state what "done" looks like and how to check it.
- Prompt chaining went from a core technique to a situational one. Use it when you need to inspect, log or branch between steps, not to make the model "think".
- Prefill is a good "this changed" example for the course: once a standard trick, it now returns an error on current Claude models.

### Gaps
- Anthropic cites "up to 30 percent" for query-last ordering but names no benchmark on the page.
- No vendor quantifies how much XML tags help compared with markdown headings. All three treat them as interchangeable delimiters.
- I did not fetch Anthropic's per-model pages (Opus 5.5, Fable 5.2) in full. The table on the main page lists their differences, such as effort calibration and over-verification on Opus 5, without detail.

## Q2. Which older techniques have become less useful or counterproductive?

### Takeaway
Four habits have flipped from helpful to neutral or harmful: **"think step by step" style phrases** (replaced by effort/thinking settings), **ALL-CAPS / CRITICAL / MUST emphasis** (now causes over-application), **"be thorough / don't be lazy / keep going"** nagging (now causes over-work and tool overuse), and **prefill** (removed on Claude 4.6+). Two more have weakened: **few-shot examples for reasoning models** and **verbose prompt scaffolding for coding models**.

### Cited Findings
- **"Think step by step" / "think hard"**
  - Claude Code: "Phrases like `think step by step` or `be thorough` are ordinary prompt text rather than keywords. The main control for how hard Claude thinks is the effort level … Wording like that can still nudge Claude within its effort setting, but it won't lift it past it." — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
  - OpenAI: "Avoid chain-of-thought prompts … Because these models reason internally, 'think step by step' is unnecessary." — [OpenAI reasoning best practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices)
  - Google: it is generally unnecessary to have Gemini 3/4 outline its reasoning in the response. — [Google](https://aistudio.google.com/docs/prompting-strategies)
  - Model-specific: "When extended thinking is disabled, Claude Opus 4.5 is particularly sensitive to the word 'think' and its variants." Anthropic suggests "consider", "evaluate" or "reason through" instead. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- **ALL CAPS / CRITICAL / MUST**
  - "Where you might have said 'CRITICAL: You MUST use this tool when...,' you can use more normal prompting such as 'Use this tool when...' instead." Opus 4.5/4.6 are "more responsive to the system prompt", so prompts written to fix under-triggering "might now overtrigger." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
  - Claude Code's "What you can stop doing" table: "Older models sometimes needed the emphasis. Current ones follow a plainly worded line, and piling on emphasis mostly makes Claude over-apply the rule. If it's a rule that can't bend, turn it into a hook or a deny rule." Also: "If Claude keeps ignoring a line that *is* in `CLAUDE.md`, adding IMPORTANT probably won't fix it." — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
  - Google advises against "overly persuasive language" for Gemini 3. — [Google](https://aistudio.google.com/docs/prompting-strategies)
- **Anti-laziness / "be thorough" / "If in doubt, use [tool]"**
  - "Instructions such as 'If in doubt, use [tool]' cause overtriggering." For Opus 4.6, replace blanket defaults with targeted ones. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
  - Migration step 6: "Tune anti-laziness prompting … Claude 4.6 models are more proactive and might overtrigger on instructions that were needed for previous models." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
  - Claude Code: "Tell Claude to keep going, loop until done, don't be lazy" is outdated, because such lines "are more likely to cause over-work than fix a stall." — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
  - Cursor case study: old prompts that pushed for thoroughness made GPT-5 overuse tools. Cursor softened them, because GPT-5 is already "naturally introspective and proactive at gathering context." — [OpenAI GPT-5 guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide)
- **Hand-written step-by-step plans for the model's reasoning**: "Prefer general instructions over prescriptive steps." — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- **Unrequested self-verification instructions** (Opus 5): these cause over-verification; remove them. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- **Prefill**: returns a 400 error on Claude 4.6+ (see Q1 §9). — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- **Thinking budgets (`budget_tokens`)**: replaced by adaptive thinking plus effort, with a 400 error on Claude 4.7+. — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- **Excessive few-shot**:
  - DeepSeek-R1: "Few-shot prompting consistently degrades its performance … we recommend users directly describe the problem and specify the output format using a zero-shot setting." — [DeepSeek-R1 paper, arXiv 2501.12948](https://arxiv.org/html/2501.12948v1)
  - OpenAI: try zero-shot first with reasoning models. — [OpenAI reasoning best practices](https://developers.openai.com/api/docs/guides/reasoning-best-practices)
  - Google warns that too many examples cause overfitting. — [Google](https://aistudio.google.com/docs/prompting-strategies)
- **Long, heavy prompts for coding models**: OpenAI's GPT-5-Codex guide's core principle is "less is more." The reference Codex CLI developer message is about 40% the length of GPT-5's, and newer guidance (GPT-5.3-Codex) says to start from the standard Codex base prompt and make targeted additions. (Source: search-result summary of the cookbook, not fetched in full.) — [OpenAI GPT-5-Codex prompting guide](https://cookbook.openai.com/examples/gpt-5-codex_prompting_guide); [Codex prompting guide](https://developers.openai.com/cookbook/examples/gpt-5/codex_prompting_guide)
- **Context-window anxiety**: Claude Code says "The context window is your main constraint, manage it aggressively" is outdated, since "Most current models have a 1M-token window and compaction happens on its own." `/clear` between tasks is still recommended. — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)

### Inferences
- A "What to stop doing" slide (old habit → what replaced it → why) would be fresh, memorable material: step-by-step → effort dial; CAPS → plain sentence plus a hook for hard rules; "be thorough" → a check to pass; prefill → structured outputs; many examples → zero-shot first on reasoning models.
- The common thread for narration: older models under-did things, so prompts shouted. Newer models are trained to be proactive and follow instructions literally, so the shouting now causes overshoot.

### Gaps
- No vendor publishes numbers for how much CAPS emphasis hurts. The evidence is qualitative guidance.
- The Codex "less is more" detail comes from a search summary. I did not open the cookbook page itself.

## Q3. Coding-agent-specific prompting

### Takeaway
For coding agents, the biggest wins are **(1) a specific prompt (file, symptom, what "fixed" means), (2) a check the agent can run (tests, build, linter, screenshot) plus a request for evidence, (3) plan or interview before coding when the task is fuzzy, and (4) a short instruction file (CLAUDE.md / AGENTS.md) holding only what the agent can't learn from the repo.** Thinking depth is an effort setting; `ultrathink` remains a one-turn boost in Claude Code. Rules with zero exceptions belong in hooks, not prose.

### Cited Findings
- **Be specific.** "If you name the file, describe the symptom, and say what 'fixed' looks like up front, you usually save yourself a round of corrections later." Example: instead of "fix the login bug", say "users report login fails after the session times out. look at token refresh in src/auth/, write a failing test that reproduces it, then fix it". Another: "follow the pattern in HotDogWidget.php … no new libraries". — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- **Hand over artifacts directly**: an `@file` reference, a pasted screenshot, or piped logs (`cat error.log | claude -p "what's going on here"`). — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- **Scope words still help.** "One phrase that does still help is `be ambitious`. Claude tends to read a request conservatively and build the smallest thing that satisfies it." "That's telling Claude about scope, which only you know, rather than how hard to think." — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- **The opposite failure is overengineering.** Anthropic gives an anti-overengineering prompt for Opus 4.5/4.6 ("Only make changes that are directly requested or clearly necessary…") and an anti-test-gaming prompt ("Tests are there to verify correctness, not to define the solution … Do not hard-code values"). — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- **Grounding**: "Never speculate about code you have not opened…" (Anthropic's `<investigate_before_answering>` sample). — [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices)
- **Give a check to run.** "Claude stops when the work looks done. If it has nothing to run that tells it whether the work actually *is* done, 'looks done' is all it has to go on. In practice that makes you the test suite." Checks can be a test file, a build's exit code, a linter, a fixture diff, or "A browser screenshot next to the mockup." Example prompt: "run the auth tests after, and keep going until they pass". Ask for evidence: "'All tests pass' on its own tells you very little." Stricter options are `/goal` (a separate model checks a condition) and a Stop hook (the harness blocks the turn from ending). — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- **Codex prompt template**: "Goal / Context / Constraints / Done when", where Done when is "What should be true before the task is complete, such as tests passing". Also: "Don't stop at asking Codex to make a change"; ask it to "create tests when needed, run the relevant checks, confirm the result." — [OpenAI Codex best practices](https://learn.chatgpt.com/guides/best-practices)
- **Plan first.**
  - Codex: "If the task is complex, ambiguous, or hard to describe well, ask Codex to plan before it starts coding." "Plan mode lets Codex gather context, ask clarifying questions, and build a stronger plan before implementation" (`/plan` or Shift+Tab). — [OpenAI Codex best practices](https://learn.chatgpt.com/guides/best-practices)
  - Claude Code's equivalent is the interview pattern: "Interview me until you could write the spec, then write it to SPEC.md." Claude then asks multiple-choice questions until the answers add up to a spec. It also suggests reviewing the diff against the spec with a subagent. — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
  - GPT-5 is trained to give "clear upfront plans and consistent progress updates via 'tool preamble' messages." — [OpenAI GPT-5 guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide)
- **Thinking keywords in Claude Code (current as of Dec 2026).** Effort "is the main control for how long Claude thinks, and it replaces most of what people used to do with prompt wording." The default is `medium` for Fable 5.2, Opus 5.5, Sonnet 5.5 and Haiku 5.5. Use `/effort high`/`xhigh` for subtle bugs. "Save `max` for a hard problem … On ordinary tasks it tends to overthink." "`ultrathink` still works: it asks for deeper reasoning on that single turn without touching your effort setting." "think hard" and "think harder" are no longer keywords. — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- **Instruction files as persistent prompts.**
  - Claude Code: "every line in it takes a little of Claude's attention on *every* task", so keep CLAUDE.md to what Claude can't work out from the code. "The single most useful line in your `CLAUDE.md` is the command that runs [your check]." Describing architecture and file layout is outdated advice ("Claude reads the repo itself"). Path-specific rules go in `.claude/rules/` with a `paths:` filter. Procedures go in skills, which load on demand. — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
  - Prompts vs enforcement: prompts, CLAUDE.md and skills are "Non-deterministic"; hooks, deny rules and managed settings are "Deterministic". "If something has to happen every time, make it a hook … `CLAUDE.md` is for guidelines, and Claude is allowed to decide a guideline doesn't apply." — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
  - Codex: "Think of `AGENTS.md` as an open-format README for agents." It covers repo layout, run/build/test/lint commands, conventions, do-not rules and how to verify work. "When Codex makes the same mistake twice, ask it for a retrospective and update `AGENTS.md`." — [OpenAI Codex best practices](https://learn.chatgpt.com/guides/best-practices)
  - **The vendors differ on repo layout:** Codex suggests including it in AGENTS.md; Claude Code says to leave it out.
- **Conventions and style**: for edits to existing projects, state the codebase conventions and directory structure; avoid "code-golf or overly clever one-liners". — [OpenAI GPT-5 guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide)
- **Session hygiene**: Codex recommends "one chat per coherent unit of work". — [OpenAI Codex best practices](https://learn.chatgpt.com/guides/best-practices). Claude Code: `/clear` between tasks. — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- **Before an unattended run**, Claude Code's checklist includes "Does it know what done looks like?" and "Can it check its own work?" — [Claude Code best practices](https://code.claude.com/docs/en/best-practices)

### Inferences
- A coding-agent slide can be a four-row recipe matching Codex's template: **Goal** (what), **Context** (which file or error; paste it), **Constraints** (patterns, no new libraries), **Done when** (a command that passes, with output shown). Then two one-liners: "plan or interview first when fuzzy" and "persistent rules go in CLAUDE.md/AGENTS.md; must-never rules go in hooks".
- This project's own CLAUDE.md (test and build commands as "done" criteria) is a ready-made real example of the "check to run" pattern for the course to show.

### Gaps
- I did not fetch the Claude Code memory or model-config pages for exact CLAUDE.md size limits or the effort-level list beyond what the best-practices page states.
- I found no published quantitative evidence that plan mode or tests-first improves agent success rates. The support is vendor guidance only.

## Q4. Research evidence: when do CoT, self-consistency and few-shot help or hurt on modern models?

### Takeaway
Research supports the vendor shift. **Prompted CoT helps mainly on math, logic and symbolic tasks; it adds little for reasoning models while costing time; and it can hurt on tasks where "overthinking" hurts humans too.** Few-shot exemplars mostly help with output format, not reasoning, and the effect on reasoning models is mixed. I found no recent primary evidence on self-consistency with reasoning models.

### Cited Findings
- **CoT helps mainly on math and symbolic reasoning.** A meta-analysis of 100+ papers plus the authors' own evaluations (20 datasets, 14 models) found large CoT gains mainly on math and logic. About 95% of CoT's MMLU gain came from questions containing "=". CoT can be applied selectively to save cost. (ICLR 2025.) — [Sprague et al., "To CoT or not to CoT?", arXiv 2409.12183](https://arxiv.org/abs/2409.12183)
  - Counterpoint: an informal Hugging Face comment argues CoT helps on non-math AGIEval subsets. It is not peer-reviewed. — [HF papers page](https://huggingface.co/papers/2409.12183)
- **CoT can reduce performance.** On tasks where verbal deliberation hurts humans (implicit statistical learning, visual recognition, classifying patterns with exceptions), inference-time reasoning cut accuracy by up to 36.3% absolute (o1-preview vs GPT-4o). On three other such tasks, CoT did not hurt models. (ICML 2025.) — [Liu et al., "Mind Your Step (by Step)", arXiv 2410.21333](https://arxiv.org/abs/2410.21333)
- **CoT's prompting value is shrinking.** Wharton's Prompting Science Report 2 (June 2025, GPQA Diamond):
  - For reasoning models, explicit CoT prompting gave marginal gains: o3-mini +2.9%, o4-mini +3.1%, Gemini Flash 2.5 −3.3%.
  - It significantly increased time and tokens; one secondary summary reports +20–80%.
  - It still helps non-reasoning models, especially older or smaller ones, but can add variability and cause errors on questions the model would otherwise get right.
  - Some numbers come via search summaries, not the PDF.
  - — [Meincke, Mollick, Mollick, Shapiro, arXiv 2506.07142](https://arxiv.org/abs/2506.07142v1); [Wharton GAIL report page](https://gail.wharton.upenn.edu/research-and-insights/tech-report-chain-of-thought/)
- **Few-shot with reasoning models**:
  - DeepSeek-R1: "Few-shot prompting consistently degrades its performance"; the authors recommend zero-shot with a clear problem statement and output format. — [DeepSeek-R1, arXiv 2501.12948](https://arxiv.org/html/2501.12948v1)
  - "Revisiting Chain-of-Thought Prompting: Zero-shot Can Be Stronger than Few-shot" (June 2025): for recent strong models, CoT exemplars do not improve reasoning over zero-shot CoT; exemplars mainly help align output format. (From a search summary.) — [arXiv 2506.14641](https://arxiv.org/abs/2506.14641v2)
  - Conflicting result: a physics-reasoning study reports DeepSeek-R1 improving from a 75.9% zero-shot average to 81.3% with few-shot CoT exemplars. (From a search summary.) — [arXiv 2507.01334](https://arxiv.org/pdf/2507.01334)
  - A Substack toy experiment found few-shot degradation in an RL-trained model but not a supervised one, which suggests the effect is training-dependent. It is informal and low-weight. — [tnn1t1s Substack](https://tnn1t1s.substack.com/p/few-shot-prompting-does-it-really)

### Inferences
- An honest one-line summary for beginners: "Asking a modern model to 'think step by step' is like telling a calculator to calculate carefully. It already does, and the instruction mostly costs time. Use the effort dial; use examples to show the *shape* of the answer."
- Where CoT still helps: non-reasoning, small or older models, with thinking turned off, on math or logic. There, ask for reasoning before the answer and put the answer in tags.

### Gaps
- **Self-consistency** (sampling several answers and taking a majority vote): I found no 2025–26 primary evidence on its value with reasoning models. Not researched within the tool budget, so treat it as an open question. (Vendors don't mention it in current guides; Anthropic's closest analogue is the draft → review → refine chain.)
- Some Wharton and "Revisiting CoT" figures come from search-result summaries, not the PDFs.

---

## Decision guide (for slide planning; synthesised from the sources above)

| Situation | Reach for | Skip / avoid | Course status |
|---|---|---|---|
| Any prompt | Clear goal + the *why* + what "done" means | Vague one-liners; contradictory rules | [new] |
| Prompt mixes instructions, data and examples | XML tags or markdown sections, consistently | Mixing formats in one prompt | [new] |
| Long documents (20k+ tokens) | Documents at top, question at the end, `<document>` + `<source>` | Question buried before the data | [new] |
| Need an exact format or tone | 3–5 diverse examples in `<example>` tags; structured outputs/JSON schema for machine-readable output | Prefill (400 error on Claude 4.6+); too many look-alike examples | [covered] + [new: structured outputs] |
| Hard reasoning (math, logic, debugging) | Raise effort / thinking; `ultrathink` for one turn in Claude Code | "think step by step" on thinking models; hand-written reasoning steps | [extend] |
| Non-reasoning or small model, thinking off | Manual CoT: reason first, answer in `<answer>` tags | Expecting CoT to help on non-symbolic tasks | [extend] |
| Pipeline that needs inspection | Prompt chaining: draft → review vs criteria → refine | Chaining just to make it "think" | [new] |
| Model under-delivers | Say the scope: "be ambitious: empty and error states…" | "Don't be lazy", "keep going", CAPS | [new] |
| Model overshoots (extra files, abstractions, tool overuse) | Plain "only change what's requested"; lower effort | IMPORTANT/MUST/CRITICAL emphasis | [new] |
| Coding agent task | Goal / Context / Constraints / Done when; a test, build or screenshot to check; ask for evidence | "Looks done" with no check | [new] |
| Fuzzy feature | Plan mode / "interview me, then write SPEC.md" | Jumping straight to code | [new] |
| Rules that apply every session | Short CLAUDE.md / AGENTS.md: commands, gotchas, non-obvious rules | Restating file layout (Claude Code); rules that can't bend (use hooks) | [new] |
| Prompt keeps misbehaving | Meta-prompt: ask the model or an optimizer to find ambiguities | Piling on more emphasis | [new] |
