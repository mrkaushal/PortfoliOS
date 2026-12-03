// Small interactive building blocks shared by the pages.
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ElementType, MouseEvent, ReactNode } from 'react';
import type { IconBaseProps, IconType } from 'react-icons';
import {
  FaGithub,
  FaLinkedinIn,
  FaTwitter,
  FaInstagram,
  FaTelegramPlane,
  FaGlobe,
  FaEnvelope,
  FaDev,
  FaLink,
} from 'react-icons/fa';
import { useReducedMotion } from './SettingsContext';

/* ---------- Social icons ---------- */
const SOCIAL_ICONS: Record<string, IconType> = {
  github: FaGithub,
  linkedin: FaLinkedinIn,
  twitter: FaTwitter,
  instagram: FaInstagram,
  telegram: FaTelegramPlane,
  website: FaGlobe,
  email: FaEnvelope,
  devto: FaDev,
};

// Display names with correct brand capitalisation.
const SOCIAL_LABELS: Record<string, string> = {
  github: 'GitHub',
  linkedin: 'LinkedIn',
  twitter: 'Twitter / X',
  devto: 'DEV',
};

export const socialLabel = (social: string): string =>
  SOCIAL_LABELS[social] || social.charAt(0).toUpperCase() + social.slice(1);

export const SocialIcon =({ social, ...props }: { social: string } & IconBaseProps) => {
  const Icon = SOCIAL_ICONS[social] || FaLink;
  return <Icon aria-hidden="true" {...props} />;
};

/* ---------- Mouse-follow glow: <div className="spotlight" onMouseMove={spotlight}> ---------- */
export const spotlight = (e: MouseEvent<HTMLElement>): void => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--y', `${e.clientY - rect.top}px`);
};

/* ---------- Fade in when scrolled into view ---------- */
interface RevealProps {
  as?: ElementType;
  className?: string;
  delay?: number;
  children: ReactNode;
  [key: string]: unknown;
}

export const Reveal = ({ as: Tag = 'div', className = '', delay = 0, children, ...rest }: RevealProps) => {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) {
      setVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const style: CSSProperties = { transitionDelay: `${delay}ms` };
  return (
    <Tag ref={ref} className={`reveal ${visible ? 'is-visible' : ''} ${className}`} style={style} {...rest}>
      {children}
    </Tag>
  );
};

/* ---------- Count up to a number once visible ---------- */
export const CountUp = ({ to, duration = 1200, className = '' }: { to: number; duration?: number; className?: string }) => {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (reduced || !el || !('IntersectionObserver' in window)) return undefined;
    setValue(0);
    let frame = 0;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const startTime = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - startTime) / duration);
        setValue(Math.round(to * (1 - (1 - p) ** 3)));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, duration, reduced]);

  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
};

/* ---------- Typewriter that cycles through words ---------- */
interface TypewriterOptions {
  typeMs?: number;
  deleteMs?: number;
  pauseMs?: number;
}

export const useTypewriter = (
  words: string[],
  { typeMs = 70, deleteMs = 35, pauseMs = 1600 }: TypewriterOptions = {}
): string => {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [text, setText] = useState(words[0]);
  const [phase, setPhase] = useState<'typing' | 'pause' | 'deleting'>('pause');

  useEffect(() => {
    if (reduced || words.length < 2) {
      setText(words[0]);
      return undefined;
    }
    const word = words[index];
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (phase === 'pause') {
      timer = setTimeout(() => setPhase('deleting'), pauseMs);
    } else if (phase === 'deleting') {
      if (text.length === 0) {
        setIndex((i) => (i + 1) % words.length);
        setPhase('typing');
      } else {
        timer = setTimeout(() => setText(text.slice(0, -1)), deleteMs);
      }
    } else if (text.length < word.length) {
      timer = setTimeout(() => setText(word.slice(0, text.length + 1)), typeMs);
    } else {
      setPhase('pause');
    }
    return () => clearTimeout(timer);
  }, [words, index, text, phase, reduced, typeMs, deleteMs, pauseMs]);

  return text;
};

/* ---------- Live clock for a time zone ---------- */
export const useLocalTime = (timeZone: string): string | null => {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000 * 30);
    return () => clearInterval(id);
  }, []);
  if (!now) return null;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(now);
};

/* ---------- Copy to clipboard with a "copied" flag ---------- */
export const useCopy = (): [string | null, (text: string, key?: string) => Promise<void>] => {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (text: string, key: string = text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  };
  return [copied, copy];
};

/* ---------- Pulsing "online" status dot ---------- */
export const StatusDot = ({ className = '' }: { className?: string }) => (
  <span className={`relative inline-flex h-2.5 w-2.5 ${className}`} aria-hidden="true">
    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-term-green opacity-60" />
    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-term-green" />
  </span>
);

/* ---------- Segmented tabs ---------- */
export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface SegmentedProps<T extends string> {
  options: ReadonlyArray<T | SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  label: string;
}

export function Segmented<T extends string>({ options, value, onChange, label }: SegmentedProps<T>) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex rounded border border-line bg-sidebar p-0.5">
      {options.map((o) => {
        const opt: SegmentedOption<T> = typeof o === 'string' ? { value: o, label: o } : o;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={value === opt.value}
            onClick={() => onChange(opt.value)}
            className="tab-pill flex items-center gap-1.5"
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
