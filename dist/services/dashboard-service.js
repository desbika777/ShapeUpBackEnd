export class DashboardService {
    studentRepository;
    planRepository;
    workoutRepository;
    constructor(studentRepository, planRepository, workoutRepository) {
        this.studentRepository = studentRepository;
        this.planRepository = planRepository;
        this.workoutRepository = workoutRepository;
    }
    async getMetrics() {
        const [students, activePlans, workouts, newStudentsThisMonth, studentsByPlan, workoutsByLevel, recentStudents] = await Promise.all([
            this.studentRepository.countAll(),
            this.planRepository.countActive(),
            this.workoutRepository.countAll(),
            this.studentRepository.countNewInCurrentMonth(),
            this.planRepository.countStudentsByPlan(),
            this.workoutRepository.countByLevel(),
            this.studentRepository.findRecent(5),
        ]);
        return {
            totals: { students, activePlans, workouts, newStudentsThisMonth },
            studentsByPlan,
            workoutsByLevel,
            recentStudents,
        };
    }
}
