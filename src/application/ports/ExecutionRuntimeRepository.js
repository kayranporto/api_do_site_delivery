import { ExecutionRepository } from '../../domain/ports/ExecutionRepository.js';

/**
 * Porta da aplicação para coordenação operacional de execuções.
 * Mantém leases, agendamento de workers e métricas fora do contrato central do domínio.
 * A infraestrutura implementa esta porta junto com a persistência de Execution.
 */
export class ExecutionRuntimeRepository extends ExecutionRepository {
  async acquireLease(_execution, _leaseMs) {
    throw new Error('ExecutionRuntimeRepository.acquireLease deve ser implementado por um adaptador.');
  }

  async renewLease(_execution, _leaseMs) {
    throw new Error('ExecutionRuntimeRepository.renewLease deve ser implementado por um adaptador.');
  }

  async findDueForRetry(_now, _limit) {
    throw new Error('ExecutionRuntimeRepository.findDueForRetry deve ser implementado por um adaptador.');
  }

  async claimDueForRetry(_now, _limit, _leaseMs) {
    throw new Error('ExecutionRuntimeRepository.claimDueForRetry deve ser implementado por um adaptador.');
  }

  async claimStaleExecutions(_cutoff, _now, _limit, _leaseMs) {
    throw new Error('ExecutionRuntimeRepository.claimStaleExecutions deve ser implementado por um adaptador.');
  }

  async countByStatus() {
    throw new Error('ExecutionRuntimeRepository.countByStatus deve ser implementado por um adaptador.');
  }
}
