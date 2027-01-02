import { test } from 'node:test';
import assert from 'node:assert/strict';
import { artistReply, unconfirmed } from '../src/lib/artist-reply.ts';
import { artistUrl } from '../src/lib/artist-url.ts';
import { platform, webUrl } from '../src/lib/workRules.ts';

test('labels supported platforms and constrains video hosts', () => {
  for (const [host, label] of Object.entries({
    'music.youtube.com': 'YouTube',
    'youtu.be': 'YouTube',
    'artist.bandcamp.com': 'Bandcamp',
    'open.spotify.com': 'Spotify',
    'on.soundcloud.com': 'SoundCloud',
  }))
    assert.equal(platform('music', 'https://' + host + '/track'), label);
  assert.equal(platform('video', 'https://player.vimeo.com/video/1'), 'Vimeo');
  assert.equal(platform('video', 'https://soundcloud.com/track'), undefined);
  assert.equal(platform('music', 'https://bandcamp.com.attacker.org/a'), undefined);
});

test('rejects malformed or unsafe external URLs', () => {
  for (const url of [
    'javascript:alert(1)',
    'https://127.0.0.1',
    'https://bad..org',
    'https://example.org@evil.org',
    'https://example.org:444/a',
    'http://example.org',
    'https://example.org\\@site.com/',
    'https://example.org/\n',
    'https:///youtube.com/a',
  ])
    assert.equal(webUrl(url), undefined);
});

test('only a confirmed intake shows the profile receipt', () => {
  assert.equal(artistReply(200, { success: true }), undefined);
  for (const body of [undefined, null, {}, { success: 'true' }, { success: false, message: 12 }])
    assert.deepEqual(artistReply(200, body), unconfirmed);
  assert.deepEqual(artistReply(503, { success: true }), unconfirmed);
});

test('distinguish rejection, uncertain delivery and conflict on a retry', () => {
  const body = { success: false, message: 'Next action' };
  for (const status of [400, 403, 413])
    assert.deepEqual(artistReply(status, body), {
      title: 'Profile not sent',
      message: body.message,
    });
  assert.deepEqual(artistReply(503, body), { ...unconfirmed, message: body.message });
  assert.deepEqual(artistReply(409, body), {
    title: 'Please check with Katie',
    message: body.message,
  });
});

test('artist links accept bare domains and preserve paths, queries and fragments', () => {
  for (const [typed, saved] of [
    ['example.com', 'https://example.com'],
    [' www.example.com ', 'https://www.example.com'],
    ['HTTP://example.com/Art?year=2025#One', 'https://example.com/Art?year=2025#One'],
    ['https://sub.example.org/a%20b', 'https://sub.example.org/a%20b'],
  ])
    assert.equal(artistUrl(typed), saved);
  assert.equal(platform('video', artistUrl('youtu.be/AbC')!), 'YouTube');
  assert.equal(platform('music', artistUrl('artist.bandcamp.com/track/a')!), 'Bandcamp');
  assert.equal(platform('video', artistUrl('youtube.com.example.org/watch')!), undefined);
});

test('adding HTTPS never makes malformed artist input a usable link', () => {
  for (const typed of [
    '',
    '  ',
    'hello',
    'https://',
    'bad..org',
    'some site.org',
    'example.com@evil.org',
    'javascript:alert(1)',
    'mailto:user@example.org',
    'ftp://example.org',
    '//example.org',
    'https:///example.org',
    '127.0.0.1',
    'example.org:444',
    'example.org/' + 'a'.repeat(2040),
  ])
    assert.equal(artistUrl(typed), undefined, typed);
});
