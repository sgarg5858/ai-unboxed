import { NgTemplateOutlet } from '@angular/common';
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
 * The course roadmap as a graph: modules are nodes on a vertical spine, and each module's items
 * branch off left and right. Open an item to see its topics: covered ones are ticked and link to
 * the slide that teaches them; the rest are greyed out as coming soon. Narrow screens get one column.
 */
@Component({
  selector: 'w-topic-checklist',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'stack' },
  styles: `
    :host {
      container-type: inline-size;
    }
    .top {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .bar {
      flex: 1;
      height: 8px;
      border-radius: 99px;
      background: var(--sunk);
      overflow: hidden;
    }
    .bar i {
      display: block;
      height: 100%;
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
    .graph {
      position: relative;
      display: grid;
      gap: 36px;
      padding: 8px 0;
    }
    .graph::before {
      content: '';
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      border-left: 3px solid var(--accent);
      opacity: 0.35;
    }
    .mrow {
      display: grid;
      grid-template-columns: 1fr 220px 1fr;
      align-items: center;
    }
    .hub {
      position: relative;
      z-index: 1;
      padding: 14px 16px;
      border: 2px solid var(--accent);
      border-radius: 14px;
      background: var(--accent-soft);
      text-align: center;
    }
    .hub h3 {
      margin: 0 0 8px;
      font-size: 16px;
      line-height: 1.25;
    }
    .side {
      display: grid;
      gap: 10px;
      margin: 0 22px;
      padding: 0 22px;
    }
    .l {
      justify-items: end;
      border-right: 2px dashed var(--line);
    }
    .r {
      justify-items: start;
      border-left: 2px dashed var(--line);
    }
    .it {
      position: relative;
      width: min(100%, 330px);
    }
    .it::after {
      content: '';
      position: absolute;
      top: 19px;
      width: 22px;
      border-top: 2px dashed var(--line);
    }
    .l .it::after {
      left: 100%;
    }
    .r .it::after {
      right: 100%;
    }
    .node {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 8px 12px;
      border: 1.5px solid var(--line);
      border-radius: 10px;
      background: var(--surface);
      font-size: 14.5px;
      line-height: 1.3;
    }
    .node:hover,
    .open .node {
      border-color: var(--accent);
    }
    .dot {
      flex: none;
      width: 11px;
      height: 11px;
      border-radius: 50%;
      border: 2px solid var(--pos);
    }
    .some .dot {
      background: linear-gradient(90deg, var(--pos) 50%, transparent 50%);
    }
    .all .dot {
      background: var(--pos);
    }
    .lt {
      flex: 1;
    }
    ul {
      list-style: none;
      margin: 6px 0 4px;
      padding: 8px 12px;
      border-radius: 10px;
      background: var(--sunk);
    }
    li {
      display: flex;
      gap: 8px;
      padding: 3px 0;
      font-size: 13.5px;
      line-height: 1.4;
    }
    .tick {
      flex: none;
      width: 14px;
      color: var(--pos-ink);
      font-weight: 700;
    }
    .t {
      color: var(--accent-ink);
    }
    .t:hover {
      text-decoration: underline;
    }
    .soon,
    .soon .tick {
      color: var(--muted);
    }
    @container (max-width: 700px) {
      .graph::before {
        left: 10px;
      }
      .mrow {
        grid-template-columns: 1fr;
        gap: 10px;
        padding-left: 28px;
      }
      .side {
        margin: 0;
        padding: 0;
        border: 0;
        justify-items: stretch;
      }
      .it {
        width: 100%;
      }
      .it::after {
        display: none;
      }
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
    <div class="graph">
      @for (m of modules(); track m.id) {
        <section class="mrow" [attr.aria-label]="m.name">
          <div class="side l">
            @for (it of m.left; track it.key) {
              <ng-container *ngTemplateOutlet="item; context: { $implicit: it }" />
            }
          </div>
          <div class="hub">
            <h3>{{ m.name }}</h3>
            <span class="count"
              ><b>{{ m.done }}</b> / {{ m.total }}</span
            >
          </div>
          <div class="side r">
            @for (it of m.right; track it.key) {
              <ng-container *ngTemplateOutlet="item; context: { $implicit: it }" />
            }
          </div>
        </section>
      }
    </div>
    <ng-template #item let-it>
      <div
        class="it"
        [class.open]="it.open"
        [class.some]="it.done > 0"
        [class.all]="it.done === it.total"
      >
        <button
          type="button"
          class="node"
          [attr.aria-expanded]="it.open"
          [attr.aria-controls]="it.key"
          (click)="toggle(it.key)"
        >
          <span class="dot" aria-hidden="true"></span>
          <span class="lt">{{ it.title }}</span>
          <span class="count">{{ it.done }}/{{ it.total }}</span>
        </button>
        @if (it.open) {
          <ul [id]="it.key">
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
      </div>
    </ng-template>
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
      ...this.split(
        m.items.map((it, i) => {
          const key = `rm-${m.id}-${i}`;
          return { ...it, ...coverage(it.topics), key, open: this.opened().has(key) };
        }),
      ),
    })),
  );

  /** Items alternate left and right of the module node, like branches off a spine. */
  private split<T>(items: T[]) {
    return {
      left: items.filter((_, i) => i % 2 === 0),
      right: items.filter((_, i) => i % 2 === 1),
    };
  }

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
