import { describe, expect, test } from '@jest/globals';
import { IdempotencyKey } from '../../../../src/domain/value-objects/IdempotencyKey.js';
import { ValidationError } from '../../../../src/domain/errors/ValidationError.js';

describe('IdempotencyKey', () => {
  test('normaliza espaços externos e compara por valor', () => {
    const first = new IdempotencyKey(' request-12345678 ');
    const second = new IdempotencyKey('request-12345678');
    expect(first.value).toBe('request-12345678');
    expect(first.equals(second)).toBe(true);
  });

  test.each(['short', 'has spaces-123', 'invalid/value-123', '', null, 42])(
    'rejeita chave inválida: %s',
    (value) => expect(() => new IdempotencyKey(value)).toThrow(ValidationError)
  );
});
