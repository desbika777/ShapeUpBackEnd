import { DashboardService } from '../services/dashboard-service.js';
export class DashboardController {
    service;
    constructor(service) {
        this.service = service;
    }
    getMetrics = async (request, response) => {
        const result = await this.service.getMetrics(request.userId ?? '');
        return response.status(200).json(result);
    };
}
