import { Client } from '@notionhq/client';
import type { RichTextTextInput } from '@notionhq/client/build/src/api-types';
import type { NextApiRequest, NextApiResponse } from 'next';

// Contact form handler: saves each message as a row in a Notion database.
// Needs NOTION_API_TOKEN and NOTION_DATABASE_ID environment variables.
const notion = new Client({ auth: process.env.NOTION_API_TOKEN });

interface ContactBody {
  name: string;
  email: string;
  subject: string;
  message: string;
}

const LIMITS: Record<keyof ContactBody, number> = { name: 200, email: 200, subject: 200, message: 1000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (content: string): RichTextTextInput[] => [{ type: 'text', text: { content } }];

// Returns the cleaned body, or null if any field is missing, too long or invalid.
const parseBody = (raw: unknown): ContactBody | null => {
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
  const body = {} as ContactBody;
  for (const key of Object.keys(LIMITS) as (keyof ContactBody)[]) {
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

  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!databaseId || !process.env.NOTION_API_TOKEN) {
    console.error('Contact form: NOTION_API_TOKEN / NOTION_DATABASE_ID are not set');
    return res.status(500).json({ msg: 'Failed' });
  }

  try {
    await notion.pages.create({
      parent: { database_id: databaseId },
      properties: {
        Name: { type: 'title', title: text(body.name) },
        Email: { type: 'email', email: body.email },
        Subject: { type: 'rich_text', rich_text: text(body.subject) },
        Message: { type: 'rich_text', rich_text: text(body.message) },
      },
    });
    return res.status(201).json({ msg: 'Success' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ msg: 'Failed' });
  }
}
