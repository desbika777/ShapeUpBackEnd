import { AppError } from '../core/app-error.js';
export class PlanService {
    repository;
    studentRepository;
    constructor(repository, studentRepository) {
        this.repository = repository;
        this.studentRepository = studentRepository;
    }
    list(ownerId, page, pageSize, skip, filters) {
        return this.repository.list({ ownerId, page, pageSize, skip, ...filters });
    }
    create(ownerId, input) {
        return this.repository.create(ownerId, input);
    }
    async getById(ownerId, id) {
        return this.ensureExists(ownerId, id);
    }
    async update(ownerId, id, input) {
        await this.ensureExists(ownerId, id);
        return this.repository.update(ownerId, id, input);
    }
    async delete(ownerId, id) {
        const resource = await this.ensureExists(ownerId, id);
        const linkedStudents = await this.studentRepository.countByPlan(ownerId, resource.id);
        if (linkedStudents > 0) {
            throw new AppError(409, 'Nao e possivel excluir um plano vinculado a alunos.');
        }
        await this.repository.delete(ownerId, id);
    }
    async ensureExists(ownerId, id) {
        const resource = await this.repository.findById(ownerId, id);
        if (!resource) {
            throw new AppError(404, 'Plano nao encontrado.');
        }
        return resource;
    }
}
