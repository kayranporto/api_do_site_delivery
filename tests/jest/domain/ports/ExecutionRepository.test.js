import { describe, expect, test } from '@jest/globals';
import { ExecutionRepository } from '../../../../src/domain/ports/ExecutionRepository.js';

describe('ExecutionRepository (Domain port)', () => {
  test('expõe somente persistência e recuperação do agregado', () => {
    const repository = new ExecutionRepository();
    expect(typeof repository.save).toBe('function');
    expect(typeof repository.createIfAbsent).toBe('function');
    expect(typeof repository.findById).toBe('function');
    expect(typeof repository.findByIdempotencyKey).toBe('function');
    expect(repository.acquireLease).toBeUndefined();
    expect(repository.renewLease).toBeUndefined();
    expect(repository.claimDueForRetry).toBeUndefined();
    expect(repository.claimStaleExecutions).toBeUndefined();
    expect(repository.countByStatus).toBeUndefined();
  });

  test('obriga o adaptador a implementar operações de persistência', async () => {
    const repository = new ExecutionRepository();
    await expect(repository.save({})).rejects.toThrow(/deve ser implementado/);
  });
});
