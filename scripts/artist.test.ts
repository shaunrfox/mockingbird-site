import { test } from 'node:test';
import assert from 'node:assert/strict';
import { artistReply, unconfirmed } from '../src/lib/artist-reply.ts';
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
