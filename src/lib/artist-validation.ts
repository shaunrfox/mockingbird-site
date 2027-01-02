import { artistUrl } from './artist-url.ts';
import { platform, webUrl, type Kind } from './workRules.ts';

export type Problems = Record<string, { label: string; message: string }>;
export const yearPattern = '[1-9][0-9]{3}';
const yearFormat = new RegExp('^' + yearPattern + '$');

export function imageProblem(file: File) {
  if (!file.size || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type))
    return 'Choose a JPEG, PNG or WebP image.';
  if (file.size > 5 * 1024 ** 2) return 'Choose an image no larger than 5 MB.';
}

// Keep the browser checks in step with the intake Worker. Use stable field names so
// corrections, including those in repeated pieces, point to the exact control.
export function validateArtist(
  data: FormData,
  links: string[],
  works: string[],
  testing: boolean,
  imageErrors: WeakMap<File, string> = new WeakMap()
) {
  const errors: Problems = {};
  function report(name: string, label: string, message: string) {
    errors[name] = { label, message };
  }
  const value = (key: string) => String(data.get(key) ?? '').trim();
  const name = value('name');
  const email = value('email');
  const bio = value('bio');
  const mediums = data.getAll('mediums');
  if (!name) report('name', 'Name', 'Enter the name you want on your profile.');
  if (
    !/^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@[a-z0-9.-]+\.[a-z]{2,63}$/i.test(email) ||
    email.split('@')[0].length > 64 ||
    !webUrl('https://' + email.split('@')[1])
  )
    report('email', 'Email', 'Enter an email address like name@example.com.');
  if (!bio) report('bio', 'Short bio', 'Add a short bio.');
  else if (bio.split(/\s+/).length > 150)
    report('bio', 'Short bio', 'Shorten your bio to 150 words or fewer.');
  if (!mediums.length) report('mediums', 'Mediums', 'Choose at least one medium.');

  const images: [string, File][] = [];
  let total = 0;
  function image(field: string, key: string, label: string, required: boolean) {
    const file = data.get(field);
    if (!(file instanceof File) || !file.name) {
      if (required) report(field, label, 'Select an image to upload.');
      return;
    }
    const problem = imageProblem(file) ?? imageErrors.get(file);
    if (problem) return report(field, label, problem);
    total += file.size;
    if (total > 15 * 1024 ** 2)
      report(
        field,
        label,
        'The images together exceed 15 MB. Use a smaller image or remove a piece.'
      );
    images.push([key, file]);
  }
  image('headshot', 'headshot', 'Your photo', true);
  const profileLinks = links.map((id, index) => {
    const label = value(id + 'label');
    const url = artistUrl(value(id + 'url'));
    const prefix = 'Link ' + (index + 1);
    if (!label) report(id + 'label', prefix + ' label', 'Add a label like Website or Instagram.');
    if (!url)
      report(id + 'url', prefix + ' · Web address', 'Enter a web address like example.com.');
    return { label, url };
  });

  const pieces = works.map((id, index) => {
    const piece = 'Piece ' + (index + 1) + ' · ';
    const kind = value(id + 'kind') as Kind;
    const title = value(id + 'title');
    const excerpt = value(id + 'excerpt');
    const year = value(id + 'year');
    const address = value(id + 'url');
    const url = address ? artistUrl(address) : '';
    if (kind !== 'image' && !title)
      report(id + 'title', piece + 'Title', 'Enter a title for this piece.');
    if (kind !== 'writing')
      image(
        id + 'file',
        'work' + index,
        piece + (kind === 'music' ? 'Cover image' : kind === 'video' ? 'Video still' : 'Image'),
        kind !== 'music'
      );
    if (kind === 'writing') {
      if (!excerpt || excerpt.split(/\s+/).length > 200)
        report(
          id + 'excerpt',
          piece + 'Poem or excerpt',
          'Enter a poem or excerpt of 200 words or fewer.'
        );
      if (address && !url)
        report(
          id + 'url',
          piece + 'Publication link',
          'Enter a web address like example.com/story.'
        );
    }
    if ((kind === 'music' || kind === 'video') && !platform(kind, url ?? ''))
      report(
        id + 'url',
        piece + (kind === 'music' ? 'Music link' : 'Video link'),
        kind === 'music'
          ? 'Link to a track or album on Bandcamp, Spotify, SoundCloud or YouTube.'
          : 'Link to a specific video on YouTube or Vimeo.'
      );
    if (year && !yearFormat.test(year))
      report(id + 'year', piece + 'Year', 'Enter four digits, like 2025, or leave this blank.');
    return {
      kind,
      title,
      url,
      medium: value(id + 'medium'),
      credit: value(id + 'credit'),
      publication: value(id + 'publication'),
      role: value(id + 'role'),
      year,
      excerpt,
    };
  });
  const consent = data.has('consent');
  if (!consent)
    report(
      'consent',
      testing ? 'Test submission' : 'Permission to publish',
      testing
        ? 'Check the box to save an unpublished test profile.'
        : 'Check the box if you agree to publication.'
    );
  return {
    errors,
    images,
    profile: { name, email, bio, mediums, consent, links: profileLinks, works: pieces },
  };
}
