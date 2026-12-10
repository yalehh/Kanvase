import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const isProd = process.env.NODE_ENV === 'production';

const apiKeyServer = (process.env.GEMINI_API_KEY || '').trim();

// Client khusus TTS menggunakan v1beta sesuai persyaratan @google/genai >= 3.0.0
const ttsAi = apiKeyServer
  ? new GoogleGenAI({
      apiKey: apiKeyServer,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const SUARA_GEMINI_RESMI = new Set([
  'Kore',
  'Puck',
  'Charon',
  'Aoede',
  'Fenrir',
  'Zephyr',
  'Leda',
  'Orus',
  'Achernar',
  'Autonoe',
  'Callirrhoe',
  'Despina',
  'Erinome',
  'Gacrux',
  'Laomedeia',
  'Pulcherrima',
  'Rasalgethi',
  'Sadachbia',
  'Sadaltager',
  'Schedar',
  'Sulafat',
  'Umbriel',
  'Vindemiatrix',
  'Zubenelgenubi',
]);

async function jalankanServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/tts/status', (_req, res) => {
    res.json({
      tersedia: Boolean(ttsAi),
      modelDefault: 'gemini-3.8-flash-lite-tts',
      modelAlternatif: 'gemini-3.8-flash-tts',
      suaraDidukung: Array.from(SUARA_GEMINI_RESMI),
    });
  });

  app.post('/api/tts', async (req, res) => {
    try {
      if (!ttsAi) {
        return res.status(503).json({
          error: 'Layanan AI Online TTS belum memiliki kunci API di server. Gunakan Model Lokal, Suara Perangkat, atau Rekaman Sendiri.',
          kode: 'TTS_SERVER_TIDAK_TERSEDIA',
        });
      }

      const body = (req.body || {}) as {
        text?: string;
        voiceName?: string;
        styleInstruction?: string;
        model?: string;
      };

      const teks = String(body.text || '').trim().slice(0, 2500);
      if (!teks) {
        return res.status(400).json({ error: 'Teks narasi wajib diisi.' });
      }

      const voiceName = SUARA_GEMINI_RESMI.has(String(body.voiceName || ''))
        ? String(body.voiceName)
        : 'Kore';

      const gaya = String(body.styleInstruction || '').trim().slice(0, 160);
      const modelId =
        body.model === 'gemini-3.8-flash-tts'
          ? 'gemini-3.8-flash-tts'
          : 'gemini-3.8-flash-lite-tts';

      const partPrompt: {
        text: string;
        speechMetadata?: { style: string };
      } = { text: teks };
      if (gaya) {
        partPrompt.speechMetadata = { style: gaya };
      }

      const response = await ttsAi.models.generateContent({
        model: modelId,
        contents: [
          {
            role: 'user',
            parts: [partPrompt],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p) => p?.inlineData?.data);
      const base64Audio = audioPart?.inlineData?.data;
      const mimeType = audioPart?.inlineData?.mimeType || 'audio/wav';

      if (!base64Audio) {
        return res.status(502).json({
          error: 'Model AI Online tidak mengembalikan data audio.',
          kode: 'TTS_AUDIO_KOSONG',
        });
      }

      return res.json({
        audioBase64: base64Audio,
        mimeType,
        voiceName,
        model: modelId,
      });
    } catch (err: unknown) {
      const pesan = err instanceof Error ? err.message : 'Gagal menghasilkan audio dari AI Online.';
      return res.status(502).json({
        error: pesan,
        kode: 'TTS_AI_GAGAL',
      });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Kanvas Cerita server berjalan di http://0.0.0.0:${PORT}`);
  });
}

jalankanServer().catch((err) => {
  console.error('Gagal memulai server Kanvas Cerita:', err);
  process.exit(1);
});
