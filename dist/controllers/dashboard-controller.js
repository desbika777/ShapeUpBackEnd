import { DashboardService } from '../services/dashboard-service.js';
export class DashboardController {
    service;
    constructor(service) {
        this.service = service;
    }
    getMetrics = async (_request, response) => {
        const result = await this.service.getMetrics();
        return response.status(200).json(result);
    };
}
