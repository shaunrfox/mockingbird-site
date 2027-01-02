import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateArtist } from '../src/lib/artist-validation.ts';

function valid() {
  const data = new FormData();
  data.set('name', 'Example Artist');
  data.set('email', 'artist+test@example.org');
  data.set('bio', 'A short bio.');
  data.append('mediums', 'film');
  data.set('headshot', new File(['photo'], 'photo.jpg', { type: 'image/jpeg' }));
  data.set('consent', 'on');
  return data;
}

test('returns all missing fields in form order, including test consent', () => {
  const { errors } = validateArtist(new FormData(), [], [], true);
  assert.deepEqual(Object.keys(errors), ['name', 'email', 'bio', 'mediums', 'headshot', 'consent']);
  assert.match(errors.consent.message, /unpublished test/);
});

test('identifies field and piece for each error and updates after removing a piece', () => {
  const data = valid();
  data.set('name', '   ');
  data.set('email', 'artist@local');
  data.set('bio', 'one '.repeat(151));
  data.set('linkurl', 'bad website');
  data.set('akind', 'video');
  data.set('aurl', 'not-vimeo.example.org/123');
  data.set('ayear', 'year');
  data.set('bkind', 'writing');
  data.set('btitle', 'Story');
  data.set('bexcerpt', 'word '.repeat(201));
  data.set('burl', 'ftp://example.com');
  const { errors } = validateArtist(data, ['link'], ['a', 'b'], false);
  assert.deepEqual(Object.keys(errors), [
    'name',
    'email',
    'bio',
    'linklabel',
    'linkurl',
    'atitle',
    'afile',
    'aurl',
    'ayear',
    'bexcerpt',
    'burl',
  ]);
  assert.equal(errors.ayear.label, 'Piece 1 · Year');
  assert.equal(errors.burl.label, 'Piece 2 · Publication link');
  assert.equal(
    validateArtist(data, [], ['b'], false).errors.burl.label,
    'Piece 1 · Publication link'
  );
});

test('a year is optional, otherwise it must match the Worker four-digit rule', () => {
  const data = valid();
  data.set('pkind', 'music');
  data.set('ptitle', 'Track');
  data.set('purl', 'soundcloud.com/artist/track');
  for (const year of ['year', '2e03', '0000', '0999', '202', '-123', '20255']) {
    data.set('pyear', year);
    assert.match(validateArtist(data, [], ['p'], false).errors.pyear.message, /four digits/);
  }
  for (const year of ['', '2025']) {
    data.set('pyear', year);
    const { errors, profile } = validateArtist(data, [], ['p'], false);
    assert.deepEqual(errors, {});
    assert.equal(profile.works[0].year, year);
    assert.equal(profile.works[0].url, 'https://soundcloud.com/artist/track');
  }
});

test('keeps bare websites, optional images and publication links valid', () => {
  const data = valid();
  data.set('xurl', 'example.org/art');
  data.set('xlabel', 'Website');
  data.set('pkind', 'writing');
  data.set('ptitle', 'Day');
  data.set('pexcerpt', 'A new day');
  const { errors, profile, images } = validateArtist(data, ['x'], ['p'], false);
  assert.deepEqual(errors, {});
  assert.equal(profile.links[0].url, 'https://example.org/art');
  assert.equal(images.length, 1);
});

test('checks files individually and together before verification', () => {
  const data = valid();
  const img = (mb: number) =>
    new File([new Uint8Array(mb * 1024 ** 2)], 'sample.jpg', { type: 'image/jpeg' });
  data.set('headshot', img(6));
  data.set('afile', new File(['bad'], 'image.gif', { type: 'image/gif' }));
  for (const id of ['a', 'b', 'c']) data.set(id + 'kind', 'image');
  const issues = () => validateArtist(data, [], ['a', 'b', 'c'], false).errors;
  assert.match(issues().headshot.message, /5 MB/);
  assert.match(issues().afile.message, /JPEG/);
  for (const key of ['headshot', 'afile', 'bfile', 'cfile']) data.set(key, img(4));
  assert.deepEqual(Object.keys(issues()), ['cfile']);
  assert.match(issues().cfile.message, /15 MB/);
  data.set('afile', img(3));
  assert.deepEqual(issues(), {});
});
