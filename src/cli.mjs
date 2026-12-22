#!/usr/bin/env node
import fs from 'node:fs';
import process from 'node:process';
import { triageIssue, checkRelease } from './core.mjs';

const [, , command, file] = process.argv;
function readJson(path) {
  if (!path || path === '-') return JSON.parse(fs.readFileSync(0, 'utf8'));
  return JSON.parse(fs.readFileSync(path, 'utf8'));
}

if (command === 'triage') {
  const event = readJson(file || process.env.GITHUB_EVENT_PATH);
  const result = triageIssue(event.issue || event, {});
  console.log(JSON.stringify(result, null, 2));
} else if (command === 'release-check') {
  const result = checkRelease(readJson(file));
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exitCode = 1;
} else {
  console.error('Usage: maintainerflow triage <event.json> | maintainerflow release-check <input.json>');
  process.exitCode = 2;
}
