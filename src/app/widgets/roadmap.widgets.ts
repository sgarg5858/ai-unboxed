import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import roadmap from '../../content/roadmap.json';
import { Goto } from '../course/content.model';
import { CourseNav } from '../course/course-nav';

export interface RoadmapTopic {
  name: string;
  /** The slide that teaches it. No link means it's coming soon. */
  goto?: Goto;
}
/** One bullet of a module: a short title, then its topics. */
export interface RoadmapItem {
  title: string;
  topics: RoadmapTopic[];
}
export interface RoadmapModule {
  id: string;
  name: string;
  summary: string;
  items: RoadmapItem[];
}

export const ROADMAP: readonly RoadmapModule[] = roadmap.modules;

/** Every topic of a module (or of the whole roadmap). */
export const topicsOf = (mods: readonly RoadmapModule[]) =>
  mods.flatMap((m) => m.items.flatMap((i) => i.topics));

/** How many of a list of topics the course already covers. */
export const coverage = (topics: readonly RoadmapTopic[]) => {
  const done = topics.filter((t) => t.goto).length;
  return { done, total: topics.length, pct: topics.length ? (100 * done) / topics.length : 0 };
};

/**
 * The course roadmap as modules, like a syllabus: each module is a card with a few bullet lines.
 * Open a line to see its topics as bullets: covered ones are ticked and link to the slide that
 * teaches them; the rest are greyed out as coming soon.
 */
@Component({
  selector: 'w-topic-checklist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'stack' },
  styles: `
    .top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px 16px;
    }
    .bar {
      flex: 1 1 160px;
      height: 8px;
      border-radius: 99px;
      background: var(--sunk);
      overflow: hidden;
    }
    .bar i {
      display: block;
      height: 100%;
      border-radius: inherit;
      background: var(--pos);
    }
    .count {
      font-family: var(--f-mono);
      font-size: 12.5px;
      color: var(--muted);
      white-space: nowrap;
    }
    .count b {
      color: var(--pos-ink);
    }
    button {
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    button:focus-visible {
      outline: 2px solid var(--accent-ink);
      outline-offset: 2px;
    }
    .mods {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 440px), 1fr));
      gap: 12px;
    }
    .mod {
      padding: 16px 18px;
      border: 1px solid var(--line);
      border-radius: 14px;
      background: var(--surface);
    }
    .mh {
      display: flex;
      align-items: baseline;
      gap: 10px;
      margin: 0 0 8px;
      font-size: 18px;
    }
    .mh .count {
      margin-left: auto;
    }
    ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }
    .line {
      display: flex;
      align-items: baseline;
      gap: 10px;
      width: 100%;
      padding: 6px 0;
      font-size: 15.5px;
    }
    .line:hover .lt {
      color: var(--accent-ink);
    }
    .dot {
      flex: none;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      border: 1.5px solid var(--accent);
      transform: translateY(-1px);
    }
    .lt {
      flex: 1;
    }
    .chev {
      color: var(--muted);
      transition: transform 0.15s;
    }
    .open .chev {
      transform: rotate(90deg);
    }
    .topics {
      display: grid;
      grid-template-columns: 1fr;
      gap: 2px 18px;
      margin: 2px 0 10px 18px;
      padding-left: 12px;
      border-left: 2px solid var(--line);
    }
    .topics li {
      display: flex;
      gap: 8px;
      padding: 3px 0;
      font-size: 14px;
      line-height: 1.4;
    }
    .tick {
      flex: none;
      width: 16px;
      color: var(--pos-ink);
      font-weight: 700;
    }
    .t {
      color: var(--accent-ink);
    }
    .t:hover {
      text-decoration: underline;
    }
    .soon {
      color: var(--muted);
    }
    .soon .tick {
      color: var(--muted);
    }
  `,
  template: `
    <div class="top">
      <span class="count"
        ><b>{{ total().done }}</b> of {{ total().total }} topics covered</span
      >
      <span
        class="bar"
        role="img"
        [attr.aria-label]="total().done + ' of ' + total().total + ' topics covered'"
        ><i [style.width.%]="total().pct"></i
      ></span>
    </div>
    <div class="mods">
      @for (m of modules(); track m.id) {
        <section class="mod">
          <h3 class="mh">
            {{ m.name }}
            <span class="count"
              ><b>{{ m.done }}</b> / {{ m.total }}</span
            >
          </h3>
          <ul>
            @for (it of m.items; track it.key) {
              <li [class.open]="it.open">
                <button
                  type="button"
                  class="line"
                  [attr.aria-expanded]="it.open"
                  [attr.aria-controls]="it.key"
                  (click)="toggle(it.key)"
                >
                  <span class="dot" aria-hidden="true"></span>
                  <span class="lt">{{ it.title }}</span>
                  <span class="count">{{ it.done }}/{{ it.total }}</span>
                  <span class="chev" aria-hidden="true">›</span>
                </button>
                @if (it.open) {
                  <ul class="topics" [id]="it.key">
                    @for (t of it.topics; track t.name) {
                      @if (t.goto; as to) {
                        <li>
                          <span class="tick" aria-hidden="true">✓</span>
                          <button type="button" class="t" (click)="go(to)">{{ t.name }}</button>
                        </li>
                      } @else {
                        <li class="soon">
                          <span class="tick" aria-hidden="true">○</span>
                          <span>{{ t.name }}<span class="sr-only"> (coming soon)</span></span>
                        </li>
                      }
                    }
                  </ul>
                }
              </li>
            }
          </ul>
        </section>
      }
    </div>
  `,
})
export class TopicChecklistWidget {
  private readonly nav = inject(CourseNav);
  /** Open bullet lines, by key. All start closed, so each module reads like a short syllabus. */
  private readonly opened = signal<ReadonlySet<string>>(new Set());

  protected readonly total = computed(() => coverage(topicsOf(ROADMAP)));
  protected readonly modules = computed(() =>
    ROADMAP.map((m) => ({
      ...m,
      ...coverage(topicsOf([m])),
      items: m.items.map((it, i) => {
        const key = `rm-${m.id}-${i}`;
        return { ...it, ...coverage(it.topics), key, open: this.opened().has(key) };
      }),
    })),
  );

  protected toggle(key: string) {
    this.opened.update((s) => {
      const next = new Set(s);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }
  protected go(g: Goto) {
    this.nav.goto(g.chapter, (g.slide ?? 1) - 1);
  }
}
