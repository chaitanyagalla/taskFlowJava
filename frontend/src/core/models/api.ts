export type Role = "ADMIN" | "MANAGER" | "MEMBER";
export type Priority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

export type ApiResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
};

export type ApiErrorEnvelope = {
  success: false;
  message: string;
  errorCode: string;
  errors?: Record<string, string>;
  timestamp: string;
};

export type UserResponse = {
  id: number;
  organizationId: number;
  email: string;
  fullName: string;
  role: Role;
};

export type AuthResponse = {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: UserResponse;
};

export type LoginRequest = { email: string; password: string };
export type RegisterRequest = LoginRequest & {
  organizationName: string;
  fullName: string;
};

export type ProjectResponse = {
  id: number;
  boardId: number;
  name: string;
  description: string | null;
  createdById: number;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
};

export type ProjectRequest = { name: string; description?: string | null };

export type TaskUserResponse = {
  id: number;
  fullName: string;
  email: string;
};

export type TaskResponse = {
  id: number;
  projectId: number;
  columnId: number;
  columnName: string;
  title: string;
  description: string | null;
  priority: Priority;
  dueDate: string | null;
  assignee: TaskUserResponse | null;
  position: number;
  createdById: number;
  createdAt: string;
  updatedAt: string;
};

export type BoardColumnResponse = {
  id: number;
  name: string;
  position: number;
  tasks: TaskResponse[];
};

export type BoardResponse = {
  id: number;
  projectId: number;
  name: string;
  columns: BoardColumnResponse[];
};

export type CreateTaskRequest = {
  title: string;
  description?: string | null;
  priority?: Priority;
  dueDate?: string | null;
  assigneeId?: number | null;
  columnId?: number;
};

export type UpdateTaskRequest = {
  title: string;
  description?: string | null;
  priority?: Priority;
  dueDate?: string | null;
  assigneeId?: number | null;
};

export type TaskFilters = {
  search: string;
  columnId: number | "";
  priority: Priority | "";
  assigneeId: number | "";
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
};

export type SubtaskResponse = {
  id: number;
  taskId: number;
  title: string;
  done: boolean;
};
export type CommentResponse = {
  id: number;
  taskId: number;
  author: TaskUserResponse;
  body: string;
  createdAt: string;
};
