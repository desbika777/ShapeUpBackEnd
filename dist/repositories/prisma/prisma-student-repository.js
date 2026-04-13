import { prisma } from '../../lib/prisma.js';
function meta(totalItems, page, pageSize) {
    return {
        page,
        pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
    };
}
function mapStudent(student) {
    return {
        id: student.id,
        name: student.name,
        email: student.email,
        cpf: student.cpf,
        phone: student.phone,
        birthDate: student.birthDate.toISOString(),
        goal: student.goal,
        status: student.status,
        planId: student.planId,
        planName: student.plan?.name,
        createdAt: student.createdAt.toISOString(),
        updatedAt: student.updatedAt.toISOString(),
    };
}
export class PrismaStudentRepository {
    async list(params) {
        const rawSearch = params.search?.trim();
        const cpfDigits = rawSearch ? rawSearch.replace(/\D/g, '') : '';
        const where = {
            ownerId: params.ownerId,
            ...(params.status ? { status: params.status } : {}),
            ...(params.planId ? { planId: params.planId } : {}),
            ...(rawSearch ? {
                OR: [
                    { name: { contains: rawSearch, mode: 'insensitive' } },
                    { email: { contains: rawSearch, mode: 'insensitive' } },
                    ...(cpfDigits ? [{ cpf: { contains: cpfDigits } }] : []),
                ],
            } : {}),
        };
        const [items, totalItems] = await Promise.all([
            prisma.student.findMany({
                skip: params.skip,
                take: params.pageSize,
                where,
                include: { plan: true },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.student.count({ where }),
        ]);
        return { data: items.map(mapStudent), meta: meta(totalItems, params.page, params.pageSize) };
    }
    async create(ownerId, input) {
        const created = await prisma.student.create({
            data: {
                ownerId,
                ...input,
                birthDate: new Date(input.birthDate),
            },
            include: { plan: true },
        });
        return mapStudent(created);
    }
    async findById(ownerId, id) {
        const student = await prisma.student.findFirst({ where: { id, ownerId }, include: { plan: true } });
        return student ? mapStudent(student) : null;
    }
    async findByEmail(ownerId, email) {
        const student = await prisma.student.findUnique({
            where: { ownerId_email: { ownerId, email } },
            include: { plan: true },
        });
        return student ? mapStudent(student) : null;
    }
    async findByCpf(ownerId, cpf) {
        const student = await prisma.student.findUnique({
            where: { ownerId_cpf: { ownerId, cpf } },
            include: { plan: true },
        });
        return student ? mapStudent(student) : null;
    }
    async update(_ownerId, id, input) {
        const updated = await prisma.student.update({
            where: { id },
            data: { ...input, birthDate: new Date(input.birthDate) },
            include: { plan: true },
        });
        return mapStudent(updated);
    }
    async delete(_ownerId, id) {
        await prisma.student.delete({ where: { id } });
    }
    async countAll(ownerId) {
        return prisma.student.count({ where: { ownerId } });
    }
    async countByPlan(ownerId, planId) {
        return prisma.student.count({ where: { ownerId, planId } });
    }
    async countNewInCurrentMonth(ownerId) {
        const now = new Date();
        return prisma.student.count({
            where: {
                ownerId,
                createdAt: {
                    gte: new Date(now.getFullYear(), now.getMonth(), 1),
                },
            },
        });
    }
    async findRecent(ownerId, limit) {
        const students = await prisma.student.findMany({
            where: { ownerId },
            take: limit,
            orderBy: { createdAt: 'desc' },
        });
        return students.map((student) => ({
            id: student.id,
            name: student.name,
            goal: student.goal,
            status: student.status,
            createdAt: student.createdAt.toISOString(),
        }));
    }
}
