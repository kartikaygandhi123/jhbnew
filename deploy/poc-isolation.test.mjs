import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const read = (path) => readFileSync(path, 'utf8');
const pocFiles = ['.github/workflows/deploy-poc.yml', 'deploy/activate-poc-release.sh', 'deploy/jhb-poc.service'];

test('POC deployment never references production paths, service, port or secrets', () => {
  for (const file of pocFiles) {
    const text = read(file).replace(/^\s*#.*$/gm, '').replace(/\[\[ "\$root" != .*$/m, '');
    assert.doesNotMatch(text, /\/srv\/jhb(?!-poc)/, `${file}: production release path`);
    assert.doesNotMatch(text, /\/etc\/jhb(?!-poc)/, `${file}: production environment file`);
    assert.doesNotMatch(text, /systemctl\s+\w+\s+jhb(?!-poc)\b/, `${file}: production service`);
    assert.doesNotMatch(text, /\b3000\b/, `${file}: production port`);
    assert.doesNotMatch(text, /secrets\.(?!POC_)/, `${file}: non-POC secret`);
    assert.doesNotMatch(text, /activate-release\.sh|jhb-production|environment: production/, `${file}: production deployment reference`);
  }
});

test('POC workflow runs only for the POC branch and the POC backend', () => {
  const workflow = read('.github/workflows/deploy-poc.yml');
  assert.match(workflow, /on:\n  push:\n    branches: \[poc-self-hosted\]\npermissions:/);
  assert.doesNotMatch(workflow, /workflow_dispatch|pull_request|schedule|\bmain\b/);
  assert.match(workflow, /JHB_BACKEND_TARGET: poc/);
  assert.match(workflow, /SUPABASE_URL: https:\/\/poc-api\.jaihindbharat\.com/);
  assert.doesNotMatch(workflow, /SERVICE_ROLE/);
});

test('production workflow stays on main and never selects the POC', () => {
  const production = read('.github/workflows/deploy-vps.yml');
  assert.match(production, /branches: \[main\]/);
  assert.doesNotMatch(production, /poc/i);
});
