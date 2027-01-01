import { test } from 'node:test';
import assert from 'node:assert/strict';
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
