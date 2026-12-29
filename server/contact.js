// Validates contact form submissions and delivers them by email through Resend's HTTP API.
const LIMITS = { name: 100, email: 200, scope: 100, message: 5000 };

function validateEnquiry(body) {
  const input = body && typeof body === 'object' ? body : {};
  const enquiry = {};
  for (const field of Object.keys(LIMITS)) {
    enquiry[field] = typeof input[field] === 'string' ? input[field].trim() : '';
  }

  // "website" is hidden from people, so only bots fill it in.
  if (input.website) return { isBot: true };

  const errors = {};
  if (!enquiry.name) errors.name = 'Enter your name.';
  if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(enquiry.email)) errors.email = 'Enter a valid email address.';
  if (!enquiry.message) errors.message = 'Write a short message.';
  for (const [field, max] of Object.entries(LIMITS)) {
    if (enquiry[field].length > max) errors[field] = `Keep this under ${max} characters.`;
  }
  return Object.keys(errors).length ? { errors } : { enquiry };
}

function isConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO);
}

async function sendEnquiry({ name, email, scope, message }) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>',
      to: [process.env.CONTACT_TO],
      reply_to: email,
      subject: `Portfolio: ${scope || 'New message'} from ${name}`.replace(/[\r\n]+/g, ' '),
      text: `From: ${name} <${email}>\nAbout: ${scope || 'Not specified'}\n\n${message}`
    }),
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) throw new Error(`Resend responded with ${res.status}`);
}

module.exports = { validateEnquiry, isConfigured, sendEnquiry };
