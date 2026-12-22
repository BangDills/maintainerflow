import fs from 'node:fs';
import { triageIssue, checkRelease } from '../src/core.mjs';

const eventPath = process.env.GITHUB_EVENT_PATH;
const event = eventPath && fs.existsSync(eventPath) ? JSON.parse(fs.readFileSync(eventPath, 'utf8')) : {};
const command = process.env.INPUT_COMMAND || 'triage';

if (command === 'release-check') {
  const inputPath = process.env.MAINTAINERFLOW_RELEASE_FILE;
  if (!inputPath || !fs.existsSync(inputPath)) {
    console.error('MaintainerFlow: set MAINTAINERFLOW_RELEASE_FILE to a JSON release manifest.');
    process.exit(1);
  }
  const result = checkRelease(JSON.parse(fs.readFileSync(inputPath, 'utf8')));
  console.log(JSON.stringify(result, null, 2));
  if (!result.ok) process.exit(1);
} else {
  const issue = event.issue || event.pull_request;
  if (!issue?.number || !event.repository?.owner?.login || !event.repository?.name) {
    console.log('MaintainerFlow: no issue or pull_request event; nothing to triage.');
    process.exit(0);
  }
  const result = triageIssue({ ...issue, pull_request: event.pull_request ? issue : issue.pull_request }, { labelPrefix: process.env.MAINTAINERFLOW_LABEL_PREFIX || '' });
  const dryRun = process.env.MAINTAINERFLOW_DRY_RUN === 'true';
  console.log(`MaintainerFlow: ${result.priority} priority -> ${result.labels.join(', ')}`);
  if (dryRun || !process.env.GITHUB_TOKEN) process.exit(0);
  const { login: owner } = event.repository.owner;
  const repo = event.repository.name;
  const url = `https://api.github.com/repos/${owner}/${repo}/issues/${issue.number}/labels`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
      'content-type': 'application/json'
    },
    body: JSON.stringify({ labels: result.labels })
  });
  if (!response.ok) {
    console.error(`MaintainerFlow: GitHub label update failed (${response.status})`);
    process.exit(1);
  }
  console.log('MaintainerFlow: labels applied.');
}
