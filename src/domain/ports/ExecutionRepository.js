/** Porta de saída do domínio: persistência e recuperação dos agregados Execution. */
export class ExecutionRepository {
  async save(_execution) {
    throw new Error('ExecutionRepository.save deve ser implementado por um adaptador.');
  }

  async createIfAbsent(_execution) {
    throw new Error('ExecutionRepository.createIfAbsent deve ser implementado por um adaptador.');
  }

  async findById(_executionId) {
    throw new Error('ExecutionRepository.findById deve ser implementado por um adaptador.');
  }

  async findByIdempotencyKey(_integrationId, _idempotencyKey) {
    throw new Error('ExecutionRepository.findByIdempotencyKey deve ser implementado por um adaptador.');
  }
}
