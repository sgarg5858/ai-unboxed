import { CHAPTERS } from '../../content/course';
import { ROADMAP, coverage, topicsOf } from './roadmap.widgets';

const COURSE = await Promise.all(CHAPTERS.map((c) => c.load()));

describe('course roadmap', () => {
  it('links every covered topic to a real slide', () => {
    const broken = ROADMAP.flatMap((m) =>
      topicsOf([m])
        .filter((t) => t.goto)
        .filter((t) => {
          const target = COURSE.find((c) => c.id === t.goto!.chapter);
          return !target || (t.goto!.slide ?? 1) > target.slides.length;
        })
        .map((t) => `${m.id}: ${t.name} → ${JSON.stringify(t.goto)}`),
    );
    expect(broken).toEqual([]);
  });

  it('has no duplicate modules, and lists each topic only once', () => {
    expect(new Set(ROADMAP.map((m) => m.id)).size).toBe(ROADMAP.length);
    const names = topicsOf(ROADMAP).map((t) => t.name.toLowerCase());
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([]);
  });

  it('gives every module a few items, each with topics', () => {
    for (const m of ROADMAP) {
      expect(m.items.length, m.id).toBeGreaterThan(0);
      for (const it of m.items) expect(it.topics.length, `${m.id}: ${it.title}`).toBeGreaterThan(0);
    }
  });

  it('counts covered topics', () => {
    expect(coverage([{ name: 'a', goto: { chapter: 'x' } }, { name: 'b' }])).toEqual({
      done: 1,
      total: 2,
      pct: 50,
    });
  });
});
