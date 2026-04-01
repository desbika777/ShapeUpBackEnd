import { prisma } from '../../lib/prisma.js';
function meta(totalItems, page, pageSize) {
    return {
        page,
        pageSize,
        totalItems,
        totalPages: Math.max(1, Math.ceil(totalItems / pageSize)),
    };
}
function mapWorkout(workout) {
    return {
        id: workout.id,
        studentId: workout.studentId,
        studentName: workout.student?.name,
        title: workout.title,
        objective: workout.objective,
        level: workout.level,
        notes: workout.notes,
        startDate: workout.startDate.toISOString(),
        endDate: workout.endDate.toISOString(),
        createdAt: workout.createdAt.toISOString(),
        updatedAt: workout.updatedAt.toISOString(),
    };
}
export class PrismaWorkoutRepository {
    async list(params) {
        const rawSearch = params.search?.trim();
        const where = {
            ...(params.level ? { level: params.level } : {}),
            ...(params.studentId ? { studentId: params.studentId } : {}),
            ...(rawSearch ? {
                OR: [
                    { title: { contains: rawSearch, mode: 'insensitive' } },
                    { objective: { contains: rawSearch, mode: 'insensitive' } },
                    { student: { name: { contains: rawSearch, mode: 'insensitive' } } },
                ],
            } : {}),
        };
        const [items, totalItems] = await Promise.all([
            prisma.workout.findMany({
                skip: params.skip,
                take: params.pageSize,
                where,
                include: { student: true },
                orderBy: { createdAt: 'desc' },
            }),
            prisma.workout.count({ where }),
        ]);
        return { data: items.map(mapWorkout), meta: meta(totalItems, params.page, params.pageSize) };
    }
    async create(input) {
        const created = await prisma.workout.create({
            data: {
                ...input,
                startDate: new Date(input.startDate),
                endDate: new Date(input.endDate),
            },
            include: { student: true },
        });
        return mapWorkout(created);
    }
    async findById(id) {
        const workout = await prisma.workout.findUnique({ where: { id }, include: { student: true } });
        return workout ? mapWorkout(workout) : null;
    }
    async update(id, input) {
        const updated = await prisma.workout.update({
            where: { id },
            data: {
                ...input,
                startDate: new Date(input.startDate),
                endDate: new Date(input.endDate),
            },
            include: { student: true },
        });
        return mapWorkout(updated);
    }
    async delete(id) {
        await prisma.workout.delete({ where: { id } });
    }
    async countAll() {
        return prisma.workout.count();
    }
    async countByLevel() {
        const grouped = await prisma.workout.groupBy({ by: ['level'], _count: { _all: true } });
        return grouped.map((item) => ({ level: item.level, workouts: item._count._all }));
    }
}
