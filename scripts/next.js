#!/usr/bin/env node
// @ts-check
// Runs the Next.js CLI with two fixes applied:
//  1. preloads ./node-compat.js (Node 25+ support for Next 12), including in worker processes;
//  2. on Windows, upper-cases the drive letter of the working directory. Starting from
//     `d:\...` instead of `D:\...` makes webpack load React twice ("Invalid hook call").
const { spawnSync } = require('child_process');
const path = require('path');

// Forward slashes: NODE_OPTIONS treats backslashes inside quotes as escapes.
const shim = path.join(__dirname, 'node-compat.js').replace(/\\/g, '/');
const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const env = {
  ...process.env,
  NODE_OPTIONS: `${process.env.NODE_OPTIONS || ''} --require "${shim}"`.trim(),
};

const result = spawnSync(
  process.execPath,
  [require.resolve('next/dist/bin/next'), ...process.argv.slice(2)],
  { stdio: 'inherit', cwd, env }
);

process.exit(result.status ?? 1);
