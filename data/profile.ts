/**
 * PROFILE
 * -------
 * Your personal details. Everything on the site (home, about, resume,
 * contact, terminal, SEO) reads from here, so edit this one place.
 */
import type { Profile } from '../types/content';
const base: Omit<Profile, 'role'> = {
  name: 'Kaushal Patel',
  // Rotating titles in the home page hero (first one is used in titles/SEO)
  roles: ['Data Enthusiast', 'Full-Stack Developer', 'Python & Django Developer', 'Freelancer'],
  tagline: 'I turn data into insight and ideas into fast, friendly web apps.',
  summary: [
    'A computer science student with a strong passion for problem-solving and an avid interest in the latest technology trends. My skills in programming, data analysis and problem-solving have been honed, and the desire to apply them in a professional setting is strong.',
    'A proactive learner who is always seeking new challenges and opportunities to grow as a computer engineer — staying current with the latest trends and advancements in the field has been a top priority.',
  ],
  location: 'Gujarat, India',
  timezone: 'Asia/Kolkata', // used for the live local-time clock on the contact page
  email: 'work@kaushalpatel.com',
  status: 'Available for freelance projects', // set to '' to hide the status badge
  // Usernames used to fetch live data
  github: 'mrkaushal',
  devto: 'mrkaushal',
  // RSS feed of your blog; its newest articles appear on the Articles page. Set to '' to hide them.
  blogFeed: 'https://kaushalpatel.com/feed/',
  avatar: 'https://avatars.githubusercontent.com/mrkaushal',
  resume: {
    // Google Drive "preview" link (shown in the PDF viewer)
    view: 'https://drive.google.com/file/d/1MjbTow_DrS_IRcTVsEGFWLDVsC6Rr2Cf/preview',
    // Direct download link
    download:
      'https://drive.usercontent.google.com/uc?id=1MjbTow_DrS_IRcTVsEGFWLDVsC6Rr2Cf&export=download',
  },
};

// `role` (the first two roles) is used where a single title is shown.
const profile: Profile = { ...base, role: base.roles.slice(0, 2).join(' & ') };

export default profile;
