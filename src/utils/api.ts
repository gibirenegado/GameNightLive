const RAW_API_URL = (import.meta.env.VITE_API_URL as string | undefined) || '';

export function getApiBaseUrl(): string {
  return RAW_API_URL.replace(/\/+$/, '');
}

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const base = getApiBaseUrl();
  return base ? `${base}${normalizedPath}` : normalizedPath;
}

export function resolveAssetOrApiUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/api/')) {
    return apiUrl(trimmed);
  }
  return trimmed;
}

export function getWebSocketUrl(): string {
  const base = getApiBaseUrl();
  if (base) {
    const parsed = new URL(base);
    const protocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${protocol}//${parsed.host}/ws`;
  }
  const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${window.location.host}/ws`;
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const targetUrl = apiUrl(path);
  let response: Response;
  try {
    response = await fetch(targetUrl, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    });
  } catch {
    const base = getApiBaseUrl();
    throw new Error(
      base
        ? `Unable to reach the game server at ${base}. If it is waking up on Render, wait a few seconds and retry, or check CORS_ORIGIN.`
        : 'Unable to reach the game server. Please check your connection and try again.'
    );
  }

  const contentType = response.headers.get('content-type') || '';

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    if (contentType.includes('application/json')) {
      try {
        const payload = (await response.json()) as { error?: string; message?: string };
        message = payload.error || payload.message || message;
      } catch {
        // ignore malformed json
      }
    }
    throw new Error(message);
  }

  if (!contentType.includes('application/json')) {
    const base = getApiBaseUrl();
    throw new Error(
      base
        ? `Expected JSON from ${base}, received ${contentType || 'HTML'}. Verify your Render backend is running.`
        : 'No backend API configured for this frontend. Set VITE_API_URL to your Render server URL in Vercel and redeploy.'
    );
  }

  return (await response.json()) as T;
}
