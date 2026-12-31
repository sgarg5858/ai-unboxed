import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { downloadName } from '../../shared/lib/video';
import { ChapterContent } from '../content.model';

export interface DownloadState {
  /** The chapter being zipped (or whose download failed). */
  id: string;
  /** Videos fetched so far. */
  done: number;
  total: number;
  failed: boolean;
}

/**
 * Saves all of a chapter's videos as one zip, since browsers block or ask about many downloads
 * from one click. Lives in the root so a download carries on while the reader moves around.
 * One at a time: a zip is held by the browser until it's complete.
 */
@Injectable({ providedIn: 'root' })
export class ChapterDownload {
  private readonly doc = inject(DOCUMENT);
  private abort?: AbortController;
  private readonly current = signal<DownloadState | null>(null);
  /** Null when idle. */
  readonly state = this.current.asReadonly();

  async start(chapter: Pick<ChapterContent, 'id' | 'name' | 'videos'>) {
    const videos = chapter.videos ?? [];
    const running = this.current();
    if (!videos.length || (running && !running.failed)) return;
    const abort = (this.abort = new AbortController());
    const { signal: cancelled } = abort;
    const total = videos.length;
    this.current.set({ id: chapter.id, done: 0, total, failed: false });

    // Fetched one by one, as the zip needs them.
    const files = async function* (onDone: (done: number) => void) {
      for (const [i, v] of videos.entries()) {
        const res = await fetch(v.src, { signal: cancelled });
        if (!res.ok) throw new Error(`${v.src}: ${res.status}`);
        const input = new Uint8Array(await res.arrayBuffer());
        onDone(i + 1);
        const n = String(i + 1).padStart(2, '0');
        yield { name: `${n} ${downloadName(v.title, v.src)}`, input };
      }
    };

    try {
      const { downloadZip } = await import('client-zip');
      const zip = await downloadZip(
        files((done) => {
          if (!cancelled.aborted) this.current.update((s) => s && { ...s, done });
        }),
      ).blob();
      if (cancelled.aborted) return;
      this.save(zip, downloadName(chapter.name, '.zip'));
      this.current.set(null);
    } catch {
      if (!cancelled.aborted) this.current.update((s) => s && { ...s, failed: true });
    }
  }

  cancel() {
    this.abort?.abort();
    this.current.set(null);
  }

  private save(file: Blob, name: string) {
    const url = URL.createObjectURL(file);
    const a = this.doc.createElement('a');
    a.href = url;
    a.download = name;
    a.click();
    // Give the browser time to start reading the file before letting it go.
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}
