import { useRef, useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import {
  Button,
  Label,
  Text,
  TextInput,
  Textarea,
} from '@okshaun/components';
import { VStack } from '@styled-system/jsx';
import { css } from '@styled-system/css';
import type { RegistrationField } from '~/lib/sanity';
import { readWorkerReply } from '../../lib/worker-reply';

const WORKER_URL = import.meta.env.PROD
  ? 'https://mockingbird-worker.shaunrfox.workers.dev'
  : 'http://localhost:8787';

const TURNSTILE_SITE_KEY =
  import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA';

const hiddenStyle = css({
  position: 'absolute',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  whiteSpace: 'nowrap',
  border: 'none',
  padding: '0',
  margin: '0',
  width: '1',
  height: '1',
});

type Status = 'idle' | 'submitting' | 'success' | 'error';
type Answers = Record<string, string | boolean>;

/**
 * One form definition on the program, rendered for whichever date the
 * visitor is looking at. The event identity travels as an id, and the
 * Worker looks the event up itself — the browser never asserts what event
 * this is.
 */
export function RegistrationForm({
  eventId,
  fields,
}: {
  eventId: string;
  fields: RegistrationField[];
}) {
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');
  const [turnstileError, setTurnstileError] = useState('');
  const turnstileRef = useRef<TurnstileInstance>(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = useForm<Answers & { honeypot?: string; turnstileToken?: string }>();

  const onSubmit: SubmitHandler<Answers> = async (values) => {
    setStatus('submitting');
    setMessage('');
    setTurnstileError('');
    const { honeypot, turnstileToken, ...answers } = values as Answers & {
      honeypot?: string;
      turnstileToken?: string;
    };
    let res: Response;
    try {
      res = await fetch(`${WORKER_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, answers, honeypot, turnstileToken }),
      });
    } catch {
      setStatus('error');
      setMessage('Could not reach the server. Please try again.');
      turnstileRef.current?.reset();
      return;
    }

    // Show the Worker's own words: "Sorry, this event is full.", a closed
    // event, or an error beside the field it is about. A reply that is not
    // JSON (a gateway error page) gets the general message.
    const body: unknown = await res.json().catch(() => null);
    const reply = readWorkerReply(body, fields.map((f) => f.name));
    turnstileRef.current?.reset();
    if (reply.ok) {
      setStatus('success');
      setMessage(reply.message);
      reset();
      return;
    }
    setStatus('error');
    setMessage(reply.message);
    setTurnstileError(reply.turnstileError ?? '');
    Object.entries(reply.fieldErrors).forEach(([name, text], i) => {
      setError(name, { type: 'server', message: text }, { shouldFocus: i === 0 });
    });
  };

  if (status === 'success') {
    return <Text>{message}</Text>;
  }

  return (
    // handleSubmit is called on submit, not during render: onSubmit uses the
    // Turnstile ref, and refs are read only outside render.
    <form onSubmit={(e) => handleSubmit(onSubmit)(e)}>
      <VStack alignItems="stretch" gap="16">
        {fields.map((f) => {
          const rules = f.required ? { required: `${f.label} is required` } : {};
          const err = errors[f.name as keyof typeof errors];
          return (
            <VStack key={f._key} alignItems="stretch" gap="4">
              <Label htmlFor={f.name}>
                {f.label}
                {f.required ? ' *' : ''}
              </Label>

              {f.type === 'textarea' ? (
                <Textarea id={f.name} error={!!err} {...register(f.name, rules)} />
              ) : f.type === 'checkbox' ? (
                <input id={f.name} type="checkbox" {...register(f.name)} />
              ) : f.type === 'select' ? (
                <select id={f.name} {...register(f.name, rules)}>
                  <option value="">Choose one…</option>
                  {(f.options ?? []).map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <TextInput
                  id={f.name}
                  error={!!err}
                  type={f.type === 'email' ? 'email' : f.type === 'phone' ? 'tel' : 'text'}
                  {...register(f.name, rules)}
                />
              )}

              {err ? <Text color="text.danger">{String(err.message)}</Text> : null}
            </VStack>
          );
        })}

        {/* Bots fill this; people never see it. */}
        <div className={hiddenStyle} aria-hidden="true">
          <label htmlFor="reg-honeypot">Leave this empty</label>
          <input id="reg-honeypot" tabIndex={-1} autoComplete="off" {...register('honeypot')} />
        </div>

        <Turnstile
          ref={turnstileRef}
          siteKey={TURNSTILE_SITE_KEY}
          onSuccess={(token) => setValue('turnstileToken', token)}
        />
        {turnstileError ? (
          <Text color="text.danger" role="alert">
            {turnstileError}
          </Text>
        ) : null}

        <Button type="submit" disabled={status === 'submitting'}>
          {status === 'submitting' ? 'Sending…' : 'Sign up'}
        </Button>

        {status === 'error' && message ? (
          <Text color="text.danger" role="alert">
            {message}
          </Text>
        ) : null}
      </VStack>
    </form>
  );
}
