import { AppError } from '../core/app-error.js';
export class PlanService {
    repository;
    studentRepository;
    constructor(repository, studentRepository) {
        this.repository = repository;
        this.studentRepository = studentRepository;
    }
    list(page, pageSize, skip, filters) {
        return this.repository.list({ page, pageSize, skip, ...filters });
    }
    create(input) {
        return this.repository.create(input);
    }
    async getById(id) {
        return this.ensureExists(id);
    }
    async update(id, input) {
        await this.ensureExists(id);
        return this.repository.update(id, input);
    }
    async delete(id) {
        const resource = await this.ensureExists(id);
        const linkedStudents = await this.studentRepository.countByPlan(resource.id);
        if (linkedStudents > 0) {
            throw new AppError(409, 'Nao e possivel excluir um plano vinculado a alunos.');
        }
        await this.repository.delete(id);
    }
    async ensureExists(id) {
        const resource = await this.repository.findById(id);
        if (!resource) {
            throw new AppError(404, 'Plano nao encontrado.');
        }
        return resource;
    }
}
