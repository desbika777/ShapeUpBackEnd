import { AppError } from '../core/app-error.js';
export class WorkoutService {
    workoutRepository;
    studentRepository;
    constructor(workoutRepository, studentRepository) {
        this.workoutRepository = workoutRepository;
        this.studentRepository = studentRepository;
    }
    list(page, pageSize, skip, filters) {
        return this.workoutRepository.list({ page, pageSize, skip, ...filters });
    }
    async create(input) {
        await this.validate(input);
        return this.workoutRepository.create(input);
    }
    async getById(id) {
        return this.ensureExists(id);
    }
    async update(id, input) {
        await this.ensureExists(id);
        await this.validate(input);
        return this.workoutRepository.update(id, input);
    }
    async delete(id) {
        await this.ensureExists(id);
        await this.workoutRepository.delete(id);
    }
    async ensureExists(id) {
        const workout = await this.workoutRepository.findById(id);
        if (!workout) {
            throw new AppError(404, 'Treino nao encontrado.');
        }
        return workout;
    }
    async validate(input) {
        const student = await this.studentRepository.findById(input.studentId);
        if (!student) {
            throw new AppError(400, 'Selecione um aluno valido para o treino.');
        }
        if (new Date(input.endDate) < new Date(input.startDate)) {
            throw new AppError(400, 'A data final nao pode ser anterior a data inicial.');
        }
    }
}
