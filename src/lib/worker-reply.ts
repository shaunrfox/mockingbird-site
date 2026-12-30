/**
 * Reads the signup Worker's answer to a form post. The Worker answers
 * { success, message?, errors? }. `errors` maps a field name (or
 * "turnstile") to a message for that field.
 *
 * It has no imports, so the tests can run it on plain Node.
 */

export const FALLBACK_ERROR = 'Something went wrong. Please try again.';

export type WorkerReply =
  | { ok: true; message: string }
  | {
      ok: false;
      /** Shown under the form. Empty when every error sits beside its field. */
      message: string;
      /** Errors for fields on this form, by field name. */
      fieldErrors: Record<string, string>;
      /** An error about the "verify you are human" check. */
      turnstileError?: string;
    };

/**
 * `fieldNames` are the names of the fields on the form. An error for a name
 * that is not on the form has nowhere to sit, so it joins the message.
 */
export function readWorkerReply(
  body: unknown,
  fieldNames: readonly string[],
  successMessage = "You're signed up."
): WorkerReply {
  const reply = (typeof body === 'object' && body !== null ? body : {}) as {
    success?: unknown;
    message?: unknown;
    errors?: unknown;
  };
  const message = typeof reply.message === 'string' ? reply.message.trim() : '';

  if (reply.success === true) return { ok: true, message: message || successMessage };

  const fieldErrors: Record<string, string> = {};
  const loose: string[] = [];
  let turnstileError: string | undefined;
  const errors =
    typeof reply.errors === 'object' && reply.errors !== null
      ? Object.entries(reply.errors as Record<string, unknown>)
      : [];
  for (const [name, value] of errors) {
    if (typeof value !== 'string' || !value.trim()) continue;
    if (name === 'turnstile') turnstileError = value;
    else if (fieldNames.includes(name)) fieldErrors[name] = value;
    else loose.push(value);
  }

  const placed = Object.keys(fieldErrors).length > 0 || turnstileError !== undefined;
  const shown = message || loose.join(' ') || (placed ? '' : FALLBACK_ERROR);
  return { ok: false, message: shown, fieldErrors, turnstileError };
}
