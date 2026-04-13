import { AppError } from '../core/app-error.js';
import { isValidCpf, isValidEmail, normalizeCpf } from '../utils/validators.js';
export class StudentService {
    studentRepository;
    planRepository;
    constructor(studentRepository, planRepository) {
        this.studentRepository = studentRepository;
        this.planRepository = planRepository;
    }
    list(ownerId, page, pageSize, skip, filters) {
        return this.studentRepository.list({ ownerId, page, pageSize, skip, ...filters });
    }
    async create(ownerId, input) {
        await this.validate(ownerId, input);
        return this.studentRepository.create(ownerId, { ...input, email: input.email.toLowerCase(), cpf: normalizeCpf(input.cpf) });
    }
    async getById(ownerId, id) {
        return this.ensureExists(ownerId, id);
    }
    async update(ownerId, id, input) {
        await this.ensureExists(ownerId, id);
        await this.validate(ownerId, input, id);
        return this.studentRepository.update(ownerId, id, { ...input, email: input.email.toLowerCase(), cpf: normalizeCpf(input.cpf) });
    }
    async delete(ownerId, id) {
        await this.ensureExists(ownerId, id);
        await this.studentRepository.delete(ownerId, id);
    }
    async ensureExists(ownerId, id) {
        const student = await this.studentRepository.findById(ownerId, id);
        if (!student) {
            throw new AppError(404, 'Aluno nao encontrado.');
        }
        return student;
    }
    async validate(ownerId, input, currentId) {
        if (!isValidEmail(input.email)) {
            throw new AppError(400, 'Informe um e-mail valido para o aluno.');
        }
        if (!isValidCpf(input.cpf)) {
            throw new AppError(400, 'Informe um CPF valido para o aluno.');
        }
        const plan = await this.planRepository.findById(ownerId, input.planId);
        if (!plan) {
            throw new AppError(400, 'Selecione um plano valido para o aluno.');
        }
        const normalizedCpf = normalizeCpf(input.cpf);
        const [emailOwner, cpfOwner] = await Promise.all([
            this.studentRepository.findByEmail(ownerId, input.email.toLowerCase()),
            this.studentRepository.findByCpf(ownerId, normalizedCpf),
        ]);
        if (emailOwner && emailOwner.id !== currentId) {
            throw new AppError(409, 'Ja existe um aluno com este e-mail.');
        }
        if (cpfOwner && cpfOwner.id !== currentId) {
            throw new AppError(409, 'Ja existe um aluno com este CPF.');
        }
    }
}
