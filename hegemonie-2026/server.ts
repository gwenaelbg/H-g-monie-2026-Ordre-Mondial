import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { ZipArchive } from 'archiver';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const PROJECT_ROOT = path.resolve(path.dirname(__filename));
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Authorized developer account (Firebase Google Auth verified email)
const DEVELOPER_EMAIL = (process.env.DEVELOPER_EMAIL || 'haruaiko98@gmail.com')
  .trim()
  .toLowerCase();

interface FirebaseAppletConfig {
  projectId?: string;
}

function loadAppVersion(): string {
  try {
    const pkgPath = path.resolve(PROJECT_ROOT, 'package.json');
    if (!pkgPath.startsWith(PROJECT_ROOT + path.sep)) return '3.7.0';
    const parsed = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { version?: unknown };
    return typeof parsed.version === 'string' && parsed.version.trim() ? parsed.version.trim() : '3.7.0';
  } catch {
    return '3.7.0';
  }
}

const APP_VERSION = loadAppVersion();

function loadFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(PROJECT_ROOT, 'firebase-applet-config.json');
    if (!configPath.startsWith(PROJECT_ROOT + path.sep)) return null;
    if (!fs.existsSync(configPath)) return null;
    const raw = fs.readFileSync(configPath, 'utf8');
    const parsed = JSON.parse(raw) as FirebaseAppletConfig;
    const projectId = typeof parsed.projectId === 'string' ? parsed.projectId.trim() : '';
    if (!projectId || projectId === 'remixed-project-id') return null;
    return projectId;
  } catch {
    return null;
  }
}

const FIREBASE_PROJECT_ID = loadFirebaseProjectId();

function getAdminAuth() {
  if (!FIREBASE_PROJECT_ID) return null;
  const adminApp = getApps().length
    ? getApp()
    : initializeApp({ projectId: FIREBASE_PROJECT_ID });
  return getAuth(adminApp);
}

interface VerifiedCaller {
  uid: string;
  email: string;
  emailVerified: boolean;
  isDeveloper: boolean;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+([A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+\.[A-Za-z0-9\-_]+)$/);
  return match ? match[1] : null;
}

async function verifyCaller(req: Request): Promise<VerifiedCaller | null> {
  const token = extractBearerToken(req);
  if (!token) return null;
  const adminAuth = getAdminAuth();
  if (!adminAuth) return null;
  try {
    // verifyIdToken without checkRevoked requires no IAM and works on all Firebase projects
    const decoded = await adminAuth.verifyIdToken(token);
    const email = typeof decoded.email === 'string' ? decoded.email.trim().toLowerCase() : '';
    const emailVerified = decoded.email_verified === true;
    const isDeveloper = Boolean(email && emailVerified && email === DEVELOPER_EMAIL);
    return {
      uid: decoded.uid,
      email,
      emailVerified,
      isDeveloper,
    };
  } catch {
    return null;
  }
}

interface AuthedRequest extends Request {
  verifiedCaller?: VerifiedCaller;
}

async function requireVerifiedDeveloper(
  req: AuthedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const caller = await verifyCaller(req);
  if (!caller) {
    res.status(401).json({
      error: 'Authentification requise. Connectez-vous avec votre compte Google développeur.',
    });
    return;
  }
  if (!caller.isDeveloper) {
    res.status(403).json({
      error: 'Accès refusé : cette fonction est strictement réservée au développeur du jeu.',
    });
    return;
  }
  req.verifiedCaller = caller;
  next();
}

// Strict allowlist of project files and directories included in the full game export
const EXPORT_ROOT_FILES: readonly string[] = [
  'index.html',
  'package.json',
  'tsconfig.json',
  'vite.config.ts',
  'metadata.json',
  'server.ts',
  'firestore.rules',
  'firebase-blueprint.json',
  'firebase-applet-config.json',
  '.gitignore',
  '.env.example',
];

const EXPORT_ROOT_DIRS: readonly string[] = ['src', 'public'];

const EXCLUDED_BASENAMES = new Set([
  'node_modules',
  'dist',
  '.git',
  '.aistudio',
  '.DS_Store',
  'Thumbs.db',
  '.env',
  '.env.local',
  '.env.development',
  '.env.production',
  '.env.test',
]);

const EXCLUDED_EXTENSIONS = new Set(['.log', '.pem', '.key', '.p12', '.pfx']);

function isSafeToExport(absPath: string, relPosix: string): boolean {
  const normalizedRootPrefix = PROJECT_ROOT + path.sep;
  if (!absPath.startsWith(normalizedRootPrefix)) return false;

  const segments = relPosix.split('/');
  for (const seg of segments) {
    if (!seg || seg === '.' || seg === '..') return false;
    if (EXCLUDED_BASENAMES.has(seg)) return false;
    if (seg.startsWith('.env') && seg !== '.env.example') return false;
  }

  const ext = path.extname(absPath).toLowerCase();
  if (EXCLUDED_EXTENSIONS.has(ext)) return false;
  return true;
}

function collectAllowlistedFiles(): Array<{ absPath: string; relPosix: string }> {
  const files: Array<{ absPath: string; relPosix: string }> = [];

  for (const rootFile of EXPORT_ROOT_FILES) {
    const absPath = path.resolve(PROJECT_ROOT, rootFile);
    if (!isSafeToExport(absPath, rootFile)) continue;
    try {
      const stat = fs.lstatSync(absPath);
      if (stat.isSymbolicLink() || !stat.isFile()) continue;
      files.push({ absPath, relPosix: rootFile });
    } catch {
      // Optional root file not present; skip cleanly
    }
  }

  const walkDir = (dirAbs: string, dirRelPosix: string) => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(dirAbs, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (EXCLUDED_BASENAMES.has(entry.name)) continue;
      const childAbs = path.resolve(dirAbs, entry.name);
      const childRel = `${dirRelPosix}/${entry.name}`;
      if (!isSafeToExport(childAbs, childRel)) continue;

      let stat: fs.Stats;
      try {
        stat = fs.lstatSync(childAbs);
      } catch {
        continue;
      }
      if (stat.isSymbolicLink()) continue;

      if (stat.isDirectory()) {
        walkDir(childAbs, childRel);
      } else if (stat.isFile()) {
        files.push({ absPath: childAbs, relPosix: childRel });
      }
    }
  };

  for (const rootDir of EXPORT_ROOT_DIRS) {
    const dirAbs = path.resolve(PROJECT_ROOT, rootDir);
    if (!dirAbs.startsWith(PROJECT_ROOT + path.sep)) continue;
    try {
      const stat = fs.lstatSync(dirAbs);
      if (stat.isSymbolicLink() || !stat.isDirectory()) continue;
      walkDir(dirAbs, rootDir);
    } catch {
      // Directory absent; skip
    }
  }

  return files;
}

// Per-UID rate limit (1 export every 8 seconds) to prevent accidental double-triggers or CPU abuse
const lastExportByUid = new Map<string, number>();
const EXPORT_COOLDOWN_MS = 8_000;

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  if (IS_PROD) {
    app.set('trust proxy', 1);
  }

  // Baseline HTTP security headers (iframe-preview & Firebase Google OAuth popup compatible)
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    if (IS_PROD && (req.secure || req.headers['x-forwarded-proto'] === 'https')) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      ok: true,
      service: 'hegemonie-2026',
      version: APP_VERSION,
      uptimeSec: Math.round(process.uptime()),
    });
  });

  app.get('/api/dev/status', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const caller = await verifyCaller(req);
    if (!caller) {
      res.status(200).json({ authenticated: false, isDeveloper: false });
      return;
    }
    res.status(200).json({
      authenticated: true,
      isDeveloper: caller.isDeveloper,
      email: caller.isDeveloper ? caller.email : null,
    });
  });

  app.post('/api/dev/export-game', requireVerifiedDeveloper, (req: AuthedRequest, res: Response) => {
    const uid = req.verifiedCaller?.uid || 'unknown';
    const now = Date.now();
    const prev = lastExportByUid.get(uid) || 0;
    if (now - prev < EXPORT_COOLDOWN_MS) {
      const waitSec = Math.ceil((EXPORT_COOLDOWN_MS - (now - prev)) / 1000);
      res.status(429).json({
        error: `Veuillez patienter ${waitSec} s avant de lancer un nouvel export.`,
      });
      return;
    }
    if (lastExportByUid.size > 100) {
      for (const [key, ts] of lastExportByUid.entries()) {
        if (now - ts > EXPORT_COOLDOWN_MS * 10) lastExportByUid.delete(key);
      }
    }
    lastExportByUid.set(uid, now);

    const files = collectAllowlistedFiles();
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `hegemonie-2026-complet-${dateStamp}.zip`;

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Export-File-Count', String(files.length));
    res.setHeader('X-Export-Filename', filename);

    const archive = new ZipArchive({ zlib: { level: 6 } });

    archive.on('warning', (err) => {
      if (err.code !== 'ENOENT') {
        console.error('[dev-export] archive warning:', err.message);
      }
    });

    archive.on('error', (err) => {
      console.error('[dev-export] archive error:', err.message);
      if (!res.headersSent) {
        res.status(500).json({ error: "Erreur lors de la génération de l'archive du jeu." });
      } else {
        res.end();
      }
    });

    archive.pipe(res);

    for (const item of files) {
      archive.file(item.absPath, { name: `hegemonie-2026/${item.relPosix}` });
    }

    const exportManifest = {
      project: 'Hégémonie 2026 : Ordre Mondial',
      exportedAt: new Date().toISOString(),
      fileCount: files.length,
      excluded: ['node_modules', 'dist', '.git', '.aistudio', '.env*'],
    };
    archive.append(JSON.stringify(exportManifest, null, 2), {
      name: 'hegemonie-2026/EXPORT_MANIFEST.json',
    });

    void archive.finalize();
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(PROJECT_ROOT, 'dist');
    const COMPRESSIBLE_MIME: Record<string, string> = {
      '.js': 'application/javascript; charset=utf-8',
      '.mjs': 'application/javascript; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.json': 'application/json; charset=utf-8',
      '.svg': 'image/svg+xml; charset=utf-8',
      '.html': 'text/html; charset=utf-8',
      '.webmanifest': 'application/manifest+json; charset=utf-8',
    };
    const compressedCache = new Map<string, { buf: Buffer; mime: string; mtimeMs: number }>();
    const MAX_CACHE_ENTRIES = 48;

    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const acceptEnc = typeof req.headers['accept-encoding'] === 'string' ? req.headers['accept-encoding'] : '';
      const enc: 'br' | 'gzip' | null = acceptEnc.includes('br')
        ? 'br'
        : acceptEnc.includes('gzip')
          ? 'gzip'
          : null;
      if (!enc) {
        next();
        return;
      }

      const reqPath = req.path === '/' ? '/index.html' : req.path;
      const ext = path.extname(reqPath).toLowerCase();
      const mime = COMPRESSIBLE_MIME[ext];
      if (!mime) {
        next();
        return;
      }

      const relSubPath = reqPath.replace(/^\/+/, '');
      const absFile = path.resolve(distDir, relSubPath);
      if (!absFile.startsWith(distDir + path.sep)) {
        next();
        return;
      }

      let stat: fs.Stats;
      try {
        stat = fs.statSync(absFile);
        if (!stat.isFile() || stat.size < 1024 || stat.size > 12 * 1024 * 1024) {
          next();
          return;
        }
      } catch {
        next();
        return;
      }

      const cacheKey = `${enc}:${absFile}`;
      let entry = compressedCache.get(cacheKey);
      if (!entry || entry.mtimeMs !== stat.mtimeMs) {
        try {
          const raw = fs.readFileSync(absFile);
          const buf =
            enc === 'br'
              ? zlib.brotliCompressSync(raw, {
                  params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 },
                })
              : zlib.gzipSync(raw, { level: 6 });
          if (compressedCache.size >= MAX_CACHE_ENTRIES) {
            const oldestKey = compressedCache.keys().next().value;
            if (oldestKey !== undefined) compressedCache.delete(oldestKey);
          }
          entry = { buf, mime, mtimeMs: stat.mtimeMs };
          compressedCache.set(cacheKey, entry);
        } catch {
          next();
          return;
        }
      }

      const isRevalidateEntry =
        reqPath === '/index.html' ||
        reqPath === '/sw.js' ||
        reqPath === '/registerSW.js' ||
        reqPath === '/manifest.webmanifest';

      res.setHeader('Content-Type', entry.mime);
      res.setHeader('Content-Encoding', enc);
      res.setHeader('Vary', 'Accept-Encoding');
      if (isRevalidateEntry) {
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      } else if (reqPath.startsWith('/assets/')) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (reqPath.startsWith('/atlas/')) {
        res.setHeader('Cache-Control', 'public, max-age=2592000');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
      res.setHeader('Content-Length', String(entry.buf.length));
      if (req.method === 'HEAD') {
        res.status(200).end();
      } else {
        res.status(200).send(entry.buf);
      }
    });

    app.use('/assets', express.static(path.join(distDir, 'assets'), { maxAge: '365d', immutable: true }));
    app.use('/atlas', express.static(path.join(distDir, 'atlas'), { maxAge: '30d' }));
    app.use(
      express.static(distDir, {
        maxAge: '1d',
        setHeaders(res, filePath) {
          const base = path.basename(filePath);
          if (
            base === 'index.html' ||
            base === 'sw.js' ||
            base === 'registerSW.js' ||
            base === 'manifest.webmanifest'
          ) {
            res.setHeader('Cache-Control', 'no-cache, must-revalidate');
          }
        },
      })
    );
    app.get(/^(?!\/api\/).*/, (_req: Request, res: Response) => {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Fallback error handler to avoid leaking stack traces in production
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const msg = err instanceof Error ? err.message : 'Erreur interne du serveur';
    if (!IS_PROD) {
      console.error('[server] unhandled route error:', msg);
    }
    if (!res.headersSent) {
      res.status(500).json({ error: 'Erreur interne du serveur.' });
    }
  });

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hégémonie 2026 v${APP_VERSION} server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'prod' : 'dev'})`);
  });

  const gracefulShutdown = (signal: string) => {
    console.log(`[server] ${signal} received, closing cleanly…`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.once('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.once('SIGINT', () => gracefulShutdown('SIGINT'));
}

startServer().catch((err) => {
  console.error('Failed to start Hégémonie 2026 server:', err);
  process.exit(1);
});
