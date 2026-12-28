import assert from 'node:assert/strict';
import test from 'node:test';
import { extractYouTubeVideoId, parseSongEmbed } from './songEmbed.ts';

test('parses Spotify track and intl URLs into dark embed player URLs', () => {
  const track = parseSongEmbed('https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT?si=abc123');
  assert.ok(track);
  assert.equal(track.provider, 'spotify');
  assert.equal(
    track.embedUrl,
    'https://open.spotify.com/embed/track/4cOdK2wGLETKBW3PvgPWqT?utm_source=generator&theme=0'
  );

  const intl = parseSongEmbed('https://open.spotify.com/intl-en/playlist/37i9dQZF1DXcBWIGoYBM5M');
  assert.ok(intl);
  assert.equal(intl.provider, 'spotify');
  assert.equal(
    intl.embedUrl,
    'https://open.spotify.com/embed/playlist/37i9dQZF1DXcBWIGoYBM5M?utm_source=generator&theme=0'
  );
});

test('parses YouTube watch, youtu.be, shorts, embed, and music links with optional autoplay and loop', () => {
  const watch = parseSongEmbed('https://www.youtube.com/watch?v=68GO810RAEk');
  assert.ok(watch);
  assert.equal(watch.provider, 'youtube');
  assert.equal(
    watch.embedUrl,
    'https://www.youtube.com/embed/68GO810RAEk?playsinline=1&rel=0&modestbranding=1&loop=1&playlist=68GO810RAEk'
  );

  const auto = parseSongEmbed('https://www.youtube.com/embed/68GO810RAEk?si=XJrh4iyLADxvMMu2', {
    autoplay: true,
  });
  assert.ok(auto);
  assert.equal(auto.provider, 'youtube');
  assert.equal(
    auto.embedUrl,
    'https://www.youtube.com/embed/68GO810RAEk?autoplay=1&playsinline=1&rel=0&modestbranding=1&loop=1&playlist=68GO810RAEk'
  );

  const shortLink = parseSongEmbed('https://youtu.be/dQw4w9WgXcQ?t=15');
  assert.ok(shortLink);
  assert.equal(shortLink.provider, 'youtube');
  assert.equal(
    shortLink.embedUrl,
    'https://www.youtube.com/embed/dQw4w9WgXcQ?playsinline=1&rel=0&modestbranding=1&loop=1&playlist=dQw4w9WgXcQ'
  );

  const music = parseSongEmbed('https://music.youtube.com/watch?v=dQw4w9WgXcQ');
  assert.ok(music);
  assert.equal(music.provider, 'youtube');

  const shorts = parseSongEmbed('https://www.youtube.com/shorts/dQw4w9WgXcQ');
  assert.ok(shorts);
  assert.equal(shorts.provider, 'youtube');
});

test('parses Apple Music album + track links into embed URLs', () => {
  const apple = parseSongEmbed('https://music.apple.com/us/album/lover/1468058165?i=1468058171');
  assert.ok(apple);
  assert.equal(apple.provider, 'apple-music');
  assert.equal(apple.embedUrl, 'https://embed.music.apple.com/us/album/1468058165?i=1468058171');
});

test('falls back to external link for unknown HTTPS services and rejects unsafe schemes or spoofed hosts', () => {
  const other = parseSongEmbed('https://soundcloud.com/artist/our-song');
  assert.ok(other);
  assert.equal(other.provider, 'link');
  assert.equal(other.embedUrl, null);

  const spoof = parseSongEmbed('https://evil-spotify.com/track/4cOdK2wGLETKBW3PvgPWqT');
  assert.ok(spoof);
  assert.equal(spoof.provider, 'link');
  assert.equal(spoof.embedUrl, null);

  assert.equal(parseSongEmbed('javascript:alert(1)'), null);
  assert.equal(parseSongEmbed('data:text/html,<script>alert(1)</script>'), null);
  assert.equal(parseSongEmbed(''), null);
});

test('extractYouTubeVideoId handles pasted iframe tags and rejects non-YouTube URLs', () => {
  const iframe =
    '<iframe width="560" height="315" src="https://www.youtube.com/embed/68GO810RAEk?si=XJrh4iyLADxvMMu2" title="YouTube video player"></iframe>';
  assert.equal(extractYouTubeVideoId(iframe), '68GO810RAEk');
  assert.equal(extractYouTubeVideoId('https://www.youtube.com/watch?v=68GO810RAEk'), '68GO810RAEk');
  assert.equal(extractYouTubeVideoId('https://open.spotify.com/track/4cOdK2wGLETKBW3PvgPWqT'), null);
});
