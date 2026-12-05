import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  analyzeCivicProblem,
  generateOfficialDraft,
} from './server/geminiCivic';
import type { CivicAnalysisResult, LanguageCode } from './src/types/civic';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_LANGUAGES = new Set<LanguageCode>(['en', 'mr', 'hi']);

function mapGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  const upper = raw.toUpperCase();

  if (
    upper.includes('API_KEY_INVALID') ||
    upper.includes('PERMISSION_DENIED') ||
    upper.includes('GEMINI_API_KEY IS NOT CONFIGURED')
  ) {
    return {
      status: 503,
      message:
        'The AI service key is unavailable or invalid. Please verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }
  if (upper.includes('RESOURCE_EXHAUSTED') || upper.includes('429')) {
    return {
      status: 429,
      message:
        'The AI service is currently at capacity. Please wait a moment and try again.',
    };
  }
  if (upper.includes('NOT_FOUND') || upper.includes('404')) {
    return {
      status: 502,
      message:
        'The configured AI model is temporarily unavailable. Please try again shortly.',
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the AI civic guide right now. Please try again.',
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.post('/api/analyze', async (req, res) => {
    try {
      const body = req.body as { problem?: unknown; language?: unknown };
      const problem =
        typeof body?.problem === 'string' ? body.problem.trim() : '';
      const language =
        typeof body?.language === 'string' &&
        ALLOWED_LANGUAGES.has(body.language as LanguageCode)
          ? (body.language as LanguageCode)
          : null;

      if (!problem || problem.length < 3 || problem.length > 2000) {
        return res.status(400).json({
          error:
            'Please provide a civic issue description between 3 and 2000 characters.',
        });
      }

      if (!language) {
        return res.status(400).json({
          error: 'Invalid language selection. Supported: en, mr, hi.',
        });
      }

      const analysis = await analyzeCivicProblem(problem, language);
      return res.json({ analysis });
    } catch (error) {
      console.error('Error in /api/analyze:', error);
      const mapped = mapGeminiError(error);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/draft-complaint', async (req, res) => {
    try {
      const body = req.body as {
        problem?: unknown;
        language?: unknown;
        draftStyleLanguage?: unknown;
        citizenName?: unknown;
        citizenPhone?: unknown;
        analysis?: unknown;
      };

      const problem =
        typeof body?.problem === 'string' ? body.problem.trim() : '';
      const language =
        typeof body?.language === 'string' &&
        ALLOWED_LANGUAGES.has(body.language as LanguageCode)
          ? (body.language as LanguageCode)
          : 'en';
      const draftStyleLanguage: 'en' | 'mr' =
        body?.draftStyleLanguage === 'mr' ? 'mr' : 'en';
      const citizenName =
        typeof body?.citizenName === 'string' ? body.citizenName.trim() : '';
      const citizenPhone =
        typeof body?.citizenPhone === 'string' ? body.citizenPhone.trim() : '';
      const analysis = body?.analysis as CivicAnalysisResult | undefined;

      if (
        !problem ||
        problem.length > 2000 ||
        !citizenName ||
        citizenName.length > 120 ||
        !citizenPhone ||
        citizenPhone.length > 30 ||
        !analysis ||
        typeof analysis !== 'object' ||
        !analysis.firstPointOfContact
      ) {
        return res.status(400).json({
          error:
            'Missing or invalid fields required to draft the official complaint.',
        });
      }

      const draft = await generateOfficialDraft({
        problem,
        language,
        draftStyleLanguage,
        citizenName,
        citizenPhone,
        analysis,
      });

      return res.json({ draft });
    } catch (error) {
      console.error('Error in /api/draft-complaint:', error);
      const mapped = mapGeminiError(error);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`SamadhanSetu server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
