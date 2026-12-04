/**
 * Where contact form messages go. Set CONTACT_METHOD to "notion" (default) or
 * "smtp" — see "Contact form" in README.md for the setup steps.
 */
import { Client } from '@notionhq/client';
import type { RichTextItemRequest } from '@notionhq/client';
import nodemailer from 'nodemailer';
import profile from '../data/profile';

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

/** Reads environment variables, naming every one that's missing. */
const requireEnv = <K extends string>(...names: K[]): Record<K, string> => {
  const missing = names.filter((n) => !process.env[n]);
  if (missing.length) throw new Error(`Contact form: ${missing.join(', ')} not set (see README.md)`);
  return Object.fromEntries(names.map((n) => [n, process.env[n]])) as Record<K, string>;
};

const text = (content: string): RichTextItemRequest[] => [{ type: 'text', text: { content } }];

/** Saves the message as a row in a Notion database. */
const saveToNotion = async ({ name, email, subject, message }: ContactMessage): Promise<void> => {
  const env = requireEnv('NOTION_API_TOKEN', 'NOTION_DATABASE_ID');
  await new Client({ auth: env.NOTION_API_TOKEN }).pages.create({
    parent: { database_id: env.NOTION_DATABASE_ID },
    properties: {
      Name: { type: 'title', title: text(name) },
      Email: { type: 'email', email },
      Subject: { type: 'rich_text', rich_text: text(subject) },
      Message: { type: 'rich_text', rich_text: text(message) },
    },
  });
};

/** Emails the message to you. Replying to it answers the visitor. */
const sendEmail = async ({ name, email, subject, message }: ContactMessage): Promise<void> => {
  const env = requireEnv('SMTP_HOST', 'SMTP_USER', 'SMTP_PASS');
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = port === 465;
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port,
    secure,
    requireTLS: !secure, // never send the password unencrypted
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 10_000,
  });
  await transport.sendMail({
    // Sent from your own address: mail servers reject messages "from" someone else's.
    from: { name: 'Portfolio contact form', address: process.env.SMTP_FROM || env.SMTP_USER },
    to: process.env.CONTACT_TO || profile.email,
    replyTo: { name, address: email },
    subject: `[Portfolio] ${subject}`,
    text: `${message}\n\n—\n${name}\n${email}`,
  });
};

export const deliverMessage = async (message: ContactMessage): Promise<void> => {
  const method = (process.env.CONTACT_METHOD || 'notion').trim().toLowerCase();
  if (method === 'notion') return saveToNotion(message);
  if (method === 'smtp') return sendEmail(message);
  throw new Error(`Contact form: CONTACT_METHOD must be "notion" or "smtp", not "${method}"`);
};
