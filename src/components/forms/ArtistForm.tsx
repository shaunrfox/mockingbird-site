import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button, Heading, Text, TextInput, Textarea } from '@okshaun/components';
import { Turnstile } from '@marsidev/react-turnstile';
import { css } from '@styled-system/css';
import { Flex, Grid } from '@styled-system/jsx';
import { artistReply, unconfirmed, type Notice } from '../../lib/artist-reply';
import { turnstileKey } from '../../lib/turnstile';
import { artistUrl } from '../../lib/artist-url';
import { checkWork, type Kind } from '../../lib/workRules';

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
        data-field={title}
        name={name}
        size="lg"
        type={type === 'url' ? 'text' : type}
        inputMode={type === 'url' ? 'url' : undefined}
        autoCapitalize={type === 'url' ? 'none' : undefined}
        spellCheck={type === 'url' ? false : undefined}
        required={!optional}
        maxLength={max}
        autoComplete={name === 'name' || type === 'email' ? name : 'off'}
        placeholder={type === 'url' ? 'example.com' : undefined}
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
        data-field={title}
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
        data-field={title}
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
  const testing = invite.startsWith('test_');
  const [links, setLinks] = useState<string[]>([]);
  const [works, setWorks] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'verifying' | 'sending' | 'done'>('idle');
  const [notice, setNotice] = useState<Notice>();
  const requestId = useRef('');
  const pending = useRef<FormData | null>(null);
  const busy = status === 'verifying' || status === 'sending';

  function focus(id: string) {
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }

  // The result may be several screens away when submitting with Enter.
  useEffect(() => {
    if (!notice && status === 'idle') return;
    const result = document.getElementById(status === 'done' ? 'thanks' : 'artist-feedback');
    result?.focus({ preventScroll: true });
    result?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [notice, status]);

  function invalid(message: string, field?: string) {
    setNotice({ title: 'Profile not sent', message, field });
  }

  function clearGroupError(id: string) {
    if (notice?.field?.startsWith(id)) setNotice(undefined);
  }

  function verificationFailed() {
    if (!pending.current) return;
    pending.current = null;
    setStatus('idle');
    invalid(
      'Cloudflare couldn’t verify your browser. Your entries are still here. Check your connection, allow challenges.cloudflare.com in your browser, then try sending again.'
    );
  }

  useEffect(() => {
    if (status !== 'verifying') return;
    // A blocked script may never call the widget's error callback.
    const timeout = window.setTimeout(verificationFailed, 30000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || pending.current) return;
    const form = event.currentTarget;
    const problem = form.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      'input:invalid, textarea:invalid'
    );
    if (problem) {
      const index = works.findIndex((id) => problem.name.startsWith(id));
      const piece = index < 0 ? '' : 'Piece ' + (index + 1) + ' · ';
      const field = problem.dataset.field || 'Profile';
      const message =
        problem.name === 'consent'
          ? testing
            ? 'Check the box to save an unpublished test profile.'
            : 'Check the permission box if you agree to publication.'
          : piece + field + ' — ' + problem.validationMessage;
      return invalid(message, problem.name);
    }
    const data = new FormData(form);
    const value = (key: string) => String(data.get(key) ?? '').trim();
    const selected = data.getAll('mediums');
    if (!selected.length) return invalid('Choose at least one medium.', 'mediums');
    if (!value('name')) return invalid('Enter your name.', 'name');
    if (!value('bio')) return invalid('Add a short bio.', 'bio');
    if (value('bio').split(/\s+/).length > 150)
      return invalid('Keep your bio to 150 words.', 'bio');
    let field: string | undefined;
    const body = new FormData();
    let size = 0;
    function attach(name: string, key: string) {
      field = name;
      const file = data.get(name);
      if (!(file instanceof File) || !file.size) return false;
      if (
        file.size > 5 * 1024 ** 2 ||
        !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
      )
        throw new Error(
          (key === 'headshot' ? 'Your photo' : 'Piece ' + (Number(key.slice(4)) + 1)) +
            ' — choose a JPEG, PNG or WebP up to 5 MB.'
        );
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
        links: links.map((id, i) => {
          field = id + 'url';
          const url = artistUrl(value(field));
          if (!url) throw new Error('Link ' + (i + 1) + ' needs a web address like example.com.');
          return { label: value(id + 'label'), url };
        }),
        works: works.map((id, i) => {
          field = id + 'url';
          const address = value(field);
          const url = address ? artistUrl(address) : '';
          if (url === undefined)
            throw new Error('Piece ' + (i + 1) + ' needs a valid web address.');
          const piece = {
            kind: value(id + 'kind') as Kind,
            title: value(id + 'title'),
            url,
            medium: value(id + 'medium'),
            credit: value(id + 'credit'),
            publication: value(id + 'publication'),
            role: value(id + 'role'),
            year: value(id + 'year'),
            excerpt: value(id + 'excerpt'),
          };
          const hasImage = attach(id + 'file', 'work' + i);
          field =
            id +
            (piece.kind !== 'image' && !piece.title
              ? 'title'
              : piece.kind === 'writing' &&
                  (!piece.excerpt || piece.excerpt.split(/\s+/).length > 200)
                ? 'excerpt'
                : 'url');
          const result = checkWork({
            ...piece,
            image: hasImage ? { asset: { _ref: 'pending' } } : undefined,
          });
          if (result !== true) throw new Error(`Piece ${i + 1}. ${result}`);
          field = id + 'year';
          if (piece.year && !/^[1-9]\d{3}$/.test(piece.year))
            throw new Error('Piece ' + (i + 1) + ' — use four digits for the year.');
          return piece;
        }),
      };
      field = undefined;
      if (size > 15 * 1024 ** 2) throw new Error('Keep all images together under 15 MB.');
      body.append('profile', JSON.stringify(profile));
    } catch (e) {
      return invalid((e as Error).message, field);
    }
    // Get a fresh, single-use token only after the artist presses Send.
    pending.current = body;
    setNotice(undefined);
    setStatus('verifying');
  }

  async function send(token: string) {
    const body = pending.current;
    if (!body) return;
    pending.current = null;
    setStatus('sending');
    try {
      requestId.current ||= crypto.randomUUID();
      const response = await fetch(endpoint, {
        method: 'POST',
        signal: AbortSignal.timeout(120000),
        headers: {
          Authorization: 'Bearer ' + invite,
          'X-Turnstile': token,
          'Idempotency-Key': requestId.current,
        },
        body,
        referrerPolicy: 'no-referrer',
        redirect: 'error',
      });
      const issue = artistReply(response.status, await response.json());
      if (!issue) {
        setStatus('done');
        return;
      }
      setNotice(issue);
    } catch {
      setNotice(unconfirmed);
    }
    setStatus('idle');
  }

  if (status === 'done')
    return (
      <div tabIndex={-1} id="thanks" role="status">
        <Heading>{testing ? 'Test profile received' : 'Profile received'}</Heading>
        <Text>
          {testing
            ? 'Both emails went to the test inbox. Your profile is an unpublished test draft.'
            : 'We sent you a confirmation email. Katie will review your profile before it goes live. Reply to that email with any changes.'}
        </Text>
      </div>
    );

  return (
    <>
      {testing ? (
        <div
          className={css({ bg: 'bg.neutral', p: '16', borderRadius: '8', textStyle: 'sans.md' })}
        >
          <strong>Test invitation</strong>
          <p>
            Both emails go only to the test inbox. Katie won’t be notified. This creates an
            unpublished draft and a test entry in the register. Use images you can share publicly.
          </p>
        </div>
      ) : (
        <Text>
          Tell us about yourself and share up to six pieces of work. Katie will review your profile
          before it appears in the artist directory.
        </Text>
      )}
      <form
        className={group}
        noValidate
        onSubmit={submit}
        onChange={(event) => {
          const target = event.target as HTMLInputElement | HTMLSelectElement;
          if (target instanceof HTMLSelectElement) clearGroupError(target.id);
          else if (target.name === notice?.field) setNotice(undefined);
        }}
      >
        <fieldset disabled={busy} className={group}>
          <Grid gridTemplateColumns={two} gap="20">
            <Field name="name" title="Name as it should appear" max={100} />
            <Field name="email" title="Email (kept private)" max={254} type="email" />
          </Grid>
          <Writing name="bio" title="Short bio" words={150} max={2500} />
          <fieldset>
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
              {mediums.map((m) => (
                <label key={m._id} className={check}>
                  <input type="checkbox" name="mediums" value={m._id} />
                  {m.name}
                </label>
              ))}
            </Grid>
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
                  clearGroupError(id);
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
                clearGroupError(id);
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
              <input name="consent" type="checkbox" required />
              {testing
                ? 'Save this test profile without permission to publish.'
                : 'I give Mockingbird Arts permission to publish my profile, including my photo, bio, links and work.'}
            </label>
          </div>
        </fieldset>
        {status === 'verifying' && (
          <div inert>
            <Turnstile
              id="artist-verification"
              siteKey={turnstileKey}
              options={{ size: 'invisible', action: 'artist', retry: 'never' }}
              onSuccess={send}
              onExpire={verificationFailed}
              onError={verificationFailed}
              onTimeout={verificationFailed}
              onUnsupported={verificationFailed}
            />
          </div>
        )}
        {(notice || busy) && (
          <div
            id="artist-feedback"
            tabIndex={-1}
            role={notice ? 'alert' : 'status'}
            className={css({
              bg: 'bg.neutral',
              borderRadius: '8',
              p: '16',
              display: 'grid',
              gap: '6',
              textStyle: 'sans.md',
              color: 'text',
              scrollMarginTop: '80',
            })}
          >
            {notice ? (
              <>
                <strong className={css({ color: 'text.danger' })}>{notice.title}</strong>
                <p>{notice.message}</p>
                {notice.field && (
                  <button
                    type="button"
                    className={secondary}
                    onClick={(event) => {
                      const target = event.currentTarget.form?.querySelector<HTMLElement>(
                        '[name="' + CSS.escape(notice.field!) + '"]'
                      );
                      target?.focus({ preventScroll: true });
                      target?.scrollIntoView({ block: 'center', behavior: 'instant' });
                    }}
                  >
                    Go to field
                  </button>
                )}
              </>
            ) : status === 'verifying' ? (
              'Verifying your browser…'
            ) : (
              'Sending your profile and images. Keep this page open…'
            )}
          </div>
        )}
        <Button type="submit" variant="primary" size="lg" width="fit" disabled={busy}>
          {busy ? 'Please wait…' : testing ? 'Send test profile' : 'Send profile for review'}
        </Button>
      </form>
    </>
  );
}
