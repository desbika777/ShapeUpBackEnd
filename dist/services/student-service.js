import { AppError } from '../core/app-error.js';
import { isValidCpf, isValidEmail, normalizeCpf } from '../utils/validators.js';
export class StudentService {
    studentRepository;
    planRepository;
    constructor(studentRepository, planRepository) {
        this.studentRepository = studentRepository;
        this.planRepository = planRepository;
    }
    list(page, pageSize, skip, filters) {
        return this.studentRepository.list({ page, pageSize, skip, ...filters });
    }
    async create(input) {
        await this.validate(input);
        return this.studentRepository.create({ ...input, email: input.email.toLowerCase(), cpf: normalizeCpf(input.cpf) });
    }
    async getById(id) {
        return this.ensureExists(id);
    }
    async update(id, input) {
        await this.ensureExists(id);
        await this.validate(input, id);
        return this.studentRepository.update(id, { ...input, email: input.email.toLowerCase(), cpf: normalizeCpf(input.cpf) });
    }
    async delete(id) {
        await this.ensureExists(id);
        await this.studentRepository.delete(id);
    }
    async ensureExists(id) {
        const student = await this.studentRepository.findById(id);
        if (!student) {
            throw new AppError(404, 'Aluno nao encontrado.');
        }
        return student;
    }
    async validate(input, currentId) {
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
