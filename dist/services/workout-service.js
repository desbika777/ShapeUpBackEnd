import { AppError } from '../core/app-error.js';
export class WorkoutService {
    workoutRepository;
    studentRepository;
    constructor(workoutRepository, studentRepository) {
        this.workoutRepository = workoutRepository;
        this.studentRepository = studentRepository;
    }
    list(ownerId, page, pageSize, skip, filters) {
        return this.workoutRepository.list({ ownerId, page, pageSize, skip, ...filters });
    }
    async create(ownerId, input) {
        await this.validate(ownerId, input);
        return this.workoutRepository.create(ownerId, input);
    }
    async getById(ownerId, id) {
        return this.ensureExists(ownerId, id);
    }
    async update(ownerId, id, input) {
        await this.ensureExists(ownerId, id);
        await this.validate(ownerId, input);
        return this.workoutRepository.update(ownerId, id, input);
    }
    async delete(ownerId, id) {
        await this.ensureExists(ownerId, id);
        await this.workoutRepository.delete(ownerId, id);
    }
    async ensureExists(ownerId, id) {
        const workout = await this.workoutRepository.findById(ownerId, id);
        if (!workout) {
            throw new AppError(404, 'Treino nao encontrado.');
        }
        return workout;
    }
    async validate(ownerId, input) {
        const student = await this.studentRepository.findById(ownerId, input.studentId);
        if (!student) {
            throw new AppError(400, 'Selecione um aluno valido para o treino.');
        }
        if (new Date(input.endDate) < new Date(input.startDate)) {
            throw new AppError(400, 'A data final nao pode ser anterior a data inicial.');
        }
    }
}
