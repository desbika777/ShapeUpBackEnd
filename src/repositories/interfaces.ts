import type {
  AuthUser,
  PaginatedResponse,
  Plan,
  PlanInput,
  PlanStatus,
  Student,
  StudentInput,
  StudentStatus,
  Workout,
  WorkoutInput,
  WorkoutLevel,
  DashboardMetrics,
} from '@shapeup/shared';

export type PaginationParams = {
  page: number;
  pageSize: number;
  skip: number;
};

export type PlanListParams = PaginationParams & {
  search?: string;
  status?: PlanStatus;
};

export type StudentListParams = PaginationParams & {
  search?: string;
  status?: StudentStatus;
  planId?: string;
};

export type WorkoutListParams = PaginationParams & {
  search?: string;
  level?: WorkoutLevel;
  studentId?: string;
};

export type UserRecord = AuthUser & {
  passwordHash: string;
};

export type PasswordResetTokenRecord = {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
};

export interface IUserRepository {
  create(input: { name: string; email: string; passwordHash: string; cpf: string }): Promise<UserRecord>;
  findByEmail(email: string): Promise<UserRecord | null>;
  findByCpf(cpf: string): Promise<UserRecord | null>;
  findById(id: string): Promise<UserRecord | null>;
  update(id: string, input: { name: string; passwordHash: string; cpf: string }): Promise<UserRecord>;
  createPasswordResetToken(input: { userId: string; tokenHash: string; expiresAt: Date }): Promise<PasswordResetTokenRecord>;
  findPasswordResetTokenByHash(tokenHash: string): Promise<PasswordResetTokenRecord | null>;
  markPasswordResetTokenUsed(id: string): Promise<void>;
  deletePasswordResetTokensByUserId(userId: string): Promise<void>;
}

export interface IPlanRepository {
  list(params: PlanListParams): Promise<PaginatedResponse<Plan>>;
  create(input: PlanInput): Promise<Plan>;
  findById(id: string): Promise<Plan | null>;
  update(id: string, input: PlanInput): Promise<Plan>;
  delete(id: string): Promise<void>;
  countActive(): Promise<number>;
  countStudentsByPlan(): Promise<Array<{ name: string; students: number }>>;
}

export interface IStudentRepository {
  list(params: StudentListParams): Promise<PaginatedResponse<Student>>;
  create(input: StudentInput): Promise<Student>;
  findById(id: string): Promise<Student | null>;
  findByEmail(email: string): Promise<Student | null>;
  findByCpf(cpf: string): Promise<Student | null>;
  update(id: string, input: StudentInput): Promise<Student>;
  delete(id: string): Promise<void>;
  countAll(): Promise<number>;
  countByPlan(planId: string): Promise<number>;
  countNewInCurrentMonth(): Promise<number>;
  findRecent(limit: number): Promise<DashboardMetrics['recentStudents']>;
}

export interface IWorkoutRepository {
  list(params: WorkoutListParams): Promise<PaginatedResponse<Workout>>;
  create(input: WorkoutInput): Promise<Workout>;
  findById(id: string): Promise<Workout | null>;
  update(id: string, input: WorkoutInput): Promise<Workout>;
  delete(id: string): Promise<void>;
  countAll(): Promise<number>;
  countByLevel(): Promise<Array<{ level: Workout['level']; workouts: number }>>;
}
