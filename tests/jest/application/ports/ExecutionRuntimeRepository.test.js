import { describe, expect, test } from '@jest/globals';
import { ExecutionRepository } from '../../../../src/domain/ports/ExecutionRepository.js';
import { ExecutionRuntimeRepository } from '../../../../src/application/ports/ExecutionRuntimeRepository.js';
import { InMemoryExecutionRepository } from '../../../../src/infrastructure/repositories/InMemoryExecutionRepository.js';

describe('ExecutionRuntimeRepository (Application port)', () => {
  test('estende o contrato de persistência do Domain', () => {
    const runtime = new ExecutionRuntimeRepository();
    expect(runtime).toBeInstanceOf(ExecutionRepository);
    expect(typeof runtime.save).toBe('function');
    expect(typeof runtime.findById).toBe('function');
  });

  test('declara capacidades operacionais separadas do Domain', () => {
    const runtime = new ExecutionRuntimeRepository();
    expect(typeof runtime.acquireLease).toBe('function');
    expect(typeof runtime.renewLease).toBe('function');
    expect(typeof runtime.findDueForRetry).toBe('function');
    expect(typeof runtime.claimDueForRetry).toBe('function');
    expect(typeof runtime.claimStaleExecutions).toBe('function');
    expect(typeof runtime.countByStatus).toBe('function');
  });

  test('o adaptador em memória implementa a porta operacional', () => {
    const repository = new InMemoryExecutionRepository();
    expect(repository).toBeInstanceOf(ExecutionRuntimeRepository);
  });

  test('exige implementação concreta das operações operacionais', async () => {
    const runtime = new ExecutionRuntimeRepository();
    await expect(runtime.acquireLease({}, 1000)).rejects.toThrow(/deve ser implementado/);
    await expect(runtime.countByStatus()).rejects.toThrow(/deve ser implementado/);
  });
});
