import type { NextApiRequest, NextApiResponse } from 'next';
import { projects } from '../../data';

export const getProjects = () => projects;

export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  res.json(getProjects());
}
