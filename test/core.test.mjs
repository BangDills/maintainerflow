import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, triageIssue, checkRelease } from '../src/core.mjs';

test('classifies security reports as critical', () => assert.equal(classify('possible security vulnerability'), 'critical'));
test('adds stable labels without removing existing labels', () => {
  const result = triageIssue({ title: 'Docs typo', body: '', labels: ['good first issue'] });
  assert.deepEqual(result.labels, ['good first issue', 'priority:low', 'type:issue']);
});
test('accepts a complete release', () => {
  assert.deepEqual(checkRelease({ version: '1.2.3', changelog: '# 1.2.3', packageData: { license: 'MIT' } }), { ok: true, errors: [] });
});
test('rejects an incomplete release', () => assert.equal(checkRelease({ version: 'next', changelog: '' }).ok, false));

test('labels pull requests with a stable type', () => {
  const result = triageIssue({ title: 'Regression in parser', body: '', pull_request: { url: 'https://github.com/example/project/pull/1' } });
  assert.deepEqual(result.labels, ['priority:high', 'type:pull-request']);
});

test('supports namespaced labels', () => {
  const result = triageIssue({ title: 'Small docs typo', body: '' }, { labelPrefix: 'team:' });
  assert.deepEqual(result.labels, ['team:priority:low', 'team:type:issue']);
});
