import { describe, expect, test } from '@jest/globals';
import {
  DomainError,
  ValidationError,
  BusinessRuleError,
  InvalidStateTransitionError,
  IntegrationInactiveError,
  RetryLimitExceededError
} from '../../../src/domain/index.js';

describe('Domain errors', () => {
  test('preserva a hierarquia e códigos estáveis', () => {
    const validation = new ValidationError('invalid');
    const business = new BusinessRuleError('not allowed');
    const transition = new InvalidStateTransitionError('running', 'cancel');
    const inactive = new IntegrationInactiveError('integration-1');
    const retry = new RetryLimitExceededError(3);

    expect(validation).toBeInstanceOf(DomainError);
    expect(validation.code).toBe('VALIDATION_ERROR');
    expect(business).toBeInstanceOf(DomainError);
    expect(business.code).toBe('BUSINESS_RULE_VIOLATION');
    expect(transition).toBeInstanceOf(BusinessRuleError);
    expect(transition.code).toBe('INVALID_STATE_TRANSITION');
    expect(inactive.code).toBe('INTEGRATION_INACTIVE');
    expect(retry.code).toBe('RETRY_LIMIT_EXCEEDED');
  });
});
