import { describe, expect, test } from '@jest/globals';
import vm from 'node:vm';
import { RetryPolicy } from '../../../../src/domain/value-objects/RetryPolicy.js';
import { ValidationError } from '../../../../src/domain/errors/ValidationError.js';

describe('RetryPolicy', () => {
  test('calcula atrasos exponenciais e respeita o limite máximo', () => {
    const policy = new RetryPolicy({
      maxAttempts: 5,
      initialDelayMs: 1_000,
      maxDelayMs: 3_000,
      backoffMultiplier: 2
    });

    expect(policy.delayForAttempt(1)).toBe(1_000);
    expect(policy.delayForAttempt(2)).toBe(2_000);
    expect(policy.delayForAttempt(3)).toBe(3_000);
    expect(policy.delayForAttempt(4)).toBe(3_000);
  });

  test('usa os valores padrão quando nenhuma configuração é fornecida', () => {
    const policy = new RetryPolicy();
    expect(policy.maxAttempts).toBe(3);
    expect(policy.initialDelayMs).toBe(1_000);
    expect(policy.maxDelayMs).toBe(30_000);
    expect(policy.backoffMultiplier).toBe(2);
  });

  test('aceita objetos de configuração simples de outro contexto JavaScript', () => {
    const options = vm.runInNewContext('({ maxAttempts: 2, initialDelayMs: 50, maxDelayMs: 100 })');
    expect(new RetryPolicy(options).maxAttempts).toBe(2);
  });

  test.each([null, 'invalid', 42, [], new Date()])(
    'rejeita configuração que não seja objeto simples: %s',
    (options) => expect(() => new RetryPolicy(options)).toThrow(ValidationError)
  );

  test('não permite novas tentativas depois do limite', () => {
    const policy = new RetryPolicy({ maxAttempts: 2 });
    expect(policy.canRetryAfter(1)).toBe(true);
    expect(policy.canRetryAfter(2)).toBe(false);
  });

  test('rejeita configuração inválida', () => {
    expect(() => new RetryPolicy({ maxAttempts: 0 })).toThrow(ValidationError);
    expect(() => new RetryPolicy({ maxAttempts: 11 })).toThrow(ValidationError);
    expect(() => new RetryPolicy({ maxDelayMs: 999, initialDelayMs: 1_000 })).toThrow(ValidationError);
  });

  test('rejeita número de tentativa inválido ao calcular atraso', () => {
    const policy = new RetryPolicy();
    expect(() => policy.delayForAttempt(0)).toThrow(ValidationError);
    expect(() => policy.delayForAttempt(1.5)).toThrow(ValidationError);
  });
});
