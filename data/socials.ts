/**
 * SOCIAL LINKS
 * ------------
 * `social` picks the icon: website, email, github, linkedin, twitter,
 * instagram, telegram, devto. Unknown names get a generic link icon.
 */
import type { Social } from '../types/content';
const socials: Social[] = [
  { social: 'website', link: 'kaushalpatel.com', href: 'https://kaushalpatel.com' },
  { social: 'email', link: 'work@kaushalpatel.com', href: 'mailto:work@kaushalpatel.com' },
  { social: 'github', link: 'mrkaushal', href: 'https://github.com/mrkaushal' },
  { social: 'linkedin', link: 'mrkaushalp', href: 'https://www.linkedin.com/in/mrkaushalp/' },
  { social: 'twitter', link: 'mr_kaushal_p', href: 'https://www.twitter.com/mr_kaushal_p' },
  { social: 'instagram', link: 'mr.kaushal.p', href: 'https://www.instagram.com/mr.kaushal.p' },
  { social: 'telegram', link: 'mr_kaushal_p', href: 'https://t.me/mr_kaushal_p' },
];

export default socials;
