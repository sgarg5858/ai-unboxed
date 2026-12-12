import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { BlockList } from '../../blocks/block-list';
import { CodeBlock } from '../../shared/code-block/code-block';
import { SlideFigure } from '../../shared/slide-figure/slide-figure';
import { Figure, Goto, NoteKind, Prose, SlideContent } from '../content.model';
import { CourseNav } from '../course-nav';

/** One slide: text on the left, interactive blocks on the right, wide figures underneath (or under the title). */
@Component({
  selector: 'app-slide-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BlockList, CodeBlock, NgTemplateOutlet, SlideFigure],
  templateUrl: './slide-view.html',
  styleUrls: ['./slide-view.css', './slide-blog.css'],
})
export class SlideView {
  private readonly nav = inject(CourseNav);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly content = input.required<SlideContent>();

  protected readonly kindOf = (p: Prose) =>
    typeof p === 'string'
      ? 'p'
      : 'ul' in p
        ? 'ul'
        : 'ol' in p
          ? 'ol'
          : 'h' in p
            ? 'h'
            : 'section' in p
              ? 'section'
              : 'figure' in p
                ? 'figure'
                : 'blocks' in p
                  ? 'blocks'
                  : 'more' in p
                    ? 'more'
                    : 'note';
  /** A blog slide is one long page for a whole video. */
  protected readonly blog = computed(() => this.content().layout === 'blog');
  /** A blog's body split at its {section} headings: an intro, then one group per section. */
  protected readonly groups = computed(() => {
    const intro: Prose[] = [];
    const sections: { id: string; title: string; items: Prose[] }[] = [];
    this.content().body.forEach((p, i) => {
      if (typeof p !== 'string' && 'section' in p)
        sections.push({ id: this.sectionId(i), title: p.section, items: [] });
      else (sections.at(-1)?.items ?? intro).push(p);
    });
    return { intro, sections };
  });
  /** The blog's sections, for the contents list. */
  protected readonly sections = computed(() =>
    this.content().body.flatMap((p, i) =>
      typeof p !== 'string' && 'section' in p ? [{ id: this.sectionId(i), title: p.section }] : [],
    ),
  );
  protected readonly sectionId = (i: number) => `blog-section-${i}`;
  /** Open a section and scroll to it. */
  protected readonly jump = (id: string) => {
    const el = document.getElementById(id);
    if (el instanceof HTMLDetailsElement) el.open = true;
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
  };
  protected setAll(open: boolean) {
    this.host.nativeElement
      .querySelectorAll<HTMLDetailsElement>('details.sec')
      .forEach((d) => (d.open = open));
  }
  protected readonly noteLabel: Record<NoteKind, string> = {
    key: 'Key idea',
    analogy: 'Analogy',
    dev: 'For developers',
    warn: 'Watch out',
    example: 'Worked example',
  };
  /** A slide's figure field holds one figure or a list; always render a list. */
  private readonly figures = (s: SlideContent): Figure[] =>
    s.figure ? ([] as Figure[]).concat(s.figure) : [];
  /** Figures shown under the title, before the text. */
  protected readonly topFigures = computed(() =>
    this.figures(this.content()).filter((f) => f.placement === 'top'),
  );
  /** Figures shown under both columns (the default). */
  protected readonly bottomFigures = computed(() =>
    this.figures(this.content()).filter((f) => f.placement !== 'top'),
  );
  /** An accordion's text is one paragraph or a list of them; always render a list. */
  protected readonly paragraphsOf = (p: Prose): string[] =>
    ([] as string[]).concat((p as { text: string | string[] }).text);
  protected readonly go = (g: Goto) => this.nav.goto(g.chapter, (g.slide ?? 1) - 1);
  protected readonly noteLabelOf = (p: Prose) => this.noteLabel[(p as { kind: NoteKind }).kind];
}
