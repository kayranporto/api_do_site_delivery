import { describe, expect, test } from '@jest/globals';
import { SecretReference } from '../../../../src/domain/value-objects/SecretReference.js';
import { ValidationError } from '../../../../src/domain/errors/ValidationError.js';

describe('SecretReference', () => {
  test('aceita referências qualificadas por namespace', () => {
    expect(new SecretReference('vault:crm:api-key').value).toBe('vault:crm:api-key');
    expect(new SecretReference('projects/example/secrets/provider-key').value)
      .toBe('projects/example/secrets/provider-key');
  });

  test('rejeita identificadores opacos sem namespace', () => {
    expect(() => new SecretReference('secret12345678')).toThrow(ValidationError);
    expect(() => new SecretReference('plain-token-value')).toThrow(ValidationError);
  });

  test('rejeita valores que não sejam texto', () => {
    expect(() => new SecretReference(null)).toThrow(ValidationError);
  });
});
