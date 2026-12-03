import { describe, expect, test } from '@jest/globals';
import { ConfigurationReference } from '../../../../src/domain/value-objects/ConfigurationReference.js';
import { IdempotencyKey } from '../../../../src/domain/value-objects/IdempotencyKey.js';
import { OperationName } from '../../../../src/domain/value-objects/OperationName.js';
import { ValidationError } from '../../../../src/domain/errors/ValidationError.js';

describe('ConfigurationReference', () => {
  test('normaliza espaços externos e serializa a referência', () => {
    const reference = new ConfigurationReference(' config:crm:production ');
    expect(reference.value).toBe('config:crm:production');
    expect(reference.toJSON()).toBe(reference.value);
  });

  test('rejeita referências inválidas', () => {
    for (const value of [null, 12, 'ab', 'invalid reference']) {
      expect(() => new ConfigurationReference(value)).toThrow(ValidationError);
    }
  });
});

describe('IdempotencyKey', () => {
  test('normaliza, compara e serializa chaves', () => {
    const key = new IdempotencyKey(' request-12345678 ');
    expect(key.value).toBe('request-12345678');
    expect(key.equals(new IdempotencyKey('request-12345678'))).toBe(true);
    expect(key.toJSON()).toBe(key.value);
  });

  test('rejeita chaves fora do formato', () => {
    for (const value of [null, 12, 'short', 'invalid key']) {
      expect(() => new IdempotencyKey(value)).toThrow(ValidationError);
    }
  });
});

describe('OperationName', () => {
  test('normaliza nomes e compara valores', () => {
    const name = new OperationName(' Customer.Create ');
    expect(name.value).toBe('customer.create');
    expect(name.equals(new OperationName('customer.create'))).toBe(true);
  });

  test('rejeita nomes inválidos', () => {
    for (const value of [null, 12, '.customer', 'customer..create', 'customer create', 'a'.repeat(101)]) {
      expect(() => new OperationName(value)).toThrow(ValidationError);
    }
  });
});
