import { AuthService } from '../services/auth-service.js';
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema, updateUserSchema, } from '../services/schemas.js';
export class AuthController {
    service;
    constructor(service) {
        this.service = service;
    }
    register = async (request, response) => {
        const payload = registerSchema.parse(request.body);
        const result = await this.service.register(payload);
        return response.status(201).json(result);
    };
    login = async (request, response) => {
        const payload = loginSchema.parse(request.body);
        const result = await this.service.login(payload);
        return response.status(200).json(result);
    };
    forgotPassword = async (request, response) => {
        const payload = forgotPasswordSchema.parse(request.body);
        const result = await this.service.requestPasswordReset(payload);
        return response.status(200).json(result);
    };
    resetPassword = async (request, response) => {
        const payload = resetPasswordSchema.parse(request.body);
        const result = await this.service.resetPassword(payload);
        return response.status(200).json(result);
    };
    me = async (request, response) => {
        const result = await this.service.getCurrentUser(request.userId ?? '');
        return response.status(200).json(result);
    };
    update = async (request, response) => {
        const payload = updateUserSchema.parse(request.body);
        const result = await this.service.updateProfile(request.userId ?? '', payload);
        return response.status(200).json(result);
    };
}
