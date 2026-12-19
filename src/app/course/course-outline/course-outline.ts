import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { ChapterStore } from '../chapter-store';
import { CourseNav } from '../course-nav';
import { ChapterGroup } from '../content.model';
import { chapterNumber } from '../course-position';
import { ReadingProgress } from '../reading-progress';
import { ViewModeState } from '../view-mode';

/**
 * Chapters with expandable slide lists and reading progress. The sidebar shows only the current
 * section (the section tabs switch it); the Contents drawer on small screens shows every section.
 */
@Component({
  selector: 'app-course-outline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './course-outline.css',
  host: { style: 'display:block' },
  template: `
    <nav [attr.aria-label]="scope() === 'section' ? nav.section().name : 'Course contents'">
      @for (sec of sections(); track sec.id) {
        @if (scope() === 'section') {
          <div class="sechead">
            <p class="eyebrow">Section {{ sec.num }}</p>
            <h2>{{ sec.name }}</h2>
            @if (watching()) {
              <p class="secprog">
                @if (sec.videos) {
                  ▶ {{ sec.videos }} of {{ sec.chapters.length }} chapters have a video
                } @else {
                  No videos in this section yet
                }
              </p>
            } @else if (sec.total) {
              <p class="secprog">
                <span class="bar" aria-hidden="true"
                  ><i [style.width.%]="(sec.read / sec.total) * 100"></i
                ></span>
                {{ sec.read }} of {{ sec.total }} slides done
              </p>
            }
          </div>
        } @else {
          <h2 class="sec">
            <span class="num">{{ sec.num }}</span
            >{{ sec.name }}
          </h2>
        }
        @for (g of sec.groups; track g.key) {
          @if (g.parentStart) {
            <button
              type="button"
              class="grp"
              [attr.aria-expanded]="groupOpen(g.pkey)"
              (click)="toggleGroup(g.pkey)"
            >
              <span class="gchev" [class.up]="groupOpen(g.pkey)" aria-hidden="true">›</span>
              <span>{{ g.parent }}</span>
              <span class="count">{{ g.pcount }}</span>
            </button>
          }
          @if (!g.parent || groupOpen(g.pkey)) {
            <div [class.nested]="!!g.parent">
              @if (g.name) {
                <button
                  type="button"
                  class="grp"
                  [attr.aria-expanded]="groupOpen(g.key)"
                  (click)="toggleGroup(g.key)"
                >
                  <span class="gchev" [class.up]="groupOpen(g.key)" aria-hidden="true">›</span>
                  <span>{{ g.name }}</span>
                  <span class="count">{{ g.chapters.length }}</span>
                </button>
              }
              @if (!g.name || groupOpen(g.key)) {
                <ol class="chapters" [class.nested]="!!g.name">
                  @for (c of g.chapters; track c.id) {
                    <!-- Watch mode lists videos, not slides, so the slide lists are hidden. -->
                    @let open = isOpen(c.id) && !watching();
                    <li [class.current]="c.current" [class.novid]="watching() && !c.videos">
                      <div class="row">
                        <button
                          type="button"
                          class="ch"
                          [attr.aria-current]="c.current ? 'page' : null"
                          (click)="openChapter(c.id)"
                        >
                          <span class="num">{{ c.number }}</span>
                          <span class="name" [class.imp-after]="c.important">{{ c.name }}</span>
                          @if (watching()) {
                            @let n = c.videos;
                            <span class="count" [class.vid]="n">
                              <span aria-hidden="true">{{
                                n ? '▶ ' + n + (n > 1 ? ' videos' : ' video') : 'slides only'
                              }}</span>
                              <span class="sr"
                                >,
                                {{ n ? n + (n > 1 ? ' videos' : ' video') : 'no video yet' }}</span
                              >
                            </span>
                          } @else if (c.soon) {
                            <span class="count soon">soon</span>
                          } @else if (c.total) {
                            <span class="count" [class.done]="c.read >= c.total">
                              <span aria-hidden="true">{{
                                c.read >= c.total ? '✓' : c.read ? c.read + '/' + c.total : c.total
                              }}</span>
                              <span class="sr">, {{ c.read }} of {{ c.total }} slides done</span>
                            </span>
                          }
                        </button>
                        @if (!watching()) {
                          <button
                            type="button"
                            class="chev"
                            [class.up]="open"
                            [attr.aria-expanded]="open"
                            [attr.aria-controls]="'slides-' + c.id"
                            [attr.aria-label]="(open ? 'Hide' : 'Show') + ' slides in ' + c.name"
                            (click)="toggle(c.id)"
                          >
                            <span aria-hidden="true">›</span>
                          </button>
                        }
                      </div>
                      @if (open) {
                        <ol class="slides" [id]="'slides-' + c.id">
                          @for (s of slidesOf(c.id); track $index; let i = $index) {
                            @let here = c.current && i === nav.position().slide;
                            @let done = progress.has(c.id, i);
                            <li class="srow">
                              <button
                                type="button"
                                class="sbtn"
                                [class.on]="here"
                                [attr.aria-current]="here ? 'step' : null"
                                [title]="s.title"
                                (click)="openSlide(c.id, i)"
                              >
                                <span class="n">{{ i + 1 }}</span>
                                <span class="st">{{ s.title }}</span>
                              </button>
                              <button
                                type="button"
                                class="check"
                                role="checkbox"
                                [class.done]="done"
                                [attr.aria-checked]="done"
                                [attr.aria-label]="'Done: ' + s.title"
                                [title]="done ? 'Marked done. Click to undo' : 'Mark as done'"
                                (click)="progress.toggle(c.id, i)"
                              >
                                <svg viewBox="0 0 16 16" aria-hidden="true">
                                  <circle cx="8" cy="8" r="6.5" />
                                  @if (done) {
                                    <path d="M5 8.2 7 10.2 11 6" />
                                  }
                                </svg>
                              </button>
                            </li>
                          }
                        </ol>
                      }
                    </li>
                  }
                </ol>
              }
            </div>
          }
        }
      }
    </nav>
  `,
})
export class CourseOutline {
  protected readonly nav = inject(CourseNav);
  protected readonly progress = inject(ReadingProgress);
  private readonly store = inject(ChapterStore);
  private readonly mode = inject(ViewModeState);
  protected readonly watching = computed(() => this.mode.mode() === 'watch');
  /** "section": only the current section (sidebar). "all": every section (Contents drawer). */
  readonly scope = input<'section' | 'all'>('all');
  /** Fires after any jump, so a drawer can close itself. */
  readonly navigated = output<void>();

  /** Which chapters show their slides. Resets to just the current chapter when it changes. */
  private readonly expanded = linkedSignal<string, ReadonlySet<string>>({
    source: () => this.nav.chapterRef().id,
    computation: (id) => new Set([id]),
  });

  /** Open chapter groups: the one holding the current chapter, plus any the reader opened. */
  private readonly openGroups = linkedSignal<string, ReadonlySet<string>>({
    source: () => this.nav.chapterRef().id,
    computation: (id) => {
      const sec = this.nav.sections.find((x) =>
        x.groups?.some((g) => g.chapters.some((c) => c.id === id)),
      );
      const g = sec?.groups?.find((x) => x.chapters.some((c) => c.id === id));
      if (!sec || !g) return new Set<string>();
      return new Set([sec.id + '/' + g.name, ...(g.parent ? [sec.id + '//' + g.parent] : [])]);
    },
  });

  protected groupOpen(key: string) {
    return this.openGroups().has(key);
  }

  protected toggleGroup(key: string) {
    this.openGroups.update((s) => {
      const next = new Set(s);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  protected readonly sections = computed(() => {
    const loaded = this.store.loaded();
    const here = this.nav.chapterRef().id;
    const all = this.nav.sections.map((sec, si) => {
      const chapters = sec.chapters.map((c, ci) => ({
        id: c.id,
        name: c.name,
        number: chapterNumber(this.nav.sections, si, ci),
        current: c.id === here,
        soon: !!c.soon,
        important: !!c.important,
        videos: loaded.get(c.id)?.videos?.length ?? 0,
        total: c.soon ? 0 : (loaded.get(c.id)?.slides.length ?? 0),
        read: this.progress.count(c.id),
      }));
      const byId = new Map(chapters.map((c) => [c.id, c]));
      const list: ChapterGroup[] = sec.groups ?? [{ name: '', chapters: sec.chapters }];
      const groups = list.map((g, gi) => ({
        key: sec.id + '/' + g.name,
        name: g.name,
        chapters: g.chapters.map((c) => byId.get(c.id)!),
        parent: g.parent ?? '',
        pkey: sec.id + '//' + (g.parent ?? ''),
        parentStart: !!g.parent && list[gi - 1]?.parent !== g.parent,
        pcount: list
          .filter((x) => g.parent && x.parent === g.parent)
          .reduce((n, x) => n + x.chapters.length, 0),
      }));
      return {
        id: sec.id,
        name: sec.name,
        num: String(si + 1).padStart(2, '0'),
        chapters,
        groups,
        total: chapters.reduce((n, c) => n + c.total, 0),
        read: chapters.reduce((n, c) => n + Math.min(c.read, c.total), 0),
        videos: chapters.filter((c) => c.videos > 0).length,
      };
    });
    return this.scope() === 'section' ? [all[this.nav.sectionIndex()]] : all;
  });

  protected isOpen(id: string) {
    return this.expanded().has(id);
  }

  protected slidesOf(id: string) {
    return this.store.loaded().get(id)?.slides ?? [];
  }

  protected toggle(id: string) {
    if (this.isOpen(id)) {
      this.expanded.update((s) => new Set([...s].filter((x) => x !== id)));
      return;
    }
    // Other chapters usually have loaded in the background already; if not, load first.
    this.store.load(id).then(() => this.expanded.update((s) => new Set(s).add(id)));
  }

  protected openChapter(id: string) {
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    this.nav.goto(id).then(() => window.scrollTo?.({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
    this.navigated.emit();
  }

  protected openSlide(chapterId: string, i: number) {
    // Picking one slide shows it, beside its video, even from Watch.
    this.nav
      .goto(chapterId, i, { queryParams: { mode: 'combined' } })
      .then(() => window.scrollTo?.({ top: 0 }));
    this.navigated.emit();
  }
}
