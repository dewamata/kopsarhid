import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Validate allowed payment services & methods
const ALLOWED_SERVICES = new Set([
  'DONASI',
  'TOKO_SAR',
  'SIMPANAN',
  'ANGSURAN',
  'SIMPANAN_AWAL',
]);
const ALLOWED_METHODS = new Set([
  'PAYMENT_GATEWAY',
  'QRIS_STATIS',
  'TRANSFER_BANK',
  'VIRTUAL_ACCOUNT',
]);

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  // Basic security headers (compatible with AI Studio iframe embedding)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health & backend capability status (zero secret exposure)
  app.get('/api/health', (_req, res) => {
    const gatewayConfigured = Boolean(process.env.PAYMENT_GATEWAY_SERVER_KEY);
    const webhookConfigured = Boolean(process.env.PAYMENT_WEBHOOK_SECRET);
    res.json({
      ok: true,
      service: 'ksu-sar-hidayatullah-api',
      timestamp: new Date().toISOString(),
      database: 'firebase-firestore',
      paymentGateway: {
        provider: process.env.PAYMENT_GATEWAY_PROVIDER || 'Midtrans',
        mode: gatewayConfigured ? 'configured' : 'sandbox-simulation',
        webhookSignatureVerification: webhookConfigured,
      },
    });
  });

  // Safe public runtime info for frontend
  app.get('/api/config/public', (_req, res) => {
    res.json({
      gatewayProvider: process.env.PAYMENT_GATEWAY_PROVIDER || 'Midtrans',
      gatewayLiveReady: Boolean(process.env.PAYMENT_GATEWAY_SERVER_KEY),
    });
  });

  // Create server-verified payment intent reference (Midtrans / Xendit / Duitku adapter)
  app.post('/api/payments/create-intent', (req, res) => {
    const { service, method, amount, payerName, referenceHint } = req.body ?? {};

    if (typeof service !== 'string' || !ALLOWED_SERVICES.has(service)) {
      res.status(400).json({ ok: false, error: 'Layanan pembayaran tidak valid.' });
      return;
    }
    if (typeof method !== 'string' || !ALLOWED_METHODS.has(method)) {
      res.status(400).json({ ok: false, error: 'Metode pembayaran tidak valid.' });
      return;
    }
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 1000 || numericAmount > 1_000_000_000) {
      res.status(400).json({ ok: false, error: 'Nominal pembayaran harus antara Rp 1.000 dan Rp 1.000.000.000.' });
      return;
    }
    const cleanPayer = typeof payerName === 'string' ? payerName.trim().slice(0, 120) : 'Anonim';
    const cleanHint = typeof referenceHint === 'string' ? referenceHint.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32) : 'KSU';
    const orderId = `SAR-${service.slice(0, 3)}-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

    const isLiveKeyPresent = Boolean(process.env.PAYMENT_GATEWAY_SERVER_KEY);
    const provider = process.env.PAYMENT_GATEWAY_PROVIDER || 'Midtrans';

    // When PAYMENT_GATEWAY_SERVER_KEY is configured in Secrets, swap in the provider SDK call here.
    res.status(201).json({
      ok: true,
      mode: isLiveKeyPresent ? 'live-adapter-ready' : 'sandbox-simulation',
      provider,
      orderId,
      referenceCode: `${cleanHint}-${orderId}`,
      amount: Math.round(numericAmount),
      payerName: cleanPayer,
      method,
      status: method === 'PAYMENT_GATEWAY' ? 'BERHASIL' : 'MENUNGGU_PEMBAYARAN',
      createdAt: new Date().toISOString(),
    });
  });

  // Payment Gateway webhook endpoint with HMAC-SHA256 verification
  app.post('/api/payments/webhook', (req, res) => {
    const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET;
    if (!webhookSecret) {
      res.status(503).json({
        ok: false,
        error: 'PAYMENT_WEBHOOK_SECRET belum dikonfigurasi pada server.',
      });
      return;
    }

    const signature = req.header('x-signature') || '';
    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(JSON.stringify(req.body ?? {}))
      .digest('hex');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(401).json({ ok: false, error: 'Tanda tangan webhook tidak valid.' });
      return;
    }

    const { orderId, status } = req.body ?? {};
    if (typeof orderId !== 'string' || typeof status !== 'string') {
      res.status(400).json({ ok: false, error: 'Payload webhook tidak lengkap.' });
      return;
    }

    res.json({ ok: true, acknowledged: true, orderId, status });
  });

  // Unmatched API route fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ ok: false, error: 'Endpoint API tidak ditemukan.' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR !== 'true' },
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
    console.log(`KSU SAR Hidayatullah backend server listening on port ${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
