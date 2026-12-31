import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { ChapterContent } from '../content.model';
import { ChapterDownload } from './chapter-download';

/** "Download all 7 videos": one button that saves a chapter's videos as a zip. */
@Component({
  selector: 'app-download-all',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (busy()) {
      <span class="cap" aria-hidden="true">{{ progress() }}</span>
      <button type="button" class="btn" (click)="download.cancel()">Cancel</button>
    } @else {
      <button type="button" class="btn" (click)="download.start(chapter())">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" />
        </svg>
        Download all {{ chapter().videos?.length }} videos
      </button>
    }
    <span role="status" [class.sr-only]="!failed()">{{ message() }}</span>
  `,
  styles: `
    :host {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px 12px;
      font-size: 13.5px;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-height: 36px;
    }
    .cap {
      margin: 0;
    }
    svg {
      width: 18px;
      height: 18px;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
})
export class DownloadAll {
  readonly chapter = input.required<ChapterContent>();
  protected readonly download = inject(ChapterDownload);

  protected readonly busy = computed(() => {
    const s = this.download.state();
    return s && !s.failed ? s : null;
  });
  protected readonly failed = computed(() => {
    const s = this.download.state();
    return !!s?.failed && s.id === this.chapter().id;
  });
  protected readonly progress = computed(() => {
    const s = this.busy();
    if (!s) return '';
    const what = s.id === this.chapter().id ? 'videos' : 'another chapter’s videos';
    return `Downloading ${what}: ${s.done} of ${s.total} ready`;
  });
  /** Announced to screen readers; shown only when something went wrong. */
  protected readonly message = computed(() =>
    this.failed()
      ? 'The download didn’t finish. Check your connection and try again.'
      : this.progress(),
  );
}
