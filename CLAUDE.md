# CLAUDE.md

**AI, Unboxed** is an interactive course on how modern AI works, built as an Angular 21 static site and deployed to GitHub Pages. Read [ARCHITECTURE.md](ARCHITECTURE.md) before making structural changes.

## Commands

```bash
npm start                    # dev server, http://localhost:4200
npm test -- --watch=false    # Vitest: schema-validates all content + renders every slide
npm run build                # production build → dist/ai-unboxed/browser
npx prettier --write <files> # format (printWidth 100, single quotes)
```

Before calling a task done:

1. `npm test -- --watch=false` passes.
2. `npm run build` passes with no new budget warnings.
3. For UI changes, the slide has been checked in the browser in **both light and dark** themes.
4. If the task added or changed course content, the roadmap is updated (see **Roadmap** below).

## Golden rule

**Content and layout go in JSON. Behaviour goes in code.**

- **Text or slides:** edit `src/content/chapters/*.json` only. Use generic blocks (stages, chips, bars, table, stat, panel, tabs, stepper, caption, code).
- **Widgets:** write one only when the interaction computes something. To add one:
  1. Add the component to `src/app/widgets/<topic>.widgets.ts`.
  2. Register it in `widgets/registry.ts` as a lazy loader: `'name': () => import('./topic.widgets').then((m) => m.MyWidget)`.
  3. Add its name to the widget `enum` in `src/content/schema/chapter.schema.json`.
- **Highlights:** wrap the points a reader must understand in `<mark>` (amber). Use `<mark class="info">` (light blue) for helpful context rather than a key point. It renders as an outlined block, so always wrap a complete sentence (never part of one, never a bold bullet label). Use them only for what's critical, at most 3 or 4 per slide, so they keep their meaning.
- **Images:** draw the SVG in `src/content/figures/` using the shared class names and a `<!--theme-->` marker, run `npm run figures` to build the light/dark files in `public/images/`, then add a slide-level `figure` (one figure, or a list of them shown in order) (`src`, optional `darkSrc`, `alt`, `width`, `height`, `caption`) with files in `public/images/`. Paths have no leading slash (the base href varies). Provide a light and a dark variant; `SlideFigure` swaps them using `Theme.dark()`, so they follow the site toggle. Prefer SVG and write a real `alt`.
- **Videos (Watch mode):** up to 3–4 per chapter, each covering a range of slides. Put the file in the chapter's folder, `src/content/videos/<chapter-id>/` (served at `videos/`), and add it to the chapter-level `videos` list: `src: "videos/<chapter-id>/<file>.mp4"`, `title`, optional `description` and `poster`, `slides: [first, last]` (1-based), `at: { "<slide>": seconds }` (where each covered slide's topic starts; a slide listed here counts as covered even outside the range, so one video can cover slides 1, 2 and 6) and **`marks`** (`[{ at: seconds, label }]`, the timestamps). **Every video must have `marks`**, one per section, in the order they play, starting at 0. Watch mode shows the video for the current slide, its timestamps (clickable, and as ticks on the seek bar) and a playlist; opening Watch on a covered slide starts the video at that slide's `at` time. Combined mode (`?mode=combined`) shows the video beside the slide and keeps them in step using `at`, so give every covered slide an `at` time. The mode lives in the URL (`?mode=watch|combined`); without it, and for old `?mode=read` links, the course opens in Combined, where readers can also hide the video. The same file may be listed in more than one chapter; it stays in the folder of the chapter it was made for (a test checks every `src` exists). In Watch, chapters without videos show a "no video yet" page. See ARCHITECTURE.md §8. **Making one:** follow the steps in ARCHITECTURE.md §8 exactly, one heavy job at a time, and render with `render_hd.js` (1920×1080), never `render.js` (720p preview).
- **Blog slides (`layout: "blog"`), the default for every new chapter:** write a chapter as a few blog slides, **one blog per video** (a chapter has about 3 to 4 videos, so 3 to 4 blog slides), each a whole read-through of its video's topic. Don't write a chapter as many small slides. Old multi-slide chapters are being converted; when you touch one, convert it (see ARCHITECTURE.md §8). Examples: *Inside a GPU* in `02-big-picture.json`, and `27-coding-agents.json`. Prose entries:
  - `section` starts a collapsible numbered section (all start closed; a TOC and Expand/Collapse all sit on top). Use one per idea, and put the old slide title in it.
  - `ol` is numbered steps; `ul` is bullets.
  - `figure` is an inline figure (fit to the column, click to enlarge). Put it in the section it explains.
  - `{ "blocks": [...] }` places blocks (a widget, tabs, a stepper, a code block) inline in the section they belong to. Slide-level `viz` blocks render inside the last section, so prefer `blocks`.
  - Keep a video's whole topic in one blog. With two videos on a slide, give the second its own `slides`/`at` and readers switch with `?video=N`. Every video lists its blog (`slides: [n, n]`, `at: { "n": 0 }`).
  - Leave out "more" accordions, dev notes, and tables that repeat a figure. Styling lives in `slide-view/slide-blog.css` (a second stylesheet, to stay in the 4 kB budget).
- **Cross-chapter links:** use `goto: { chapter: "<id>", slide: n }` and refer to the chapter by **name** in prose, never by number.
- **New chapter:** write it as blog slides (above), one per video. Add the JSON file with its `$schema` line, add an entry `{ id, name, load: () => json(import('./chapters/…json')) }` to a section in `src/content/course.ts` (id and name must match the JSON; a test checks); in a grouped section (`grouped(...)`, e.g. LLM architecture), add it to the right group, since the outline nests chapters by group, update the chapter table in `README.md`, and update the roadmap (below). Never import chapter JSON statically in app code: it would pull every chapter back into the initial bundle.
- **Roadmap:** `src/content/roadmap.json` is the course's topic checklist, shown in the Roadmap section (first tab) as a syllabus: **modules** (e.g. "The agentic leap"), each with a few **items** (a short bullet title), each listing its **topics**. **Whenever you add or change content, update it in the same task:**
  - A topic the new slide teaches: add `goto: { chapter, slide }` (1-based) pointing at that slide. Without `goto`, the topic shows as "Coming soon".
  - A new topic that fits no existing entry: add it to the right item. A new theme: add an item to the right module (keep 3 to 5 items per module). An area that fits no module: add a module (`id`, `name`, `summary`, `items`).
  - Moved slides: inserting, deleting or reordering slides shifts slide numbers, so fix every `goto` in `roadmap.json` that points into that chapter. A test checks each link resolves, not that it lands on the right topic.
  - Tick a topic only when a slide really explains it, not when one sentence mentions it.
  - List each topic once across the whole roadmap: before adding one, check no other module already has it (a test checks names).
- **Planning content (before writing any slide or script):** find the topic's **central point**, the one or two questions the topic (or the source the user gave) exists to answer, and build around it.
  - Write the central point down in one sentence first, e.g. "Why not quantize weights on the fly? Because reading memory is the slow part, and you'd still read every 16-bit weight."
  - Give it the most room: its own slide section (or slide) with a `<mark>`, its own figure, and its own video scene with a worked example and an animation, not one bullet in a list.
  - Everything else supports it. Cover the remaining topics (a source's every section when the user asks for "all topics"), but shorter, and don't give every topic equal weight.
  - When adapting a blog, paper or doc, read it for its "why" (usually a question in a heading, or the claim the rest builds up to) before outlining. If unsure which point is central, ask.
  - **Close the loop on simplifications.** When an earlier slide or video teaches a simplified picture that a later one changes (e.g. "each run takes the whole text" vs the KV cache, where only the new token goes in), say so explicitly in *both* places, in the slides **and** the videos: the earlier one flags it ("for now… later, X changes this"), and the later one names the old picture and states what's different now ("Remember… with X, that's no longer needed: …"). Before adding content, search the course for earlier statements it contradicts or refines (`grep` the chapters and the video scripts) and fix or flag every one.
- **Writing slides:** the goal is to be easy to follow. Use very simple, everyday words and short sentences.
  - **Match the detail to the idea.** Explain the hard or central idea fully: step by step, with a concrete example and real numbers. Keep easy or side points to one line, and skip what a beginner doesn't need. Never pad a simple point; never rush a hard one.
  - Typical shape (per blog section): a short lead-in, a few bullets (bold name, plain meaning, an example where it helps) and at most one `<mark>`. Let the figure carry what words would make heavy.
  - **Show each fact once (when creating a new slide).** This is a rule for writing new slides; don't rework existing slides for it unless asked. Before adding text, a table or a snippet beside a figure, check what the figure already shows. If the figure shows it, don't repeat it in words. The text adds only what the figure can't, such as the "so what" or advice. Don't add a table when a figure or a few bullets already cover it, and don't repeat what the next slide covers.
  - Prefer plain words over jargon and units ("quadrillion operations a second", not "PFLOPS"). Explain any technical term you must use, in a few words, where it first appears.
  - No "more" accordions, long tables or source notes unless the user asks. Cut anything a beginner doesn't need.
  - Don't repeat what another slide already explains; refer to it by chapter name instead.
  - `23-roadmap.json` is one slide holding the roadmap widget; never hard-code counts in its prose, the widget computes them.

## Angular 21 conventions (follow strictly)

Based on angular.dev's official best-practices guide (`/assets/context/best-practices.md`) and the zoneless guide, adapted to this repo.

### Components

- Standalone only. **Do not** write `standalone: true`; it has been the default since v20.
- **Always set `changeDetection: ChangeDetectionStrategy.OnPush`.** It only becomes the default in v22, and this app is zoneless.
- Use `input()`, `input.required()`, `output()` and `model()`. Never use `@Input`, `@Output` or `@HostBinding`/`@HostListener`. Put host bindings and listeners in the `host: {}` object.
- Expose template-only members as `protected readonly`, and public inputs as `readonly`.
- Use inline templates for small components and widgets. Use `templateUrl`/`styleUrl` once a template or stylesheet grows large (see `course-shell/`).
- Use `[class.x]` and `[style.x]` bindings. Never use `ngClass`, `ngStyle` or `CommonModule`; import only what the template uses (for example `NgComponentOutlet`).
- Keep each component small and single-purpose, and keep logic out of templates: move it into `computed()`.
- Accessibility: meet WCAG AA and pass AXE checks.
  - Interactive non-buttons need `role`, `tabindex` and keyboard handlers.
  - Tabs use `role="tab"` and `aria-selected`.
  - Every SVG diagram needs `role="img"` and an `aria-label`.

### State: signals only (the app is zoneless)

- There is no zone.js. The UI updates only when a template-read signal changes, an input is set, or a bound event fires. Plain mutable fields read by a template **will not re-render**.
- Use `signal()` for local state, `computed()` for derived state, `linkedSignal()` for state that resets when an input changes, and `model()` for two-way binding.
- Update with `.set()` or `.update()` and new objects or arrays. Never mutate a signal's value in place.
- Use `effect()` only for syncing to the outside world (DOM attributes, `localStorage`); see `shared/theme/theme.ts`. Never use it to copy one signal into another; use `computed` or `linkedSignal` instead.
- Bridge RxJS with `toSignal()` (see `course/course-nav.ts`). Never subscribe manually in components.
- Don't use `NgZone.onStable`/`onMicrotaskEmpty`. Use `afterNextRender` or `afterEveryRender` for DOM work.

### Templates

- Use built-in control flow: `@if`, `@for` (always with `track`), `@switch` and `@let`. Never use `*ngIf` or `*ngFor`.
- Prefer `@defer` for heavy widgets if the initial bundle nears the 500 kB budget.

### Services and DI

- Use `inject()`, never constructor-parameter injection.
- Use `@Injectable({ providedIn: 'root' })` for singletons, each with one responsibility.
- Swap data through `InjectionToken`s (for example `COURSE_CONTENT`, which tests override).

### Navigation

- The **URL is the only source of truth** for the current slide and the Watch/Combined mode (`?mode=`). Navigate through `CourseNav` (`goto`, `gotoSlide`, `step`). Never store "current slide" in a component.
- New readers land on `START_CHAPTER` in `course.ts` (Assistant architecture), not on the first chapter: the Roadmap is the first tab but not the starting page. The bare URL and unknown chapter ids redirect there.
- Routing uses hash URLs (`#/chapterId/slide`, 1-based slide number) so GitHub Pages works without rewrites. The `:chapter/:slide` route's `chapterResolver` loads that chapter's JSON and widget code (via `ChapterStore`) before the shell renders, so `CourseNav.chapter()` is always loaded inside the shell. Other chapters prefetch in the background after the first render.

### TypeScript

- Strict mode and `strictTemplates` are on. Never use `any`; use `unknown` and narrow it. `$any` is allowed only for `$event.target` casts in templates.
- Rely on inference when a type is obvious. Use the discriminated `Block` union in `content.model.ts` for content types.
- Put pure logic (math, tokenizer, toy model, position) in plain functions under `shared/lib/` or `course/course-position.ts`, and unit-test it without TestBed.

## Styling rules

- **Global (`src/styles.css`) holds only:** design tokens (light and dark), reset, shared primitives (`.panel`, `.btn`, `.stage`, `.chip`, `.cap`, `.stat`, `.row`…), and rules for `[innerHTML]` content that Angular can't scope.
- **Everything else** goes in the component's own styles. Component stylesheets have a budget of 4 kB (warning) and 8 kB (error).
- **Never hard-code colours.** Use tokens.
  - Text uses the `*-ink` tokens (`--accent-ink`, `--pos-ink`, `--neg-ink`, `--heat-ink`) or `--ink` and `--muted`.
  - The bare `--accent`, `--pos`, etc. are for fills and strokes only.
  - Map content tones with `toneColor()` from `blocks/tone.ts`.
- **New tokens** must be defined in the light `:root` block **and** both dark blocks (`@media (prefers-color-scheme: dark) :root:not([data-theme=light])` and `[data-theme=dark]`).
- **Theme switching:** the `Theme` service and the inline script in `index.html` share the `ai-unboxed:theme` key. Keep them in sync.

## Testing

- Vitest runs through `ng test` (jsdom). Spec files sit next to their source as `*.spec.ts`.
- `course.spec.ts` checks:
  - every chapter against the JSON Schema;
  - unique chapter ids;
  - that every chapter belongs to exactly one section;
  - that used widgets are registered;
  - that the schema enum matches the registry.
- `course-shell.spec.ts` renders every slide. Counts come from `COURSE`, so **don't hard-code chapter or slide counts**.
- Zoneless TestBed: prefer `await fixture.whenStable()`. jsdom lacks some DOM APIs (`scrollIntoView`), so guard optional calls with `?.`.

## Gotchas

- JSON imports are widened, so `course.ts` casts them through `json()`. The tests, not the compiler, catch content mistakes. Specs load every chapter with top-level `await` before defining per-slide tests.
- Prettier may reformat files after edits. Re-read a file before making exact-match edits.
- `dist/` is build output. Never edit it.
- The deploy workflow sets `--base-href` from the repo name. Don't hard-code `/ai-unboxed/` anywhere in the source.
- Prose and caption strings allow inline HTML (`<b>`, `<code>`, `<span class="k">`), which is rendered with `[innerHTML]`. Keep it to simple formatting tags.
