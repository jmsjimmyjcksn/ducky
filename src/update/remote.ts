import { VERSION_CONFIG_URL, VERSION_FETCH_TIMEOUT_MS, type RemoteVersionConfig } from './config';
import { parseRemoteVersionConfig } from './policy';

type FetchLike = (url: string, init?: { signal?: AbortSignal }) => Promise<{
  ok: boolean;
  status: number;
  json: () => Promise<unknown>;
}>;

/**
 * Load the remote version policy. Network errors, non-200 responses, timeouts,
 * and unreadable JSON all return null so launch fails open.
 */
export async function fetchVersionConfig(
  fetcher: FetchLike = fetch,
  timeoutMs = VERSION_FETCH_TIMEOUT_MS,
  url = VERSION_CONFIG_URL,
): Promise<RemoteVersionConfig | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher(url, { signal: controller.signal });
    if (!response.ok || response.status !== 200) {
      return null;
    }
    return parseRemoteVersionConfig(await response.json());
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
