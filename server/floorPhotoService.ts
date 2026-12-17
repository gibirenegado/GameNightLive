import fs from 'fs';
import path from 'path';
import type { Request, Response } from 'express';

interface ManifestEntry {
  url: string;
  title: string;
  answer: string;
  categoryType: string;
}

const MANIFEST_PATH = path.resolve(process.cwd(), 'server', 'floorPhotoManifest.json');
const CACHE_DIR = path.resolve(process.cwd(), 'data', 'floor-photo-cache');

const ALLOWED_HOSTS = new Set([
  'upload.wikimedia.org',
  'thumb.wikimedia.org',
  'commons.wikimedia.org',
  'en.wikipedia.org',
]);

let manifestCache: Record<string, ManifestEntry> | null = null;
const inFlightDownloads = new Map<string, Promise<{ buffer: Buffer; contentType: string } | null>>();

function loadManifest(): Record<string, ManifestEntry> {
  if (manifestCache) return manifestCache;
  try {
    const raw = fs.readFileSync(MANIFEST_PATH, 'utf8');
    manifestCache = JSON.parse(raw) as Record<string, ManifestEntry>;
    return manifestCache;
  } catch {
    manifestCache = {};
    return manifestCache;
  }
}

function ensureCacheDir() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function isAllowedWikiUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && ALLOWED_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

async function fetchAndCachePhoto(
  key: string,
  targetUrl: string
): Promise<{ buffer: Buffer; contentType: string } | null> {
  if (!isAllowedWikiUrl(targetUrl)) return null;

  ensureCacheDir();
  const dataPath = path.join(CACHE_DIR, `${key}.bin`);
  const metaPath = path.join(CACHE_DIR, `${key}.json`);

  if (fs.existsSync(dataPath) && fs.existsSync(metaPath)) {
    try {
      const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8')) as { contentType?: string };
      const buffer = fs.readFileSync(dataPath);
      if (buffer.length > 0 && meta.contentType) {
        return { buffer, contentType: meta.contentType };
      }
    } catch {
      // Fall through to re-fetch if cache file is corrupted
    }
  }

  const existingPromise = inFlightDownloads.get(key);
  if (existingPromise) {
    return existingPromise;
  }

  const downloadPromise = (async () => {
    try {
      const response = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'StagePulseApp/1.0 (https://stagepulse.local)',
          Accept: 'image/webp,image/jpeg,image/png,image/*;q=0.8',
        },
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) return null;

      const contentType = (response.headers.get('content-type') || '').split(';')[0].trim();
      if (!contentType.startsWith('image/') || contentType.includes('svg')) {
        return null;
      }

      const arrayBuf = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      if (buffer.byteLength === 0) return null;

      ensureCacheDir();
      fs.writeFileSync(dataPath, buffer);
      fs.writeFileSync(metaPath, JSON.stringify({ contentType, cachedAt: Date.now() }), 'utf8');
      return { buffer, contentType };
    } catch {
      return null;
    } finally {
      inFlightDownloads.delete(key);
    }
  })();

  inFlightDownloads.set(key, downloadPromise);
  return downloadPromise;
}

export async function handleFloorPhotoRequest(req: Request, res: Response) {
  const rawKey = typeof req.query.key === 'string' ? req.query.key.trim().toLowerCase() : '';
  if (!/^[a-z0-9_-]{2,80}$/.test(rawKey)) {
    return res.status(400).json({ error: 'Invalid photo key' });
  }

  const manifest = loadManifest();
  const entry = manifest[rawKey];
  if (!entry || !entry.url) {
    return res.status(404).json({ error: 'Photo key not found in manifest' });
  }

  const result = await fetchAndCachePhoto(rawKey, entry.url);
  if (!result) {
    return res.status(502).json({ error: 'Unable to retrieve remote photo' });
  }

  res.setHeader('Content-Type', result.contentType);
  res.setHeader('Cache-Control', 'public, max-age=604800, stale-while-revalidate=86400');
  return res.status(200).send(result.buffer);
}
