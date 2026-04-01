import type { WorkoutInput, WorkoutLevel } from '@shapeup/shared';
import { AppError } from '../core/app-error.js';
import type { IStudentRepository, IWorkoutRepository } from '../repositories/interfaces.js';

export class WorkoutService {
  constructor(
    private readonly workoutRepository: IWorkoutRepository,
    private readonly studentRepository: IStudentRepository,
  ) {}

  list(
    page: number,
    pageSize: number,
    skip: number,
    filters?: { search?: string; level?: WorkoutLevel; studentId?: string },
  ) {
    return this.workoutRepository.list({ page, pageSize, skip, ...filters });
  }

  async create(input: WorkoutInput) {
    await this.validate(input);
    return this.workoutRepository.create(input);
  }

  async getById(id: string) {
    return this.ensureExists(id);
  }

  async update(id: string, input: WorkoutInput) {
    await this.ensureExists(id);
    await this.validate(input);
    return this.workoutRepository.update(id, input);
  }

  async delete(id: string) {
    await this.ensureExists(id);
    await this.workoutRepository.delete(id);
  }

  async ensureExists(id: string) {
    const workout = await this.workoutRepository.findById(id);
    if (!workout) {
      throw new AppError(404, 'Treino nao encontrado.');
    }
    return workout;
  }

  private async validate(input: WorkoutInput) {
    const student = await this.studentRepository.findById(input.studentId);
    if (!student) {
      throw new AppError(400, 'Selecione um aluno valido para o treino.');
    }

    if (new Date(input.endDate) < new Date(input.startDate)) {
      throw new AppError(400, 'A data final nao pode ser anterior a data inicial.');
    }
  }
}
