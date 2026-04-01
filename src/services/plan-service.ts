import type { PlanInput, PlanStatus } from '@shapeup/shared';
import { AppError } from '../core/app-error.js';
import type { IPlanRepository, IStudentRepository } from '../repositories/interfaces.js';

export class PlanService {
  constructor(
    private readonly repository: IPlanRepository,
    private readonly studentRepository: IStudentRepository,
  ) {}

  list(
    page: number,
    pageSize: number,
    skip: number,
    filters?: { search?: string; status?: PlanStatus },
  ) {
    return this.repository.list({ page, pageSize, skip, ...filters });
  }

  create(input: PlanInput) {
    return this.repository.create(input);
  }

  async getById(id: string) {
    return this.ensureExists(id);
  }

  async update(id: string, input: PlanInput) {
    await this.ensureExists(id);
    return this.repository.update(id, input);
  }

  async delete(id: string) {
    const resource = await this.ensureExists(id);
    const linkedStudents = await this.studentRepository.countByPlan(resource.id);

    if (linkedStudents > 0) {
      throw new AppError(409, 'Nao e possivel excluir um plano vinculado a alunos.');
    }

    await this.repository.delete(id);
  }

  async ensureExists(id: string) {
    const resource = await this.repository.findById(id);
    if (!resource) {
      throw new AppError(404, 'Plano nao encontrado.');
    }
    return resource;
  }
}
