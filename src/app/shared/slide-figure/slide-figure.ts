import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Figure } from '../../course/content.model';
import { Theme } from '../theme/theme';

const prefersStill = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * A wide slide image that swaps to its dark version with the site theme, not just the OS setting.
 * Animated figures are embedded as live SVG documents (CSS animations may not run in an <img>)
 * with a Play/Pause button; they start paused when the reader's system asks for reduced motion.
 */
@Component({
  selector: 'app-slide-figure',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: 'display:block', '[class.fit]': 'fit()' },
  styles: `
    figure {
      margin: 0;
    }
    .frame {
      position: relative;
      overflow-x: auto;
      border-radius: 12px;
    }
    .enlarge {
      position: absolute;
      top: 8px;
      right: 8px;
      padding: 4px 11px;
      border: 1px solid var(--line);
      border-radius: 999px;
      background: var(--surface);
      font: inherit;
      font-size: 12px;
      font-weight: 700;
      color: var(--ink);
      cursor: pointer;
    }
    .enlarge:hover {
      border-color: var(--accent);
    }
    dialog {
      max-width: 96vw;
      max-height: 96vh;
      padding: 10px;
      overflow: auto;
      border: 0;
      border-radius: 14px;
      background: var(--surface);
    }
    dialog::backdrop {
      background: rgb(0 0 0 / 0.72);
    }
    dialog img {
      width: min(1300px, 92vw);
      min-width: 0;
    }
    img,
    object {
      display: block;
      width: 100%;
      height: auto;
      /* Below this the labels get too small to read, so the frame scrolls instead. */
      min-width: 640px;
      max-width: none;
    }
    object {
      pointer-events: none;
    }
    /* A figure drawn for a narrow column: fit the column instead of scrolling sideways. */
    :host(.fit) img,
    :host(.fit) object {
      min-width: 0;
    }
    .play {
      margin-top: 8px;
    }
    figcaption {
      margin-top: 8px;
    }
  `,
  template: `
    @let f = figure();
    <figure>
      <div class="frame">
        @if (f.animated) {
          <object
            #anim
            type="image/svg+xml"
            role="img"
            [attr.aria-label]="f.alt"
            [data]="safeSrc()"
            [style.aspect-ratio]="f.width + ' / ' + f.height"
            (load)="loaded.set(loaded() + 1)"
          ></object>
        } @else {
          <img
            [src]="src()"
            [alt]="f.alt"
            [width]="f.width"
            [height]="f.height"
            loading="lazy"
            decoding="async"
          />
        }
        @if (zoom()) {
          <button
            type="button"
            class="enlarge"
            [attr.aria-label]="'Enlarge figure: ' + f.alt"
            (click)="open()"
          >
            ⤢ Enlarge
          </button>
        }
      </div>
      @if (zoom()) {
        <dialog #dlg aria-label="Enlarged figure" (click)="close()">
          <img [src]="src()" [alt]="f.alt" />
        </dialog>
      }
      @if (f.animated) {
        <button type="button" class="btn play" [attr.aria-pressed]="playing()" (click)="toggle()">
          {{ playing() ? '❚❚ Pause animation' : '▶ Play animation' }}
        </button>
      }
      @if (f.caption; as c) {
        <figcaption class="cap" [innerHTML]="c"></figcaption>
      }
    </figure>
  `,
})
export class SlideFigure {
  readonly figure = input.required<Figure>();
  /** Shrink to the column rather than scroll: for figures drawn narrow, with large text. */
  readonly fit = input(false);
  /** Show an Enlarge button that opens the figure full size, for figures too detailed for a narrow column. */
  readonly zoom = input(false);
  private readonly theme = inject(Theme);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly anim = viewChild<ElementRef<HTMLObjectElement>>('anim');
  private readonly dlg = viewChild<ElementRef<HTMLDialogElement>>('dlg');

  protected readonly src = computed(() => {
    const f = this.figure();
    return this.theme.dark() && f.darkSrc ? f.darkSrc : f.src;
  });
  /** The src comes from our own content JSON, so it's safe to load as a document. */
  protected readonly safeSrc = computed(() =>
    this.sanitizer.bypassSecurityTrustResourceUrl(this.src()),
  );
  protected readonly playing = signal(!prefersStill());
  /** Bumped on every (re)load, e.g. after a theme swap, so the play state is re-applied. */
  protected readonly loaded = signal(0);

  constructor() {
    // Sync the play state into the embedded SVG document (outside Angular's DOM).
    effect(() => {
      const playing = this.playing();
      this.loaded();
      const root = this.anim()?.nativeElement.contentDocument?.documentElement;
      root?.classList.toggle('play', playing);
      root?.classList.toggle('paused', !playing);
    });
  }

  protected open() {
    this.dlg()?.nativeElement.showModal?.();
  }

  protected close() {
    this.dlg()?.nativeElement.close?.();
  }

  protected toggle() {
    this.playing.update((p) => !p);
  }
}
