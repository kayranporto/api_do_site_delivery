import { describe, expect, test } from '@jest/globals';
import { SecretReference } from '../../../../src/domain/value-objects/SecretReference.js';
import { ValidationError } from '../../../../src/domain/errors/ValidationError.js';

describe('SecretReference', () => {
  test('aceita referência de variável de ambiente', () => {
    expect(new SecretReference('env:PROVIDER_API_TOKEN').value).toBe('env:PROVIDER_API_TOKEN');
  });

  test('aceita referência curta de variável de ambiente', () => {
    expect(new SecretReference('env:A').value).toBe('env:A');
  });

  test('aceita referência namespaced de cofre de segredos', () => {
    expect(new SecretReference('vault:crm:api-key').value).toBe('vault:crm:api-key');
  });

  test.each(['raw-secret-value', 'sk_live_12345678', 'secret:api-key', 'env:', 'vault:', 'aws:secret', null, 42])(
    'rejeita segredo sem referência qualificada: %s',
    (value) => expect(() => new SecretReference(value)).toThrow(ValidationError)
  );
});
