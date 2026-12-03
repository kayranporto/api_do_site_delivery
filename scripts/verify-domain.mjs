import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  Execution,
  ExecutionStatus,
  Integration,
  RetryPolicy
} from '../src/domain/index.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const domainRoot = resolve(projectRoot, 'src/domain');

function listJavaScriptFiles(directory) {
  return readdirSync(directory).flatMap((entry) => {
    const absolutePath = resolve(directory, entry);
    return statSync(absolutePath).isDirectory()
      ? listJavaScriptFiles(absolutePath)
      : absolutePath.endsWith('.js') ? [absolutePath] : [];
  });
}

function resolveRelativeImport(importer, specifier) {
  const target = resolve(dirname(importer), specifier);
  const candidates = [target, target + '.js', resolve(target, 'index.js')];
  return candidates.find((candidate) => existsSync(candidate)) ?? null;
}

function verifyDomainBoundaries() {
  const files = listJavaScriptFiles(domainRoot);
  const violations = [];

  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    const lines = source.split(/\r?\n/);

    for (const [index, line] of lines.entries()) {
      const imports = [];
      const staticImport = line.match(/^\s*(?:import\s+.*?\s+from|export\s+.*?\s+from)\s+['"]([^'"]+)['"]/);
      const sideEffectImport = line.match(/^\s*import\s+['"]([^'"]+)['"]/);
      const dynamicImport = line.match(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/);
      const commonJsImport = line.match(/\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/);

      for (const match of [staticImport, sideEffectImport, dynamicImport, commonJsImport]) {
        if (match) imports.push(match[1]);
      }

      if (/\bimport\s*\(/.test(line) || /\brequire\s*\(/.test(line)) {
        violations.push(file + ':' + (index + 1) + ' usa carregamento dinâmico/CommonJS, proibido no Domain.');
      }

      for (const specifier of imports) {
        if (!specifier.startsWith('.')) {
          violations.push(file + ':' + (index + 1) + ' depende de módulo externo: ' + specifier);
          continue;
        }

        const target = resolveRelativeImport(file, specifier);
        if (!target) {
          violations.push(file + ':' + (index + 1) + ' importa caminho inexistente: ' + specifier);
          continue;
        }
        if (target !== domainRoot && !target.startsWith(domainRoot + sep)) {
          violations.push(file + ':' + (index + 1) + ' ultrapassa a fronteira de src/domain: ' + specifier);
        }
      }
    }

    if (/\bprocess\.env\b|\bglobalThis\b|\bfetch\s*\(/.test(source)) {
      violations.push(file + ' acessa ambiente global ou rede, proibido no Domain.');
    }
  }

  if (violations.length) {
    throw new Error('Falha nas fronteiras do Domain:\n' + violations.join('\n'));
  }

  console.log('Domain boundaries: OK (' + files.length + ' módulos verificados).');
}

verifyDomainBoundaries();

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
