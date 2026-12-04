import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import ts from 'typescript';
async function loadModule(relative) {
  const source = await fs.readFile(new URL(relative, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } });
  return import(`data:text/javascript;base64,${Buffer.from(outputText).toString('base64')}`);
}
const seasons = await loadModule('../src/lib/playerSeasons.ts');
const gallery = await loadModule('../src/lib/galleryAlbums.ts');
const results = await loadModule('../src/data/clubResults.ts');
test('past rosters stay in 2025 and new admin selections round-trip by year and team', () => {
  assert.deepEqual(seasons.playerSquad('senior'), { team: 'senior', year: 2025 });
  for (const team of ['senior', 'development', 'touch']) {
    for (const year of [2025, 2026, 2027]) assert.deepEqual(seasons.playerSquad(seasons.seasonTeam(team, year)), { team, year });
  }
  assert.equal(seasons.playerSeasonLabel('senior:2026'), 'Dubai 7s Team · 2026');
  assert.throws(() => seasons.seasonTeam('unknown', 2026));
  assert.throws(() => seasons.seasonTeam('senior', NaN));
});
test('albums preserve every photo, captions, newest cover and legacy categories', () => {
  const photos = [
    { id: 'a', category: 'Dubai 7s 2026', caption: 'Champions', image_url: '/new.webp' },
    { id: 'b', category: 'training', caption: null, image_url: '/training.webp' },
    { id: 'c', category: 'Dubai 7s 2026', caption: 'Final', image_url: '/final.webp' },
  ];
  const albums = gallery.groupGalleryAlbums(photos);
  assert.equal(albums.length, 2);
  assert.equal(albums[0].title, 'Dubai 7s 2026');
  assert.deepEqual(albums[0].photos.map(photo => photo.id), ['a', 'c']);
  assert.equal(albums[0].photos[0].caption, 'Champions');
  assert.equal(albums[1].title, 'Training');
  assert.equal(albums.flatMap(album => album.photos).length, photos.length);
  assert.deepEqual(gallery.groupGalleryAlbums([]), []);
});
test('six supplied opponent logos map to the correct 2026 scores', async () => {
  const expected = { 'bowl-final': ['kerry', 21, 12], 'bowl-semi-final': ['dragons', 22, 10], 'bowl-quarter-final': ['mrfc', 24, 5], 'pool-riyadh': ['riyadh', 17, 26], 'pool-knights': ['knights', 0, 38], 'pool-bahrain': ['bahrain', 42, 0] };
  assert.equal(results.championshipResults.length, 7);
  for (const [slug, [logo, home, away]] of Object.entries(expected)) {
    const match = results.championshipResults.find(match => match.id === `dubai-7s-2026-${slug}`);
    assert.equal(match.home_score, home); assert.equal(match.away_score, away);
    assert.equal(match.away_team_logo, `/images/teams/${logo}.webp`);
    await fs.access(new URL(`../public${match.away_team_logo}`, import.meta.url));
  }
});
test('all seven replacement banners are shipped', async () => {
  for (let i = 1; i <= 7; i++) await fs.access(new URL(`../public/images/banners/slide-${i}.webp`, import.meta.url));
});
test('server albums merge with old gallery photos, apply renames and hide removed photos', () => {
  const old = [{ id: 'old', category: 'training', created_at: '2025-01-01T00:00:00Z' }];
  const catalogue = { photos: [{ id: 'new', category: 'Dubai 7s', created_at: '2026-12-01T00:00:00Z' }], hiddenIds: [], albumNames: { 'Dubai 7s': 'Champions 2026' } };
  const photos = gallery.mergeGalleryCatalogue(old, catalogue);
  assert.deepEqual(photos.map(photo => photo.id), ['new', 'old']);
  assert.equal(gallery.groupGalleryAlbums(photos)[0].title, 'Champions 2026');
  assert.equal(old[0].album_title, undefined);
  assert.deepEqual(gallery.mergeGalleryCatalogue(old, { ...catalogue, hiddenIds: ['old'] }).map(photo => photo.id), ['new']);
});
