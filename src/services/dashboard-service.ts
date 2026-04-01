import type { DashboardMetrics } from '@shapeup/shared';
import type { IPlanRepository, IStudentRepository, IWorkoutRepository } from '../repositories/interfaces.js';

export class DashboardService {
  constructor(
    private readonly studentRepository: IStudentRepository,
    private readonly planRepository: IPlanRepository,
    private readonly workoutRepository: IWorkoutRepository,
  ) {}

  async getMetrics(): Promise<DashboardMetrics> {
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
