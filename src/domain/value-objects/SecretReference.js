import { ValidationError } from '../errors/ValidationError.js';

/**
 * Identificador de segredo mantido fora do domínio.
 * Os esquemas env: e vault: são aceitos; valores de credenciais em texto puro não são referências.
 */
export class SecretReference {
  #value;

  constructor(value) {
    if (typeof value !== 'string') {
      throw new ValidationError('SecretReference deve ser um identificador de segredo.');
    }

    const normalized = value.trim();
    if (!/^(?:env|vault):[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,126}$/.test(normalized)) {
      throw new ValidationError('SecretReference deve usar uma referência env: ou vault:, nunca uma credencial direta.');
    }

    this.#value = normalized;
    Object.freeze(this);
  }

  get value() { return this.#value; }

  toString() { return this.#value; }

  toJSON() { return this.#value; }
}
