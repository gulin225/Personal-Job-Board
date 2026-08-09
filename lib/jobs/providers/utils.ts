import { requireHttpsUrl } from '../validation';

export async function fetchProviderJson(url: string): Promise<Response> {
  const validatedUrl = requireHttpsUrl(url);
  if (!validatedUrl) throw new Error('Provider URL must use HTTPS');
  return fetch(validatedUrl, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
  });
}
