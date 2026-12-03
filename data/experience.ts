/**
 * EXPERIENCE
 * ----------
 * Newest first. `logo` is a path inside /public (or null for no logo).
 * `start`/`end` are years; use end: null for a current role.
 * `highlights` are optional short bullet points.
 */
import type { Experience } from '../types/content';
const experience: Experience[] = [
  {
    company: 'IASWE Solutions Pvt. Ltd. (InfiRaise)',
    logo: '/exp/iaswe.jpg',
    role: 'Full-Stack Web Developer',
    start: 2024,
    end: 2024,
    description:
      'Contributed to various projects as a full-stack web developer, with expertise in both front-end and back-end technologies. Collaborated with talented teams to build robust, user-friendly web applications with seamless functionality and a great user experience.',
    tags: ['Full-Stack', 'Web Apps', 'Teamwork'],
  },
  {
    company: 'Prolog Infotech',
    logo: '/exp/prolog.png',
    role: 'Data Analyst',
    start: 2023,
    end: 2023,
    description:
      "Worked as a Python developer specialising in data analysis. Used Python's data libraries to extract meaningful insights and drive informed decision-making for clients — from data preprocessing to visualisation.",
    tags: ['Python', 'Data Analysis', 'Visualisation'],
  },
  {
    company: 'Tuvoc Technologies (Previous: PHP Dots)',
    logo: '/exp/phpdots.jpg',
    role: 'Full-Stack Web Developer (Intern)',
    start: 2022,
    end: 2022,
    description:
      'Interned in Ahmedabad working with PHP and MySQL. Gained valuable experience in web development, database management and programming best practices.',
    tags: ['PHP', 'MySQL'],
  },
  {
    company: 'Freelancer',
    logo: null,
    role: 'Full-Stack Web Development',
    start: 2022,
    end: null,
    description:
      'Providing customised solutions to clients with Shopify, Python, Django, PHP and machine learning, adapting to whatever languages and technologies each project needs.',
    tags: ['Shopify', 'Django', 'PHP', 'Machine Learning'],
  },
];

export default experience;
