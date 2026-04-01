import type { Request, Response } from 'express';
import { studentListSchema, studentSchema } from '../services/schemas.js';
import { StudentService } from '../services/student-service.js';
import { getPagination } from '../utils/pagination.js';

function routeId(request: Request) {
  return Array.isArray(request.params.id) ? request.params.id[0] : request.params.id;
}

export class StudentController {
  constructor(private readonly service: StudentService) {}

  list = async (request: Request, response: Response) => {
    const query = studentListSchema.parse(request.query);
    const pagination = getPagination(query.page, query.pageSize);
    const result = await this.service.list(pagination.page, pagination.pageSize, pagination.skip, {
      search: query.search,
      status: query.status,
      planId: query.planId,
    });
    return response.status(200).json(result);
  };

  getById = async (request: Request, response: Response) => {
    const result = await this.service.getById(routeId(request));
    return response.status(200).json(result);
  };

  create = async (request: Request, response: Response) => {
    const payload = studentSchema.parse(request.body);
    const result = await this.service.create(payload);
    return response.status(201).json(result);
  };

  update = async (request: Request, response: Response) => {
    const payload = studentSchema.parse(request.body);
    const result = await this.service.update(routeId(request), payload);
    return response.status(200).json(result);
  };

  delete = async (request: Request, response: Response) => {
    await this.service.delete(routeId(request));
    return response.status(204).send();
  };
}
