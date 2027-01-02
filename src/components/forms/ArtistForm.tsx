import { createContext, useContext, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button, Heading, Text, TextInput, Textarea } from '@okshaun/components';
import { Turnstile } from '@marsidev/react-turnstile';
import { css } from '@styled-system/css';
import { Flex, Grid } from '@styled-system/jsx';
import { artistReply, unconfirmed, type Notice } from '../../lib/artist-reply';
import { turnstileKey } from '../../lib/turnstile';
import {
  imageProblem,
  validateArtist,
  yearPattern,
  type Problems,
} from '../../lib/artist-validation';
import type { Kind } from '../../lib/workRules';

const worker = import.meta.env.PROD
  ? 'https://mockingbird-worker.shaunrfox.workers.dev'
  : 'http://localhost:8787';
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
  '& input[type=file][aria-invalid=true]': { borderColor: 'border.danger' },
  '& input[type=checkbox][aria-invalid=true]': {
    outlineWidth: '2',
    outlineStyle: 'solid',
    outlineColor: 'border.danger',
    outlineOffset: '2',
  },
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

const FieldErrors = createContext<Problems>({});

function attributes(name: string, error: boolean, hint?: string) {
  return {
    'aria-invalid': error || undefined,
    'aria-describedby': [hint, error && name + '-error'].filter(Boolean).join(' ') || undefined,
  };
}

function FieldError({ name }: { name: string }) {
  const issue = useContext(FieldErrors)[name];
  if (!issue) return null;
  return (
    <span
      id={name + '-error'}
      className={css({ color: 'text.danger', textStyle: 'sans.sm', display: 'block' })}
      aria-live="polite"
    >
      {issue.message}
    </span>
  );
}

function focusField(form: HTMLFormElement, name: string) {
  const target = form.querySelector<HTMLElement>('[name="' + CSS.escape(name) + '"]');
  target?.focus({ preventScroll: true });
  target?.scrollIntoView({ block: 'center', behavior: 'instant' });
}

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
  type?: 'url' | 'text' | 'email' | 'year';
}) {
  const error = !!useContext(FieldErrors)[name];
  const year = type === 'year';
  return (
    <div className={label}>
      <label htmlFor={name}>{title}</label>
      <TextInput
        id={name}
        name={name}
        size="lg"
        error={error}
        {...attributes(name, error, year && !error ? name + '-hint' : undefined)}
        type={type === 'email' ? 'email' : 'text'}
        inputMode={
          year ? 'numeric' : type === 'url' ? 'url' : type === 'email' ? 'email' : undefined
        }
        pattern={year ? yearPattern : undefined}
        autoCapitalize={type !== 'text' ? 'none' : undefined}
        spellCheck={type !== 'text' ? false : undefined}
        required={!optional}
        maxLength={max}
        autoComplete={name === 'name' || type === 'email' ? name : 'off'}
        placeholder={
          type === 'url'
            ? 'example.com'
            : year
              ? 'YYYY'
              : type === 'email'
                ? 'name@example.com'
                : undefined
        }
      />
      {year && !error && (
        <Text as="span" id={name + '-hint'} size="14" color="text.subtlest">
          Four digits, like 2025.
        </Text>
      )}
      <FieldError name={name} />
    </div>
  );
}

function Photo({ name, title, optional }: { name: string; title: string; optional?: boolean }) {
  const error = !!useContext(FieldErrors)[name];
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
        {...attributes(name, error, portrait ? 'photo-description photo-limit' : undefined)}
        required={!optional}
        accept="image/jpeg,image/png,image/webp"
      />
      <FieldError name={name} />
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
  const error = !!useContext(FieldErrors)[name];
  return (
    <div className={label}>
      <label htmlFor={name}>{title}</label>
      <Textarea
        id={name}
        error={error}
        {...attributes(name, error, name + '-count')}
        name={name}
        size="lg"
        rows={6}
        required
        maxLength={max}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
          setCount(e.target.value.match(/\S+/g)?.length ?? 0)
        }
      />
      <FieldError name={name} />
      <Text
        id={name + '-count'}
        as="span"
        size="14"
        color={count > words ? 'text.danger' : 'text.subtlest'}
      >
        {count} of {words} words
      </Text>
    </div>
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
              <Field name={id + 'year'} title="Year (optional)" type="year" max={4} optional />
            )}
          </div>
        </fieldset>
      </div>
    </div>
  );
}

async function startSession(key: string) {
  try {
    const response = await fetch(worker + '/artists/start', {
      method: 'POST',
      headers: { 'Idempotency-Key': key },
      signal: AbortSignal.timeout(10000),
      referrerPolicy: 'no-referrer',
      redirect: 'error',
    });
    if (response.ok) return await response.text();
  } catch {
    // A temporary network error while opening the form can be retried on Send.
  }
  return '';
}

type Props = { invite: string; mediums: { _id: string; name: string }[] };

export function ArtistForm({ invite, mediums }: Props) {
  const testing = invite.startsWith('test_');
  const [receipt, setReceipt] = useState({ name: '', email: '' });
  const [links, setLinks] = useState<string[]>([]);
  const [works, setWorks] = useState<string[]>([]);
  const [status, setStatus] = useState<'idle' | 'checking' | 'verifying' | 'sending' | 'done'>(
    'idle'
  );
  const [errors, setErrors] = useState<Problems>({});
  const [showSummary, setShowSummary] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const imageErrors = useRef(new WeakMap<File, string>());
  const checks = useRef(new Map<string, Promise<void>>());
  const [notice, setNotice] = useState<Notice>();
  const requestId = useRef('');
  const session = useRef<{ started: number; stamp: Promise<string> } | null>(null);
  const pending = useRef<{ body: FormData; stamp: string } | null>(null);

  function getSession() {
    requestId.current ||= crypto.randomUUID();
    if (!session.current || Date.now() - session.current.started > 23 * 3600_000) {
      session.current = { started: Date.now(), stamp: startSession(requestId.current) };
    }
    return session.current.stamp;
  }

  useEffect(() => {
    void getSession();
  }, []);

  const busy = status === 'checking' || status === 'verifying' || status === 'sending';

  function focus(id: string) {
    requestAnimationFrame(() => document.getElementById(id)?.focus());
  }

  // The result may be several screens away when submitting with Enter.
  useEffect(() => {
    if (status === 'checking' || (!notice && status === 'idle')) return;
    const result = document.getElementById(status === 'done' ? 'thanks' : 'artist-feedback');
    result?.focus({ preventScroll: true });
    result?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [notice, status]);

  // Validate only visited controls until Send. Recheck all existing errors on
  // edits because image totals and field labels depend on other controls.
  function refresh(name: string) {
    const form = formRef.current;
    if (!form || busy) return;
    const next = validateArtist(
      new FormData(form),
      links,
      works,
      testing,
      imageErrors.current
    ).errors;
    setErrors((previous) =>
      Object.fromEntries(
        Object.entries(next).filter(([key]) => {
          const file = form.elements.namedItem(key);
          return (
            key === name ||
            previous[key] ||
            (file instanceof HTMLInputElement && file.files?.length)
          );
        })
      )
    );
  }

  function checkPhoto(input: HTMLInputElement) {
    const file = input.files?.[0];
    const name = input.name;
    checks.current.delete(name);
    if (!file || imageProblem(file)) return;
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    const check = image
      .decode()
      .then(() => {
        if (image.naturalWidth * image.naturalHeight > 24000000)
          imageErrors.current.set(file, 'Choose an image of 24 megapixels or less.');
      })
      .catch(() => {
        imageErrors.current.set(
          file,
          'This image could not be read. Try another JPEG, PNG or WebP.'
        );
      })
      .finally(() => {
        URL.revokeObjectURL(url);
        if (checks.current.get(name) !== check) return;
        checks.current.delete(name);
        if (
          input.isConnected &&
          input.files?.[0] === file &&
          !input.matches(':disabled') &&
          imageErrors.current.has(file)
        )
          refresh(name);
      });
    checks.current.set(name, check);
  }

  function clearGroupError(id: string) {
    checks.current.delete(id + 'file');
    setErrors((previous) =>
      Object.fromEntries(Object.entries(previous).filter(([key]) => !key.startsWith(id)))
    );
  }

  // Removing a piece can change the numbering and clear a combined size error.
  useEffect(() => {
    if (!formRef.current) return;
    const data = new FormData(formRef.current);
    const next = validateArtist(data, links, works, testing, imageErrors.current).errors;
    setErrors((previous) =>
      Object.fromEntries(Object.entries(next).filter(([key]) => previous[key]))
    );
  }, [links, works, testing]);

  function verificationFailed() {
    if (!pending.current) return;
    pending.current = null;
    setStatus('idle');
    setNotice({
      title: 'Profile not sent',
      message:
        'Cloudflare couldn’t verify your browser. Your entries are still here. Check your connection, allow challenges.cloudflare.com in your browser, then try sending again.',
    });
  }

  useEffect(() => {
    if (status !== 'verifying') return;
    // A blocked script may never call the widget's error callback.
    const timeout = window.setTimeout(verificationFailed, 30000);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || pending.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (checks.current.size) {
      setStatus('checking');
      await Promise.all(checks.current.values());
      if (!form.isConnected) return;
    }
    const {
      errors: issues,
      images,
      profile,
    } = validateArtist(data, links, works, testing, imageErrors.current);
    setErrors(issues);
    setNotice(undefined);
    const [first] = Object.keys(issues);
    if (first) {
      setStatus('idle');
      setShowSummary(true);
      requestAnimationFrame(() => focusField(form, first));
      return;
    }
    setShowSummary(false);
    setStatus('checking');
    let stamp = await getSession();
    if (!stamp) {
      session.current = null;
      stamp = await getSession();
    }
    if (!form.isConnected) return;
    if (!stamp) {
      session.current = null;
      setStatus('idle');
      setNotice({
        title: 'Profile not sent',
        message: 'We couldn’t connect to verify the form. Your entries are here. Try again shortly.',
      });
      return;
    }
    const body = new FormData();
    body.set('company', data.get('company') ?? '');
    for (const [key, file] of images) body.append(key, file, 'image');
    body.append('profile', JSON.stringify(profile));
    // Get a fresh, single-use token only after the artist presses Send.
    setReceipt({ name: profile.name, email: profile.email });
    pending.current = { body, stamp };
    setStatus('verifying');
  }

  async function send(token: string) {
    if (!pending.current) return;
    const { body, stamp } = pending.current;
    pending.current = null;
    setStatus('sending');
    try {
      const endpoint = invite ? '/artists/join' : '/artists/submit';
      const response = await fetch(worker + endpoint, {
        method: 'POST',
        signal: AbortSignal.timeout(120000),
        headers: {
          ...(invite ? { Authorization: 'Bearer ' + invite } : {}),
          'X-Turnstile': token,
          'X-Artist-Start': stamp,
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
      <section
        id="thanks"
        tabIndex={-1}
        role="status"
        aria-labelledby="receipt-title"
        className={css({
          display: 'flex',
          flexDir: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: '20',
          width: 'full',
          overflowWrap: 'anywhere',
          py: '12',
          '&:focus': { outline: 'none' },
        })}
      >
        <Flex
          alignItems="center"
          justifyContent="center"
          bg="brand.yellow"
          borderRadius="[50%]"
          width="64"
          height="64"
        >
          <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
            <path
              d="M6 18l8 8L30 10"
              fill="none"
              stroke="#292a2e"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Flex>
        <Heading as="h1" id="receipt-title">
          {testing ? 'Test profile received' : 'Profile received'}
        </Heading>
        <Text textStyle="body.lg" color="text">
          {testing ? (
            <>
              We saved <strong>{receipt.name}</strong> as an unpublished test draft.
            </>
          ) : (
            <>
              Thank you, <strong>{receipt.name}</strong>. We’ll review your profile before it
              appears in the artist directory.
            </>
          )}
        </Text>
        <Text color="text.subtlest">
          {testing ? (
            <>Both messages go only to the test inbox. No one else will receive an email.</>
          ) : (
            <>
              We’ll send a confirmation to <strong>{receipt.email}</strong>. Reply to that email if
              you’d like to make changes.
            </>
          )}
        </Text>
        <Text color="text">You can close this page now.</Text>
        <Button as={Link} to="/" variant="primary" size="lg" iconAfter="arrow-right">
          Back to Mockingbird Arts
        </Button>
      </section>
    );

  return (
    <>
      <Heading as="h1">Your artist profile</Heading>
      {testing ? (
        <div
          className={css({ bg: 'bg.neutral', p: '16', borderRadius: '8', textStyle: 'sans.md' })}
        >
          <strong>Test invitation</strong>
          <p>
            Both emails go only to the test inbox. This creates an unpublished draft and a test
            entry in the register. Use images you can share publicly.
          </p>
        </div>
      ) : (
        <Text>
          Tell us about yourself and share up to six pieces of work. We’ll review your profile
          before it appears in the artist directory.
        </Text>
      )}
      <FieldErrors.Provider value={errors}>
        <form
          ref={formRef}
          className={group}
          noValidate
          onSubmit={submit}
          onBlur={(event) => {
            const field = event.target;
            if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement))
              return;
            if (
              field.name === 'mediums' &&
              event.relatedTarget instanceof HTMLInputElement &&
              event.relatedTarget.name === 'mediums'
            )
              return;
            refresh(field.name);
          }}
          onChange={(event) => {
            const field = event.target;
            if (field instanceof HTMLSelectElement) {
              clearGroupError(field.id);
              return;
            }
            if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement))
              return;
            if (field instanceof HTMLInputElement && field.type === 'file') checkPhoto(field);
            if (
              field.type === 'file' ||
              field.type === 'checkbox' ||
              errors[field.name] ||
              (field.name.endsWith('year') && /[^0-9]|^0/.test(field.value)) ||
              (field instanceof HTMLTextAreaElement &&
                (field.value.match(/\S+/g)?.length ?? 0) > (field.name === 'bio' ? 150 : 200))
            )
              refresh(field.name);
          }}
        >
          <Text size="14" color="text.subtlest">
            Fields are required unless marked optional.
          </Text>
          <div
            aria-hidden="true"
            inert
            className={css({ position: 'absolute', width: '0', height: '0', overflow: 'hidden', clipPath: 'inset(50%)' })}
          >
            <label>
              Leave this field empty
              <input name="company" type="text" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <fieldset inert={busy} aria-busy={busy} className={group}>
            <Grid gridTemplateColumns={two} gap="20">
              <Field name="name" title="Name as it should appear" max={100} />
              <Field name="email" title="Email (kept private)" max={254} type="email" />
            </Grid>
            <Writing name="bio" title="Short bio" words={150} max={2500} />
            <fieldset {...attributes('mediums', !!errors.mediums)}>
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
                    <input
                      type="checkbox"
                      {...attributes('mediums', !!errors.mediums)}
                      name="mediums"
                      value={m._id}
                    />
                    {m.name}
                  </label>
                ))}
              </Grid>
              <FieldError name="mediums" />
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
                <input
                  name="consent"
                  {...attributes('consent', !!errors.consent)}
                  type="checkbox"
                  required
                />
                {testing
                  ? 'Save this test profile without permission to publish.'
                  : 'I give Mockingbird Arts permission to publish my profile, including my photo, bio, links and work.'}
              </label>
              <FieldError name="consent" />
            </div>
          </fieldset>
          {showSummary && Object.keys(errors).length > 0 && (
            <div
              role="alert"
              className={css({
                bg: 'bg.neutral',
                borderRadius: '8',
                p: '16',
                textStyle: 'sans.md',
                color: 'text',
              })}
            >
              <strong className={css({ color: 'text.danger' })}>
                Profile not sent · Check {Object.keys(errors).length}{' '}
                {Object.keys(errors).length === 1 ? 'field' : 'fields'}
              </strong>
              <ul className={css({ listStyle: 'none', p: '0', m: '0' })}>
                {Object.entries(errors).map(([name, issue]) => (
                  <li key={name}>
                    <button
                      type="button"
                      className={secondary}
                      onClick={(e) => focusField(e.currentTarget.form!, name)}
                    >
                      {issue.label}
                    </button>{' '}
                    <span className={css({ textStyle: 'sans.sm' })}>{issue.message}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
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
                </>
              ) : status === 'checking' ? (
                'Checking your profile…'
              ) : status === 'verifying' ? (
                'Verifying your browser…'
              ) : (
                <>
                  <strong>Uploading and saving your profile…</strong>
                  <progress
                    aria-label="Saving your profile"
                    className={css({ width: 'full', height: '8' })}
                  />
                  <p>You can close this page once you see your confirmation.</p>
                </>
              )}
            </div>
          )}
          <Button type="submit" variant="primary" size="lg" width="fit" disabled={busy}>
            {status === 'sending'
              ? 'Saving…'
              : busy
                ? 'Checking…'
                : testing
                  ? 'Send test profile'
                  : 'Send profile for review'}
          </Button>
        </form>
      </FieldErrors.Provider>
    </>
  );
}
