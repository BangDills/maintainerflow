const PRIORITIES = new Map([
  ['security', 'critical'], ['vulnerability', 'critical'], ['data loss', 'critical'],
  ['crash', 'high'], ['regression', 'high'], ['broken', 'high'],
  ['documentation', 'low'], ['docs', 'low'], ['typo', 'low']
]);

export function classify(text = '') {
  const value = text.toLowerCase();
  for (const [keyword, priority] of PRIORITIES) {
    if (value.includes(keyword)) return priority;
  }
  return 'normal';
}

export function triageIssue(issue, config = {}) {
  const labels = new Set((issue.labels || []).map(label => typeof label === 'string' ? label : label.name));
  const priority = classify(`${issue.title || ''}\n${issue.body || ''}`);
  const prefix = config.labelPrefix || '';
  labels.add(`${prefix}priority:${priority}`);
  if (issue.pull_request) labels.add(`${prefix}type:pull-request`);
  else labels.add(`${prefix}type:issue`);
  return { priority, labels: [...labels].sort() };
}

export function checkRelease({ version, changelog = '', packageData = {} }) {
  const errors = [];
  if (!/^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version || '')) errors.push('version must use semver, for example 1.2.3');
  if (!changelog.trim()) errors.push('changelog is empty');
  if (packageData.private === true) errors.push('package is marked private');
  if (!packageData.license) errors.push('package license is missing');
  return { ok: errors.length === 0, errors };
}
