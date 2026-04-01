import type { StudentInput, StudentStatus } from '@shapeup/shared';
import { AppError } from '../core/app-error.js';
import type { IPlanRepository, IStudentRepository } from '../repositories/interfaces.js';
import { isValidCpf, isValidEmail, normalizeCpf } from '../utils/validators.js';

export class StudentService {
  constructor(
    private readonly studentRepository: IStudentRepository,
    private readonly planRepository: IPlanRepository,
  ) {}

  list(
    page: number,
    pageSize: number,
    skip: number,
    filters?: { search?: string; status?: StudentStatus; planId?: string },
  ) {
    return this.studentRepository.list({ page, pageSize, skip, ...filters });
  }

  async create(input: StudentInput) {
    await this.validate(input);
    return this.studentRepository.create({ ...input, email: input.email.toLowerCase(), cpf: normalizeCpf(input.cpf) });
  }

  async getById(id: string) {
    return this.ensureExists(id);
  }

  async update(id: string, input: StudentInput) {
    await this.ensureExists(id);
    await this.validate(input, id);
    return this.studentRepository.update(id, { ...input, email: input.email.toLowerCase(), cpf: normalizeCpf(input.cpf) });
  }

  async delete(id: string) {
    await this.ensureExists(id);
    await this.studentRepository.delete(id);
  }

  async ensureExists(id: string) {
    const student = await this.studentRepository.findById(id);
    if (!student) {
      throw new AppError(404, 'Aluno nao encontrado.');
    }
    return student;
  }

  private async validate(input: StudentInput, currentId?: string) {
    if (!isValidEmail(input.email)) {
      throw new AppError(400, 'Informe um e-mail valido para o aluno.');
    }

    if (!isValidCpf(input.cpf)) {
      throw new AppError(400, 'Informe um CPF valido para o aluno.');
    }

    const plan = await this.planRepository.findById(input.planId);
    if (!plan) {
      throw new AppError(400, 'Selecione um plano valido para o aluno.');
    }

    const normalizedCpf = normalizeCpf(input.cpf);
    const [emailOwner, cpfOwner] = await Promise.all([
      this.studentRepository.findByEmail(input.email.toLowerCase()),
      this.studentRepository.findByCpf(normalizedCpf),
    ]);

    if (emailOwner && emailOwner.id !== currentId) {
      throw new AppError(409, 'Ja existe um aluno com este e-mail.');
    }

    if (cpfOwner && cpfOwner.id !== currentId) {
      throw new AppError(409, 'Ja existe um aluno com este CPF.');
    }
  }
}
