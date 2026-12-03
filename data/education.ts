/**
 * EDUCATION
 * ---------
 * Newest first. `logo` is a path inside /public.
 */
import type { Education } from '../types/content';
const education: Education[] = [
  {
    school: 'CHARUSAT University, Anand',
    logo: '/edu/charusat.jpg',
    degree: 'B.Tech — Computer Science',
    start: 2021,
    end: 2024,
    grade: 'CGPA 8.11',
    description:
      'Attended the Blockchain Technology workshop, took part in the 30 Days of Google Cloud challenge, and participated in hackathons and other events.',
  },
  {
    school: 'Amity University Online',
    logo: '/edu/amity.png',
    degree: 'B.B.A. — General',
    start: 2021,
    end: 2024,
    grade: 'SGPA 8.00',
    description:
      'Completed an Advanced Excel course as part of the B.B.A. and attended workshops held by working professionals.',
  },
  {
    school: 'Gujarat Technological University',
    logo: '/edu/gtu.png',
    degree: 'Diploma — Computer Engineering',
    start: 2018,
    end: 2021,
    grade: 'CGPA 9.50',
    description:
      'Diploma from OM Institute of Engineering & Technology, Junagadh. Built many projects, including a Hospital Management System with Django.',
  },
];

export default education;
