export type Notice = { title: string; message: string; field?: string };

export const unconfirmed: Notice = {
  title: 'We couldn’t confirm delivery',
  message:
    'Keep this page open. Try sending again here with the same details so we can check the original submission.',
};

// A lost reply or a failed notification can follow a successful draft write.
export function artistReply(status: number, body: unknown): Notice | undefined {
  if (!body || typeof body !== 'object' || !('success' in body)) return unconfirmed;
  if (status === 200 && body.success === true) return;
  if (
    body.success !== false ||
    !('message' in body) ||
    typeof body.message !== 'string' ||
    !body.message.trim()
  )
    return unconfirmed;
  if (status === 409) return { title: 'Please check with Katie', message: body.message };
  if (status === 503) return { ...unconfirmed, message: body.message };
  if ([400, 403, 413].includes(status)) return { title: 'Profile not sent', message: body.message };
  return unconfirmed;
}
