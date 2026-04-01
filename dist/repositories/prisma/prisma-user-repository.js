import { prisma } from '../../lib/prisma.js';
function mapUser(record) {
    return {
        id: record.id,
        name: record.name,
        email: record.email,
        passwordHash: record.passwordHash,
        cpf: record.cpf,
        createdAt: record.createdAt.toISOString(),
        updatedAt: record.updatedAt.toISOString(),
    };
}
function mapPasswordResetToken(record) {
    return {
        id: record.id,
        userId: record.userId,
        tokenHash: record.tokenHash,
        expiresAt: record.expiresAt.toISOString(),
        usedAt: record.usedAt?.toISOString() ?? null,
        createdAt: record.createdAt.toISOString(),
    };
}
export class PrismaUserRepository {
    async create(input) {
        const created = await prisma.user.create({ data: input });
        return mapUser(created);
    }
    async findByEmail(email) {
        const user = await prisma.user.findUnique({ where: { email } });
        return user ? mapUser(user) : null;
    }
    async findByCpf(cpf) {
        const user = await prisma.user.findUnique({ where: { cpf } });
        return user ? mapUser(user) : null;
    }
    async findById(id) {
        const user = await prisma.user.findUnique({ where: { id } });
        return user ? mapUser(user) : null;
    }
    async update(id, input) {
        const updated = await prisma.user.update({ where: { id }, data: input });
        return mapUser(updated);
    }
    async createPasswordResetToken(input) {
        const created = await prisma.passwordResetToken.create({ data: input });
        return mapPasswordResetToken(created);
    }
    async findPasswordResetTokenByHash(tokenHash) {
        const token = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
        return token ? mapPasswordResetToken(token) : null;
    }
    async markPasswordResetTokenUsed(id) {
        await prisma.passwordResetToken.update({
            where: { id },
            data: { usedAt: new Date() },
        });
    }
    async deletePasswordResetTokensByUserId(userId) {
        await prisma.passwordResetToken.deleteMany({ where: { userId } });
    }
}
