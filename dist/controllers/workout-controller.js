import { workoutListSchema, workoutSchema } from '../services/schemas.js';
import { WorkoutService } from '../services/workout-service.js';
import { getPagination } from '../utils/pagination.js';
function routeId(request) {
    return Array.isArray(request.params.id) ? request.params.id[0] : request.params.id;
}
export class WorkoutController {
    service;
    constructor(service) {
        this.service = service;
    }
    list = async (request, response) => {
        const query = workoutListSchema.parse(request.query);
        const pagination = getPagination(query.page, query.pageSize);
        const result = await this.service.list(request.userId ?? '', pagination.page, pagination.pageSize, pagination.skip, {
            search: query.search,
            level: query.level,
            studentId: query.studentId,
        });
        return response.status(200).json(result);
    };
    getById = async (request, response) => {
        const result = await this.service.getById(request.userId ?? '', routeId(request));
        return response.status(200).json(result);
    };
    create = async (request, response) => {
        const payload = workoutSchema.parse(request.body);
        const result = await this.service.create(request.userId ?? '', payload);
        return response.status(201).json(result);
    };
    update = async (request, response) => {
        const payload = workoutSchema.parse(request.body);
        const result = await this.service.update(request.userId ?? '', routeId(request), payload);
        return response.status(200).json(result);
    };
    delete = async (request, response) => {
        await this.service.delete(request.userId ?? '', routeId(request));
        return response.status(204).send();
    };
}
