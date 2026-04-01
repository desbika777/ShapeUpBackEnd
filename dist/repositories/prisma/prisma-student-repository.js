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
    async create(input) {
        const created = await prisma.student.create({ data: { ...input, birthDate: new Date(input.birthDate) }, include: { plan: true } });
        return mapStudent(created);
    }
    async findById(id) {
        const student = await prisma.student.findUnique({ where: { id }, include: { plan: true } });
        return student ? mapStudent(student) : null;
    }
    async findByEmail(email) {
        const student = await prisma.student.findUnique({ where: { email }, include: { plan: true } });
        return student ? mapStudent(student) : null;
    }
    async findByCpf(cpf) {
        const student = await prisma.student.findUnique({ where: { cpf }, include: { plan: true } });
        return student ? mapStudent(student) : null;
    }
    async update(id, input) {
        const updated = await prisma.student.update({
            where: { id },
            data: { ...input, birthDate: new Date(input.birthDate) },
            include: { plan: true },
        });
        return mapStudent(updated);
    }
    async delete(id) {
        await prisma.student.delete({ where: { id } });
    }
    async countAll() {
        return prisma.student.count();
    }
    async countByPlan(planId) {
        return prisma.student.count({ where: { planId } });
    }
    async countNewInCurrentMonth() {
        const now = new Date();
        return prisma.student.count({
            where: {
                createdAt: {
                    gte: new Date(now.getFullYear(), now.getMonth(), 1),
                },
            },
        });
    }
    async findRecent(limit) {
        const students = await prisma.student.findMany({ take: limit, orderBy: { createdAt: 'desc' } });
        return students.map((student) => ({
            id: student.id,
            name: student.name,
            goal: student.goal,
            status: student.status,
            createdAt: student.createdAt.toISOString(),
        }));
    }
}
