import { useRef, useState, type FormEvent } from 'react';
import { Button, Heading, Text, TextInput, Textarea } from '@okshaun/components';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { css } from '@styled-system/css';
import { Flex, Grid } from '@styled-system/jsx';
import { turnstileKey } from '../../lib/turnstile';
import { checkWork, webUrl, type Kind } from '../../lib/workRules';

const endpoint = import.meta.env.PROD
  ? 'https://mockingbird-worker.shaunrfox.workers.dev/artists/join'
  : 'http://localhost:8787/artists/join';
const label = css({
  display: 'flex',
  flexDirection: 'column',
  gap: '6',
  color: 'text',
  textStyle: 'sans.md',
  minWidth: '0',
});
const group = css({
  display: 'grid',
  gap: '20',
  minWidth: '0',
  width: 'full',
  '& fieldset': { border: 'none', p: '0', m: '0', minWidth: '0' },
  '& legend': { p: '0' },
  '& input[type=checkbox]': {
    width: '16',
    height: '16',
    flexShrink: '0',
    m: '0',
    cursor: 'pointer',
  },
});
const section = css({
  borderTopWidth: '1',
  borderTopStyle: 'solid',
  borderColor: 'border',
  pt: '24',
});
const secondary = css({
  textStyle: 'sans.md',
  color: 'text',
  cursor: 'pointer',
  textDecoration: 'underline',
  textUnderlineOffset: '[4px]',
  minHeight: '40',
  justifySelf: 'start',
  bg: 'transparent',
  border: 'none',
  p: '0',
  _focusVisible: {
    outlineColor: 'border.focused',
    outlineStyle: 'solid',
    outlineWidth: '2',
    outlineOffset: '2',
  },
  _hover: { textDecorationThickness: '[2px]' },
});
const control = css({
  minWidth: '0',
  width: 'full',
  bg: 'surface',
  borderColor: 'border',
  borderWidth: '1',
  borderStyle: 'solid',
  borderRadius: '8',
  px: '12',
  py: '10',
  color: 'text',
  textStyle: 'sans.md',
  cursor: 'pointer',
  _focusVisible: {
    outlineColor: 'border.focused',
    outlineStyle: 'solid',
    outlineWidth: '2',
    outlineOffset: '2',
  },
  '&::file-selector-button': {
    cursor: 'pointer',
    marginRight: '12',
    fontWeight: 'bold',
    color: 'text',
    bg: 'transparent',
    border: 'none',
    p: '0',
    textDecoration: 'underline',
    textUnderlineOffset: '[3px]',
  },
});
const check = css({
  display: 'flex',
  gap: '8',
  alignItems: 'baseline',
  textStyle: 'sans.md',
  color: 'text',
  cursor: 'pointer',
  py: '4',
});
const two = { base: '1fr', sm: '[repeat(2,minmax(0,1fr))]' } as const;

function Field({
  name,
  title,
  max,
  optional,
  type = 'text',
}: {
  name: string;
  title: string;
  max: number;
  optional?: boolean;
  type?: 'url' | 'text' | 'email';
}) {
  return (
    <label className={label}>
      {title}
      <TextInput
        name={name}
        size="lg"
        type={type}
        required={!optional}
        maxLength={max}
        autoComplete={name === 'name' || type === 'email' ? name : 'off'}
        placeholder={type === 'url' ? 'https://' : undefined}
      />
    </label>
  );
}

function Photo({ name, title, optional }: { name: string; title: string; optional?: boolean }) {
  const portrait = name === 'headshot';
  return (
    <div className={label}>
      <label htmlFor={name}>{title}</label>
      {portrait && (
        <p id="photo-description">
          Upload a photo of yourself, preferably in your studio, creative space, or alongside your
          work. A simple headshot is fine too.
        </p>
      )}
      <input
        id={name}
        className={control}
        type="file"
        name={name}
        aria-describedby={portrait ? 'photo-description photo-limit' : undefined}
        required={!optional}
        accept="image/jpeg,image/png,image/webp"
      />
      {portrait && (
        <Text as="span" id="photo-limit" size="14" color="text.subtlest">
          One JPEG, PNG or WebP up to 5 MB and 24 megapixels.
        </Text>
      )}
    </div>
  );
}

function Writing({
  name,
  title,
  max,
  words,
}: {
  name: string;
  title: string;
  max: number;
  words: number;
}) {
  const [count, setCount] = useState(0);
  return (
    <label className={label}>
      {title}
      <Textarea
        name={name}
        size="lg"
        rows={6}
        required
        maxLength={max}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
          setCount(e.target.value.match(/\S+/g)?.length ?? 0)
        }
      />
      <Text as="span" size="14" color={count > words ? 'text.danger' : 'text.subtlest'}>
        {count} of {words} words
      </Text>
    </label>
  );
}

function Piece({ id, number, remove }: { id: string; number: number; remove: () => void }) {
  const [kind, setKind] = useState<Kind>('image');
  return (
    <div
      className={css({
        minWidth: '0',
        borderWidth: '1',
        borderStyle: 'solid',
        borderColor: 'border',
        borderRadius: '12',
        overflow: 'hidden',
      })}
    >
      <Flex
        alignItems="center"
        justifyContent="space-between"
        bg="bg.neutral"
        px={{ base: '16', sm: '24' }}
        py="6"
      >
        <h3 id={id + 'label'} className={css({ fontSize: '20' })}>
          Piece {number}
        </h3>
        <button
          className={secondary}
          type="button"
          onClick={remove}
          aria-label={'Remove piece ' + number}
        >
          Remove
        </button>
      </Flex>
      <div className={css({ p: { base: '16', sm: '24' } })}>
        <fieldset className={group} aria-labelledby={id + 'label'}>
          <Grid gridTemplateColumns={{ base: '1fr', sm: '[minmax(0,1fr) minmax(0,2fr)]' }} gap="16">
            <label className={label}>
              Work type
              <select
                className={control}
                name={id + 'kind'}
                id={id}
                value={kind}
                onChange={(e) => setKind(e.target.value as Kind)}
              >
                <option value="image">Image</option>
                <option value="music">Music</option>
                <option value="video">Video</option>
                <option value="writing">Writing</option>
              </select>
            </label>
            <Field
              name={id + 'title'}
              title={kind === 'image' ? 'Title (optional)' : 'Title'}
              max={160}
              optional={kind === 'image'}
            />
          </Grid>
          <div className={group} key={kind}>
            {kind !== 'writing' && (
              <Photo
                name={id + 'file'}
                optional={kind === 'music'}
                title={
                  kind === 'music'
                    ? 'Cover image (optional)'
                    : kind === 'video'
                      ? 'Video still'
                      : 'Image'
                }
              />
            )}
            {kind === 'image' && (
              <>
                <Field name={id + 'medium'} title="Materials (optional)" max={160} optional />
                <Field name={id + 'credit'} title="Photo credit (optional)" max={120} optional />
              </>
            )}
            {kind === 'writing' && (
              <>
                <Writing name={id + 'excerpt'} title="Poem or excerpt" max={4000} words={200} />
                <Field
                  name={id + 'publication'}
                  title="Published in (optional)"
                  max={160}
                  optional
                />
              </>
            )}
            {kind !== 'image' && (
              <Field
                name={id + 'url'}
                type="url"
                max={2048}
                optional={kind === 'writing'}
                title={
                  kind === 'music'
                    ? 'Bandcamp, Spotify, SoundCloud or YouTube link'
                    : kind === 'video'
                      ? 'YouTube or Vimeo link'
                      : 'Publication link (optional)'
                }
              />
            )}
            {kind === 'video' && (
              <Field name={id + 'role'} title="Your role (optional)" max={100} optional />
            )}
            {kind !== 'writing' && (
              <Field name={id + 'year'} title="Year (optional)" max={4} optional />
            )}
          </div>
        </fieldset>
      </div>
    </div>
  );
}

type Props = { invite: string; mediums: { _id: string; name: string }[] };

export function ArtistForm({ invite, mediums }: Props) {
  const [links, setLinks] = useState<string[]>([]);
  const [works, setWorks] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'busy' | 'done'>('idle');
  const [error, setError] = useState('');
  const [mediumError, setMediumError] = useState(false);
  const [token, setToken] = useState('');
  const widget = useRef<TurnstileInstance>(null);
  const requestId = useRef('');
  const busy = status === 'busy';
  function focus(id: string) {
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const selected = data.getAll('mediums');
    if (!selected.length) {
      focus('first-medium');
      setMediumError(true);
      return;
    }
    if (value('bio').split(/\s+/).length > 150) return setError('Keep your bio to 150 words.');
    const body = new FormData();
    let size = 0;
    function attach(name: string, key: string) {
      const file = data.get(name);
      if (!(file instanceof File) || !file.size) return false;
      if (
        file.size > 5 * 1024 ** 2 ||
        !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      )
        throw new Error('Choose a JPEG, PNG or WebP up to 5 MB per image.');
      size += file.size;
      body.append(key, file, 'image');
      return true;
    }
    try {
      if (!attach('headshot', 'headshot')) throw new Error('Add your photo.');
      const profile = {
        name: value('name'),
        email: value('email'),
        bio: value('bio'),
        mediums: selected,
        consent: data.has('consent'),
        links: links.map((id) => {
          const url = value(id + 'url');
          if (!webUrl(url)) throw new Error('Use a full HTTPS address for each link.');
          return { label: value(id + 'label'), url };
        }),
        works: works.map((id, i) => {
          const piece = {
            kind: value(id + 'kind') as Kind,
            title: value(id + 'title'),
            url: value(id + 'url'),
            medium: value(id + 'medium'),
            credit: value(id + 'credit'),
            publication: value(id + 'publication'),
            role: value(id + 'role'),
            year: value(id + 'year'),
            excerpt: value(id + 'excerpt'),
          };
          const hasImage = attach(id + 'file', 'work' + i);
          const result = checkWork({
            ...piece,
            image: hasImage ? { asset: { _ref: 'pending' } } : undefined,
          });
          if (result !== true) throw new Error(`Piece ${i + 1}. ${result}`);
          if (piece.year && !/^[1-9]\d{3}$/.test(piece.year))
            throw new Error('Use four digits for the year.');
          return piece;
        }),
      };
      if (size > 15 * 1024 ** 2) throw new Error('Keep all images together under 15 MB.');
      body.append('profile', JSON.stringify(profile));
    } catch (e) {
      return setError((e as Error).message);
    }
    if (!token) return setError('Please wait for verification and try again.');
    requestId.current ||= crypto.randomUUID();
    setStatus('busy');
    setError('');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + invite,
          'X-Turnstile': token,
          'Idempotency-Key': requestId.current,
        },
        body,
        referrerPolicy: 'no-referrer',
        redirect: 'error',
      });
      const result = await response.json();
      if (response.ok && result.success === true) {
        setStatus('done');
        focus('thanks');
        return;
      }
      setError(result.message || 'Please retry with the same details.');
    } catch {
      setError('We couldn’t confirm receipt. Keep this page open and retry with the same details.');
    }
    setStatus('idle');
    setToken('');
    widget.current?.reset();
  }

  if (status === 'done')
    return (
      <div tabIndex={-1} id="thanks" role="status">
        <Heading>Thank you!</Heading>
        <Text>
          Katie will review your profile before it goes live. Reply to your confirmation email with
          any changes.
        </Text>
      </div>
    );

  return (
    <>
      <Text>
        Tell us about yourself and share up to six pieces of work. Katie will review your profile
        before it appears in the artist directory.
      </Text>
      <form
        className={group}
        onSubmit={submit}
        onChange={() => {
          if (error) setError('');
        }}
      >
        <fieldset disabled={busy} className={group}>
          <Grid gridTemplateColumns={two} gap="20">
            <Field name="name" title="Name as it should appear" max={100} />
            <Field name="email" title="Email (kept private)" max={254} type="email" />
          </Grid>
          <Writing name="bio" title="Short bio" words={150} max={2500} />
          <fieldset
            aria-describedby={mediumError ? 'medium-error' : undefined}
            onChange={() => setMediumError(false)}
          >
            <legend className={label}>Mediums · Choose all that apply</legend>
            <Grid
              gridTemplateColumns={{
                base: '[repeat(auto-fit,minmax(140px,1fr))]',
                md: '[repeat(4,minmax(0,1fr))]',
              }}
              columnGap="12"
              rowGap="4"
              mt="8"
            >
              {mediums.map((m, i) => (
                <label key={m._id} className={check}>
                  <input
                    id={i === 0 ? 'first-medium' : undefined}
                    type="checkbox"
                    name="mediums"
                    value={m._id}
                  />
                  {m.name}
                </label>
              ))}
            </Grid>
            {mediumError && (
              <Text id="medium-error" role="alert" color="text.danger">
                Choose at least one medium.
              </Text>
            )}
          </fieldset>
          <Photo name="headshot" title="Your photo" />
          <div className={section}>
            <Heading as="h2" level="h3">
              Links
            </Heading>
            <Text>Optional · Up to four websites or social profiles</Text>
          </div>
          {links.map((id, i) => (
            <div className={group} key={id} id={id} tabIndex={-1}>
              <Grid gridTemplateColumns={two} gap="16">
                <Field name={id + 'label'} title={`Link ${i + 1} label`} max={60} />
                <Field name={id + 'url'} title="Web address" type="url" max={2048} />
              </Grid>
              <button
                type="button"
                className={secondary}
                onClick={() => {
                  setLinks(links.filter((x) => x !== id));
                  focus('add-link');
                }}
              >
                Remove link {i + 1}
              </button>
            </div>
          ))}
          {links.length < 4 && (
            <button
              type="button"
              id="add-link"
              className={secondary}
              onClick={() => {
                const id = crypto.randomUUID();
                setLinks([...links, id]);
                focus(id);
              }}
            >
              + Add a link
            </button>
          )}
          <div className={section}>
            <Heading as="h2" level="h3">
              Work
            </Heading>
            <Text>
              Optional · Share images, music, video or writing. For music and video, link to a
              hosted piece.
            </Text>
            <p className={css({ mt: '8', textStyle: 'sans.sm', color: 'text.subtlest' })}>
              JPEG, PNG or WebP up to 5 MB and 24 megapixels per image. The 15 MB total includes
              your photo.
            </p>
          </div>
          {works.map((id, i) => (
            <Piece
              key={id}
              id={id}
              number={i + 1}
              remove={() => {
                setWorks(works.filter((x) => x !== id));
                focus('add-work');
              }}
            />
          ))}
          {works.length < 6 && (
            <button
              type="button"
              id="add-work"
              className={secondary}
              onClick={() => {
                const id = crypto.randomUUID();
                setWorks([...works, id]);
                focus(id);
              }}
            >
              + Add a piece
            </button>
          )}
          <div className={section}>
            <label className={check}>
              <input name="consent" type="checkbox" required />I give Mockingbird Arts permission to
              publish my profile, including my photo, bio, links and work.
            </label>
          </div>
        </fieldset>
        <div inert>
          <Turnstile
            ref={widget}
            siteKey={turnstileKey}
            options={{ size: 'invisible', action: 'artist' }}
            onSuccess={setToken}
            onExpire={() => setToken('')}
            onError={() => {
              setToken('');
              setError('Verification failed. Please try again.');
            }}
          />
        </div>
        {error && (
          <Text role="alert" color="text.danger">
            {error}
          </Text>
        )}
        <Button type="submit" variant="primary" size="lg" width="fit" disabled={busy}>
          {busy ? 'Sending…' : 'Send profile for review'}
        </Button>
      </form>
    </>
  );
}
