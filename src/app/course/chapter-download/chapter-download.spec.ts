import { TestBed } from '@angular/core/testing';
import { ChapterDownload } from './chapter-download';

const chapter = {
  id: 'attention',
  name: 'Attention',
  videos: [
    { src: 'videos/a/one.mp4', title: 'Why attention?' },
    { src: 'videos/a/two.mp4', title: 'Query: key' },
  ],
};

describe('ChapterDownload', () => {
  let saved: { name: string; blob: Blob }[];
  let service: ChapterDownload;

  beforeEach(() => {
    saved = [];
    let blob: Blob;
    URL.createObjectURL = (b) => ((blob = b as Blob), 'blob:x');
    URL.revokeObjectURL = () => undefined;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      saved.push({ name: this.download, blob });
    });
    service = TestBed.inject(ChapterDownload);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('saves every video in one zip, numbered in order', async () => {
    vi.stubGlobal('fetch', async (src: string) => new Response(`data of ${src}`));
    await service.start(chapter);
    expect(saved.map((s) => s.name)).toEqual(['Attention.zip']);
    const text = await saved[0].blob.text();
    expect(text).toContain('01 Why attention.mp4');
    expect(text).toContain('02 Query key.mp4');
    expect(text).toContain('data of videos/a/two.mp4');
    expect(service.state()).toBeNull();
  });

  it('reports a missing video instead of saving a partial zip, and can be retried', async () => {
    vi.stubGlobal('fetch', async () => new Response('', { status: 404 }));
    await service.start(chapter);
    expect(saved).toEqual([]);
    expect(service.state()?.failed).toBe(true);
    vi.stubGlobal('fetch', async () => new Response('ok'));
    await service.start(chapter);
    expect(saved.length).toBe(1);
  });

  it('stops when cancelled', async () => {
    // Cancel while the first video is being fetched.
    vi.stubGlobal('fetch', async () => {
      service.cancel();
      return new Response('late');
    });
    await service.start(chapter);
    expect(saved).toEqual([]);
    expect(service.state()).toBeNull();
  });
});
