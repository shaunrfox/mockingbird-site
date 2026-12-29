import { useEffect, useRef, useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { Button, Label, Text, TextInput, Textarea } from '@okshaun/components';
import { VStack } from '@styled-system/jsx';
import { css } from '@styled-system/css';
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

interface Values {
  full_name: string;
  email: string;
  message: string;
  honeypot?: string;
  turnstileToken?: string;
}

/** The fields the Worker checks. An error for one of these sits beside it. */
const FIELD_NAMES = ['full_name', 'email', 'message'] as const;

/**
 * The contact form on a program page: a question, or "tell me when it meets next". The program travels as
 * an id. The Worker looks the program up itself and emails its leaders, so
 * their addresses never reach the browser.
 */
export function InterestForm({ programId, programName }: { programId: string; programName: string }) {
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
    setFocus,
    formState: { errors },
  } = useForm<Values>();

  // The form opens when someone asks for it, so put them in the first field.
  useEffect(() => {
    setFocus('full_name');
  }, [setFocus]);

  const onSubmit: SubmitHandler<Values> = async ({ honeypot, turnstileToken, ...answers }) => {
    setStatus('submitting');
    setMessage('');
    setTurnstileError('');
    let res: Response;
    try {
      res = await fetch(`${WORKER_URL}/interest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ programId, answers, honeypot, turnstileToken }),
      });
    } catch {
      setStatus('error');
      setMessage('Could not reach the server. Please try again.');
      turnstileRef.current?.reset();
      return;
    }

    // Show the Worker's own words. A reply that is not JSON (a gateway
    // error page) gets the general message.
    const body: unknown = await res.json().catch(() => null);
    const reply = readWorkerReply(
      body,
      FIELD_NAMES,
      `Thanks. We got your note about ${programName}, and we'll write back.`
    );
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
      setError(name as (typeof FIELD_NAMES)[number], { type: 'server', message: text }, { shouldFocus: i === 0 });
    });
  };

  if (status === 'success') {
    return (
      <Text as="p" role="status">
        {message}
      </Text>
    );
  }

  return (
    // handleSubmit is called on submit, not during render: onSubmit uses the
    // Turnstile ref, and refs are read only outside render.
    <form onSubmit={(e) => handleSubmit(onSubmit)(e)} aria-label={`Ask about ${programName}`}>
      <VStack alignItems="stretch" gap="16">
        <Text as="p">
          {`Ask a question about ${programName}, or tell us you'd like to know when it meets next. We'll write back.`}
        </Text>

        <VStack alignItems="stretch" gap="4">
          <Label htmlFor="interest-full_name">Your name *</Label>
          <TextInput
            id="interest-full_name"
            type="text"
            autoComplete="name"
            error={!!errors.full_name}
            {...register('full_name', { required: 'Your name is required' })}
          />
          {errors.full_name ? <Text color="text.danger">{String(errors.full_name.message)}</Text> : null}
        </VStack>

        <VStack alignItems="stretch" gap="4">
          <Label htmlFor="interest-email">Email address *</Label>
          <TextInput
            id="interest-email"
            type="email"
            autoComplete="email"
            error={!!errors.email}
            {...register('email', { required: 'Email address is required' })}
          />
          {errors.email ? <Text color="text.danger">{String(errors.email.message)}</Text> : null}
        </VStack>

        <VStack alignItems="stretch" gap="4">
          <Label htmlFor="interest-message">Message</Label>
          <Textarea
            id="interest-message"
            rows={4}
            error={!!errors.message}
            {...register('message')}
          />
          {errors.message ? <Text color="text.danger">{String(errors.message.message)}</Text> : null}
        </VStack>

        {/* Bots fill this; people never see it. */}
        <div className={hiddenStyle} aria-hidden="true">
          <label htmlFor="interest-honeypot">Leave this empty</label>
          <input id="interest-honeypot" tabIndex={-1} autoComplete="off" {...register('honeypot')} />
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
          {status === 'submitting' ? 'Sending…' : 'Send'}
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
