import { useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import {
  VscSend,
  VscPassFilled,
  VscError,
  VscLoading,
  VscCopy,
  VscCheck,
  VscMail,
  VscWatch,
  VscJson,
  VscSymbolColor,
  VscArrowRight,
} from 'react-icons/vsc';
import ContactCode from '../components/ContactCode';
import { Segmented, SocialIcon, StatusDot, socialLabel, spotlight, useCopy, useLocalTime, Reveal } from '../components/ui';
import { profile, socials } from '../data';

const SUBJECTS = ['Freelance project', 'Job opportunity', 'Collaboration', 'Just saying hi 👋'];
const MAX_MESSAGE = 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FormKey = 'name' | 'email' | 'subject' | 'message';
type FormState = Record<FormKey, string>;

const validate = (f: FormState): FormState => ({
  name: f.name.trim().length < 2 ? 'Please enter your name.' : '',
  email: !EMAIL_RE.test(f.email) ? 'Please enter a valid email address.' : '',
  subject: f.subject.trim().length < 3 ? 'Add a short subject.' : '',
  message: f.message.trim().length < 10 ? 'Tell me a little more (10+ characters).' : '',
});

/* Live JSON preview of the message being written */
const MessagePreview = ({ form }: { form: FormState }) => {
  const rows = Object.entries(form);
  return (
    <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-6" aria-label="Message preview as JSON">
      <span className="text-syn-punct">{'{'}</span>
      {rows.map(([k, v], i) => (
        <div key={k} className="whitespace-pre-wrap break-words pl-4">
          <span className="text-syn-prop">&quot;{k}&quot;</span>
          <span className="text-syn-punct">: </span>
          <span className="text-syn-string">
            &quot;{v || <span className="text-muted opacity-60">…</span>}&quot;
          </span>
          {i < rows.length - 1 && <span className="text-syn-punct">,</span>}
        </div>
      ))}
      <span className="text-syn-punct">{'}'}</span>
      <span className="cursor ml-1" />
    </pre>
  );
};

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}

const Field = ({ id, label, error, hint, children }: FieldProps) => (
  <div>
    <div className="mb-1 flex items-baseline justify-between">
      <label htmlFor={id} className="text-[13px] font-semibold text-heading">{label}</label>
      {hint}
    </div>
    {children}
    {error && (
      <p id={`${id}-error`} className="mt-1 flex items-center gap-1 text-xs text-term-red">
        <VscError /> {error}
      </p>
    )}
  </div>
);

const ContactPage = () => {
  const [form, setForm] = useState<FormState>({ name: '', email: '', subject: '', message: '' });
  const [touched, setTouched] = useState<Partial<Record<FormKey, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle'); // idle | sending | sent | error
  const [panel, setPanel] = useState<'json' | 'css'>('json');
  const [copied, copy] = useCopy();
  const time = useLocalTime(profile.timezone);

  const errors = validate(form);
  const showError = (k: FormKey) => (touched[k] ? errors[k] : '');
  const update = (key: FormKey) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [key]: e.target.value.slice(0, key === 'message' ? MAX_MESSAGE : 200) }));
  const blur = (key: FormKey) => () => setTouched((t) => ({ ...t, [key]: true }));

  const submitForm = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ name: true, email: true, subject: true, message: true });
    if (Object.values(errors).some(Boolean)) return;
    setStatus('sending');
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || '/api';
      const res = await fetch(`${apiUrl}/contact`, { method: 'POST', body: JSON.stringify(form) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setStatus('sent');
      setForm({ name: '', email: '', subject: '', message: '' });
      setTouched({});
    } catch {
      setStatus('error');
    }
  };

  const inputProps = (key: FormKey) => ({
    id: key,
    name: key,
    value: form[key],
    onChange: update(key),
    onBlur: blur(key),
    'aria-invalid': Boolean(showError(key)),
    'aria-describedby': showError(key) ? `${key}-error` : undefined,
    className: `vs-input ${showError(key) ? 'border-term-red' : ''}`,
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 md:px-12">
      <p className="font-mono text-sm text-syn-comment">{'/* contact.css */'}</p>
      <h1 className="mt-1 font-display text-4xl font-semibold text-heading md:text-5xl">Let&apos;s build something</h1>
      <p className="mt-2 max-w-2xl text-lg text-muted">
        Have a project, a role, or just a question? Send a message — or reach me directly.
      </p>

      {/* Quick cards */}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="vs-card spotlight p-5" onMouseMove={spotlight}>
          <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted"><VscMail /> Email</p>
          <a href={`mailto:${profile.email}`} className="mt-2 block break-all font-mono text-heading hover:text-accent">{profile.email}</a>
          <button type="button" onClick={() => copy(profile.email, 'email')} className="mt-3 flex items-center gap-1.5 text-xs text-link hover:underline">
            {copied === 'email' ? <><VscCheck /> Copied to clipboard</> : <><VscCopy /> Copy address</>}
          </button>
        </div>
        <div className="vs-card spotlight p-5" onMouseMove={spotlight}>
          <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted"><VscWatch /> Local time</p>
          <p className="mt-2 font-display text-3xl font-semibold text-heading" suppressHydrationWarning>{time || '—'}</p>
          <p className="mt-1 text-xs text-muted">{profile.location}</p>
        </div>
        <div className="vs-card spotlight p-5" onMouseMove={spotlight}>
          <p className="text-xs uppercase tracking-widest text-muted">Status</p>
          <p className="mt-2 flex items-center gap-2 text-heading">
            {profile.status ? <><StatusDot /> {profile.status}</> : 'Open to conversations'}
          </p>
          <p className="mt-1 text-xs text-muted">The form lands straight in my inbox.</p>
        </div>
      </div>

      {/* Form + live preview */}
      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_1fr]">
        <form onSubmit={submitForm} noValidate className="vs-card space-y-5 p-6">
          <h2 className="font-display text-2xl font-semibold text-heading">Send a message</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="name" label="Name" error={showError('name')}>
              <input {...inputProps('name')} autoComplete="name" placeholder="Your name" />
            </Field>
            <Field id="email" label="Email" error={showError('email')}>
              <input {...inputProps('email')} type="email" autoComplete="email" placeholder="you@example.com" />
            </Field>
          </div>
          <Field id="subject" label="Subject" error={showError('subject')}>
            <input {...inputProps('subject')} placeholder="What's it about?" />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SUBJECTS.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={form.subject === s}
                  onClick={() => setForm((f) => ({ ...f, subject: s }))}
                  className="tab-pill border border-line text-xs"
                >
                  {s}
                </button>
              ))}
            </div>
          </Field>
          <Field
            id="message"
            label="Message"
            error={showError('message')}
            hint={
              <span className={`font-mono text-[11px] ${form.message.length > MAX_MESSAGE * 0.9 ? 'text-term-yellow' : 'text-muted'}`}>
                {form.message.length}/{MAX_MESSAGE}
              </span>
            }
          >
            <textarea {...inputProps('message')} rows={6} className={`${inputProps('message').className} resize-y`} placeholder="Tell me about your idea…" />
          </Field>
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className="vs-btn" disabled={status === 'sending'}>
              {status === 'sending' ? <VscLoading className="animate-spin" /> : <VscSend />}
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            {status === 'sent' && (
              <p role="status" className="flex items-center gap-1.5 text-sm text-term-green">
                <VscPassFilled /> Thanks! Your message has been received.
              </p>
            )}
            {status === 'error' && (
              <p role="alert" className="flex items-center gap-1.5 text-sm text-term-red">
                <VscError /> Couldn&apos;t send right now — please email me instead.
              </p>
            )}
          </div>
        </form>

        <div className="vs-card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-line bg-tabs px-2 py-1.5">
            <Segmented
              label="Preview panel"
              value={panel}
              onChange={setPanel}
              options={[
                { value: 'json', label: 'message.json', icon: <VscJson /> },
                { value: 'css', label: 'contact.css', icon: <VscSymbolColor /> },
              ]}
            />
            <span className="hidden pr-2 text-[11px] text-muted sm:inline">live preview</span>
          </div>
          <div className="flex-1 bg-editor">
            {panel === 'json' ? <MessagePreview form={form} /> : <div className="p-2"><ContactCode /></div>}
          </div>
        </div>
      </div>

      {/* Socials */}
      <h2 className="mb-5 mt-14 font-display text-3xl font-semibold text-heading">Find me around the web</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {socials.map((s, i) => (
          <Reveal as="li" key={s.social} delay={i * 50}>
            <a
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              onMouseMove={spotlight}
              className="vs-card spotlight group flex items-center gap-3 p-4 hover:-translate-y-0.5 hover:border-accent"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-list-hover text-lg text-accent transition-transform group-hover:scale-110">
                <SocialIcon social={s.social} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-heading">{socialLabel(s.social)}</span>
                <span className="block truncate text-xs text-muted">{s.link}</span>
              </span>
              <VscArrowRight className="text-muted transition-transform group-hover:translate-x-1 group-hover:text-accent" />
            </a>
          </Reveal>
        ))}
      </ul>
    </div>
  );
};

export async function getStaticProps() {
  return { props: {} };
}

export default ContactPage;
