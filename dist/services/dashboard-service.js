export class DashboardService {
    studentRepository;
    planRepository;
    workoutRepository;
    constructor(studentRepository, planRepository, workoutRepository) {
        this.studentRepository = studentRepository;
        this.planRepository = planRepository;
        this.workoutRepository = workoutRepository;
    }
    async getMetrics(ownerId) {
        const [students, activePlans, workouts, newStudentsThisMonth, studentsByPlan, workoutsByLevel, recentStudents] = await Promise.all([
            this.studentRepository.countAll(ownerId),
            this.planRepository.countActive(ownerId),
            this.workoutRepository.countAll(ownerId),
            this.studentRepository.countNewInCurrentMonth(ownerId),
            this.planRepository.countStudentsByPlan(ownerId),
            this.workoutRepository.countByLevel(ownerId),
            this.studentRepository.findRecent(ownerId, 5),
        ]);
        return {
            totals: { students, activePlans, workouts, newStudentsThisMonth },
            studentsByPlan,
            workoutsByLevel,
            recentStudents,
        };
    }
}
