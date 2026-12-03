import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, extname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Execution,
  ExecutionStatus,
  Integration,
  RetryPolicy
} from '../src/domain/index.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const domainRoot = resolve(projectRoot, 'src/domain');

async function javascriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) return javascriptFiles(path);
    return entry.isFile() && extname(entry.name) === '.js' ? [path] : [];
  }));
  return nested.flat();
}

async function verifyDomainBoundaries() {
  const files = await javascriptFiles(domainRoot);
  const violations = [];

  for (const file of files) {
    const source = await readFile(file, 'utf8');
    const importPattern = /(?:\bimport\s+(?:[^'"]*?\s+from\s+)?|\bexport\s+[^'"]*?\s+from\s+)['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
    for (const match of source.matchAll(importPattern)) {
      const specifier = match[1] ?? match[2];
      if (!specifier.startsWith('.')) {
        violations.push(`${relative(projectRoot, file)} imports external module "${specifier}"`);
        continue;
      }
      const target = resolve(dirname(file), specifier);
      const fromDomain = relative(domainRoot, target);
      if (fromDomain === '..' || fromDomain.startsWith(`..${sep}`) || fromDomain.startsWith(sep)) {
        violations.push(`${relative(projectRoot, file)} imports outside src/domain: "${specifier}"`);
      }
    }
  }

  assert.deepEqual(violations, [], `Domain boundary violations:\n${violations.join('\n')}`);
  console.log(`Domain architecture boundaries: OK (${files.length} files checked)`);
}

await verifyDomainBoundaries();

const integration = new Integration({
  id: 'integration-smoke',
  name: 'Serviço externo de exemplo',
  providerKey: 'example-provider',
  configurationReference: 'config:example:default',
  secretReference: 'vault:example:credential',
  createdAt: new Date('2026-01-01T00:00:00.000Z')
});

assert.equal(integration.status, 'inactive');
integration.activate(new Date('2026-01-01T00:01:00.000Z'));
integration.assertCanExecute();

const execution = new Execution({
  id: 'execution-smoke',
  integrationId: integration.id,
  operationName: 'records.create',
  input: { record: { title: 'Example' } },
  idempotencyKey: 'smoke-12345678',
  retryPolicy: new RetryPolicy({ maxAttempts: 2, initialDelayMs: 500, maxDelayMs: 500 }),
  createdAt: new Date('2026-01-01T00:02:00.000Z')
});

execution.startAttempt(new Date('2026-01-01T00:02:01.000Z'));
execution.fail({
  failedAt: new Date('2026-01-01T00:02:02.000Z'),
  errorCode: 'TEMPORARY_FAILURE',
  retryable: true
});
assert.equal(execution.status, ExecutionStatus.RETRY_SCHEDULED);
assert.equal(execution.nextAttemptAt.toISOString(), '2026-01-01T00:02:02.500Z');
execution.startAttempt(new Date('2026-01-01T00:02:02.500Z'));
execution.succeed({ completedAt: new Date('2026-01-01T00:02:03.000Z') });
assert.equal(execution.status, ExecutionStatus.SUCCEEDED);
assert.equal(execution.attemptCount, 2);

console.log('Domain smoke test: OK');
