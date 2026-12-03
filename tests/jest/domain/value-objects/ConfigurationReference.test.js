import { describe, expect, test } from '@jest/globals';
import { ConfigurationReference } from '../../../../src/domain/value-objects/ConfigurationReference.js';
import { ValidationError } from '../../../../src/domain/errors/ValidationError.js';

describe('ConfigurationReference', () => {
  test('preserva e normaliza espaços externos da referência', () => {
    expect(new ConfigurationReference(' config:crm:production ').value).toBe('config:crm:production');
  });

  test.each(['', 'ab', ' with spaces ', null, 42])(
    'rejeita referência inválida: %s',
    (value) => expect(() => new ConfigurationReference(value)).toThrow(ValidationError)
  );
});
