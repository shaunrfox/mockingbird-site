import { webUrl } from './workRules.ts';

// Accept common ways of typing a website. The Worker and Studio still receive HTTPS only.
export function artistUrl(input: string) {
  const address = input.trim().replace(/^https?:\/\//i, '');
  const url = 'https://' + address;
  return webUrl(url) ? url : undefined;
}
