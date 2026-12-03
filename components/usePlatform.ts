import { useEffect, useState } from 'react';

export type Platform = 'mac' | 'windows' | 'linux' | 'other';

interface NavigatorUAData {
  platform?: string;
}

/** Best-effort OS detection. macOS and iOS/iPadOS both count as 'mac' (Apple-style UI). */
export const detectPlatform = (): Platform => {
  if (typeof navigator === 'undefined') return 'other';
  const uaData = (navigator as Navigator & { userAgentData?: NavigatorUAData }).userAgentData;
  const hint = `${uaData?.platform ?? ''} ${navigator.platform ?? ''} ${navigator.userAgent}`.toLowerCase();

  if (/iphone|ipad|ipod|mac/.test(hint)) return 'mac'; // iPadOS reports "MacIntel" too
  if (/win/.test(hint)) return 'windows';
  if (/linux|x11|cros/.test(hint) && !/android/.test(hint)) return 'linux';
  return 'other';
};

/** True on phones and tablets (iOS, iPadOS, Android, other touch-first devices). */
export const detectMobileDevice = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod|android|mobile|silk|kindle|blackberry|opera mini|iemobile/i.test(ua)) return true;
  // iPadOS 13+ reports itself as a Mac; a touch screen gives it away.
  if (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1) return true;
  // Fallback: a device whose only pointer is a finger.
  return typeof window !== 'undefined' && window.matchMedia?.('(hover: none) and (pointer: coarse)').matches === true;
};

export interface Device {
  platform: Platform;
  mobile: boolean;
}

/**
 * The visitor's platform and device type, or null until known. Detection only runs in the
 * browser, so the server render and first client render match (no hydration mismatch).
 */
export const useDevice = (): Device | null => {
  const [device, setDevice] = useState<Device | null>(null);
  useEffect(() => setDevice({ platform: detectPlatform(), mobile: detectMobileDevice() }), []);
  return device;
};

export const usePlatform = (): Platform | null => useDevice()?.platform ?? null;

/** Formats a shortcut for the platform: "Ctrl+Shift+P" → "⇧⌘P" on Apple devices. */
export const formatShortcut = (shortcut: string, platform: Platform | null): string => {
  if (platform !== 'mac') return shortcut;
  const keys = shortcut.split('+');
  const key = keys.pop() ?? '';
  const mods = keys
    .map((k) => ({ Ctrl: '⌘', Shift: '⇧', Alt: '⌥' }[k] ?? k))
    // macOS order: ⌃ ⌥ ⇧ ⌘
    .sort((a, b) => '⌃⌥⇧⌘'.indexOf(a) - '⌃⌥⇧⌘'.indexOf(b));
  return `${mods.join('')}${key}`;
};
