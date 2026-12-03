import { describe, expect, test } from '@jest/globals';
import { OperationName } from '../../../../src/domain/value-objects/OperationName.js';
import { ValidationError } from '../../../../src/domain/errors/ValidationError.js';

describe('OperationName', () => {
  test('normaliza nomes de operação', () => {
    expect(new OperationName(' Customer.Create ').value).toBe('customer.create');
  });

  test.each(['', 'customer.', '.create', 'customer create', 'a'.repeat(101), null, 42])(
    'rejeita nome inválido: %s',
    (value) => expect(() => new OperationName(value)).toThrow(ValidationError)
  );

  test('compara por valor', () => {
    expect(new OperationName('customer.create').equals(new OperationName('CUSTOMER.CREATE'))).toBe(true);
  });
});
