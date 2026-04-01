import { prisma } from '../../lib/prisma.js';
function meta(totalItems, page, pageSize) {
    return {
        page,
        pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
    };
}
function mapPlan(plan) {
    return {
        id: plan.id,
        name: plan.name,
        description: plan.description,
        price: plan.price.toNumber(),
        durationMonths: plan.durationMonths,
        status: plan.status,
        createdAt: plan.createdAt.toISOString(),
        updatedAt: plan.updatedAt.toISOString(),
    };
}
export class PrismaPlanRepository {
    async list(params) {
        const where = {
            ...(params.status ? { status: params.status } : {}),
            ...(params.search ? {
                OR: [
                    { name: { contains: params.search, mode: 'insensitive' } },
                    { description: { contains: params.search, mode: 'insensitive' } },
                ],
            } : {}),
        };
        const [items, totalItems] = await Promise.all([
            prisma.plan.findMany({
                skip: params.skip,
                take: params.pageSize,
                where,
                orderBy: { createdAt: 'desc' },
            }),
            prisma.plan.count({ where }),
        ]);
        return { data: items.map(mapPlan), meta: meta(totalItems, params.page, params.pageSize) };
    }
    async create(input) {
        const created = await prisma.plan.create({ data: input });
        return mapPlan(created);
    }
    async findById(id) {
        const plan = await prisma.plan.findUnique({ where: { id } });
        return plan ? mapPlan(plan) : null;
    }
    async update(id, input) {
        const updated = await prisma.plan.update({ where: { id }, data: input });
        return mapPlan(updated);
    }
    async delete(id) {
        await prisma.plan.delete({ where: { id } });
    }
    async countActive() {
        return prisma.plan.count({ where: { status: 'ACTIVE' } });
    }
    async countStudentsByPlan() {
        const plans = await prisma.plan.findMany({ include: { _count: { select: { students: true } } } });
        return plans.map((plan) => ({ name: plan.name, students: plan._count.students }));
    }
}
