import type { NextApiRequest, NextApiResponse } from 'next';
import { deliverMessage } from '../../lib/contact';
import type { ContactMessage } from '../../lib/contact';

// Contact form handler: checks the message, then sends it to Notion or by email (lib/contact.ts).
const LIMITS: Record<keyof ContactMessage, number> = { name: 200, email: 200, subject: 200, message: 1000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns the cleaned body, or null if any field is missing, too long or invalid.
const parseBody = (raw: unknown): ContactMessage | null => {
  let data: unknown = raw;
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (!data || typeof data !== 'object') return null;
  const record = data as Record<string, unknown>;
  const body = {} as ContactMessage;
  for (const key of Object.keys(LIMITS) as (keyof ContactMessage)[]) {
    const value = record[key];
    if (typeof value !== 'string' || !value.trim() || value.length > LIMITS[key]) return null;
    body[key] = value.trim();
  }
  return EMAIL_RE.test(body.email) ? body : null;
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ msg: 'Only POST requests are allowed' });
  }

  const body = parseBody(req.body);
  if (!body) {
    return res.status(400).json({ msg: 'Invalid form data' });
  }

  try {
    await deliverMessage(body);
    return res.status(201).json({ msg: 'Success' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ msg: 'Failed' });
  }
}
