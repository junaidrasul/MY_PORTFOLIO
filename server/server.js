const express = require('express');
const path = require('path');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { validateEnquiry, isConfigured, sendEnquiry } = require('./contact');

const app = express();
const PORT = process.env.PORT || 5000;

// Behind Vercel or Nginx the client address arrives in X-Forwarded-For.
// Set TRUST_PROXY to the number of proxies in front of the app.
const proxyHops = Number(process.env.TRUST_PROXY || (process.env.VERCEL ? 1 : 0));
if (proxyHops > 0) app.set('trust proxy', proxyHops);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:'],
        styleSrc: ["'self'"],
        fontSrc: ["'self'"],
        connectSrc: ["'self'", 'https://api.web3forms.com'],
        // Only correct over HTTPS; it would break plain http://localhost.
        upgradeInsecureRequests: null
      }
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
  })
);
app.use(express.json({ limit: '10kb' }));

app.use(
  '/api/',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 60,
    message: { status: 'error', message: 'Too many requests. Please try again in a few minutes.' }
  })
);

app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', uptime: process.uptime(), timestamp: new Date().toISOString() });
});

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { status: 'error', message: 'Too many messages sent. Please try again later or email directly.' }
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  const { enquiry, errors, isBot } = validateEnquiry(req.body);
  if (isBot) return res.status(201).json({ status: 'success' });
  if (errors) return res.status(400).json({ status: 'error', message: 'Please check the form.', errors });

  // Never report success unless the message has really been delivered.
  if (!isConfigured()) {
    return res.status(503).json({ status: 'error', code: 'not_configured', message: 'Email delivery is not set up.' });
  }
  try {
    await sendEnquiry(enquiry);
    return res.status(201).json({ status: 'success' });
  } catch (err) {
    console.error('Contact email failed:', err.message);
    return res.status(502).json({ status: 'error', code: 'delivery_failed', message: 'The message could not be delivered.' });
  }
});

app.use('/api/', (req, res) => res.status(404).json({ status: 'error', message: 'Not found.' }));

// Only /public is served, so server code and package files stay private.
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use((req, res) => res.status(404).sendFile(path.join(__dirname, '..', 'public', '404.html')));

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ status: 'error', message: status < 500 ? 'Invalid request.' : 'Something went wrong.' });
});

app.listen(PORT, () => console.log(`Portfolio running at http://localhost:${PORT}`));
