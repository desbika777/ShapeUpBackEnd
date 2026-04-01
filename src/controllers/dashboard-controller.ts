import type { Request, Response } from 'express';
import { DashboardService } from '../services/dashboard-service.js';

export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  getMetrics = async (_request: Request, response: Response) => {
    const result = await this.service.getMetrics();
    return response.status(200).json(result);
  };
}
