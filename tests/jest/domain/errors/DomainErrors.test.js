import { describe, expect, test } from '@jest/globals';
import { DomainError } from '../../../../src/domain/errors/DomainError.js';
import { ValidationError } from '../../../../src/domain/errors/ValidationError.js';
import { BusinessRuleError } from '../../../../src/domain/errors/BusinessRuleError.js';
import { InvalidStateTransitionError } from '../../../../src/domain/errors/InvalidStateTransitionError.js';
import { IntegrationInactiveError } from '../../../../src/domain/errors/IntegrationInactiveError.js';
import { RetryLimitExceededError } from '../../../../src/domain/errors/RetryLimitExceededError.js';

describe('Domain errors', () => {
  test('preserva nome, código e causa', () => {
    const cause = new Error('original');
    const error = new DomainError('Falha de domínio', { code: 'CUSTOM_DOMAIN_ERROR', cause });
    expect(error).toBeInstanceOf(Error);
    expect(error.name).toBe('DomainError');
    expect(error.code).toBe('CUSTOM_DOMAIN_ERROR');
    expect(error.cause).toBe(cause);
  });

  test.each([
    [new ValidationError('inválido'), 'VALIDATION_ERROR'],
    [new BusinessRuleError('regra violada'), 'BUSINESS_RULE_VIOLATION'],
    [new InvalidStateTransitionError('pending', 'succeed'), 'INVALID_STATE_TRANSITION'],
    [new IntegrationInactiveError('integration-1'), 'INTEGRATION_INACTIVE'],
    [new RetryLimitExceededError(3), 'RETRY_LIMIT_EXCEEDED']
  ])('expõe o código estável %s', (error, code) => {
    expect(error).toBeInstanceOf(DomainError);
    expect(error.code).toBe(code);
    expect(error.message.length).toBeGreaterThan(0);
  });

  test('expõe contexto útil nas exceções de negócio', () => {
    const transition = new InvalidStateTransitionError('pending', 'succeed');
    const inactive = new IntegrationInactiveError('integration-42');
    const retries = new RetryLimitExceededError(4);
    expect(transition.from).toBe('pending');
    expect(transition.action).toBe('succeed');
    expect(inactive.integrationId).toBe('integration-42');
    expect(retries.maxAttempts).toBe(4);
  });
});
