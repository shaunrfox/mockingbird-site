// Never substitute a testing key in a production build.
const key = import.meta.env.VITE_TURNSTILE_SITE_KEY;
export const turnstileKey = import.meta.env.PROD
  ? key && !/^[123]x0{10}/.test(key)
    ? key
    : ''
  : key || '1x00000000000000000000AA';
