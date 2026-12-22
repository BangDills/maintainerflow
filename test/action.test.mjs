import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '..');
const action = path.join(root, 'dist', 'index.mjs');

function runAction(event, env = {}) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'maintainerflow-'));
  const eventPath = path.join(directory, 'event.json');
  fs.writeFileSync(eventPath, JSON.stringify(event));
  return spawnSync(process.execPath, [action], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, GITHUB_EVENT_PATH: eventPath, MAINTAINERFLOW_DRY_RUN: 'true', ...env }
  });
}

test('action triages an issue in dry-run mode', () => {
  const result = runAction({
    issue: { number: 7, title: 'Crash on startup', body: '', labels: [] },
    repository: { owner: { login: 'example' }, name: 'project' }
  });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /high priority/);
  assert.match(result.stdout, /priority:high/);
});

test('action accepts pull request events in dry-run mode', () => {
  const result = runAction({
    pull_request: { number: 8, title: 'Fix broken parser', body: '', labels: [] },
    repository: { owner: { login: 'example' }, name: 'project' }
  });
  assert.equal(result.status, 0);
  assert.match(result.stdout, /type:pull-request/);
});

test('release-check action returns a failure for an incomplete manifest', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'maintainerflow-release-'));
  const releasePath = path.join(directory, 'release.json');
  fs.writeFileSync(releasePath, JSON.stringify({ version: 'next', changelog: '' }));
  const result = spawnSync(process.execPath, [action], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, INPUT_COMMAND: 'release-check', MAINTAINERFLOW_RELEASE_FILE: releasePath }
  });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /version must use semver/);
});
