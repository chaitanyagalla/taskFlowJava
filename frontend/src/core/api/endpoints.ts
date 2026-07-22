import { apiRequest, jsonBody } from "./apiClient";
import type {
  AuthResponse,
  BoardResponse,
  CommentResponse,
  CreateTaskRequest,
  LoginRequest,
  PageResponse,
  Priority,
  ProjectRequest,
  ProjectResponse,
  RegisterRequest,
  SubtaskResponse,
  TaskResponse,
  UpdateTaskRequest,
  UserResponse,
} from "../models/api";

export const authApi = {
  login: (request: LoginRequest) =>
    apiRequest<AuthResponse>("/auth/login", {
      method: "POST",
      ...jsonBody(request),
    }),
  register: (request: RegisterRequest) =>
    apiRequest<AuthResponse>("/auth/register", {
      method: "POST",
      ...jsonBody(request),
    }),
  me: () => apiRequest<UserResponse>("/users/me"),
};

export const usersApi = { list: () => apiRequest<UserResponse[]>("/users") };

export const projectsApi = {
  list: () => apiRequest<ProjectResponse[]>("/projects"),
  get: (id: number) => apiRequest<ProjectResponse>(`/projects/${id}`),
  create: (request: ProjectRequest) =>
    apiRequest<ProjectResponse>("/projects", {
      method: "POST",
      ...jsonBody(request),
    }),
  update: (id: number, request: ProjectRequest) =>
    apiRequest<ProjectResponse>(`/projects/${id}`, {
      method: "PUT",
      ...jsonBody(request),
    }),
  delete: (id: number) =>
    apiRequest<void>(`/projects/${id}`, { method: "DELETE" }),
  board: (id: number) => apiRequest<BoardResponse>(`/projects/${id}/board`),
};

type ListTaskParams = {
  page: number;
  size: number;
  sort?: string;
  search?: string;
  columnId?: number;
  priority?: Priority;
  assigneeId?: number;
  dueBefore?: string;
};

export const tasksApi = {
  list: (projectId: number, params: ListTaskParams) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== "") query.set(key, String(value));
    });
    return apiRequest<PageResponse<TaskResponse>>(
      `/projects/${projectId}/tasks?${query}`,
    );
  },
  get: (id: number) => apiRequest<TaskResponse>(`/tasks/${id}`),
  create: (projectId: number, request: CreateTaskRequest) =>
    apiRequest<TaskResponse>(`/projects/${projectId}/tasks`, {
      method: "POST",
      ...jsonBody(request),
    }),
  update: (id: number, request: UpdateTaskRequest) =>
    apiRequest<TaskResponse>(`/tasks/${id}`, {
      method: "PUT",
      ...jsonBody(request),
    }),
  move: (id: number, columnId: number, position: number) =>
    apiRequest<TaskResponse>(`/tasks/${id}/move`, {
      method: "PATCH",
      ...jsonBody({ columnId, position }),
    }),
  delete: (id: number) =>
    apiRequest<void>(`/tasks/${id}`, { method: "DELETE" }),
  subtasks: (taskId: number) =>
    apiRequest<SubtaskResponse[]>(`/tasks/${taskId}/subtasks`),
  createSubtask: (taskId: number, title: string) =>
    apiRequest<SubtaskResponse>(`/tasks/${taskId}/subtasks`, {
      method: "POST",
      ...jsonBody({ title }),
    }),
  updateSubtask: (subtask: SubtaskResponse) =>
    apiRequest<SubtaskResponse>(`/subtasks/${subtask.id}`, {
      method: "PUT",
      ...jsonBody({ title: subtask.title, done: subtask.done }),
    }),
  deleteSubtask: (id: number) =>
    apiRequest<void>(`/subtasks/${id}`, { method: "DELETE" }),
  comments: (taskId: number) =>
    apiRequest<CommentResponse[]>(`/tasks/${taskId}/comments`),
  createComment: (taskId: number, body: string) =>
    apiRequest<CommentResponse>(`/tasks/${taskId}/comments`, {
      method: "POST",
      ...jsonBody({ body }),
    }),
  deleteComment: (id: number) =>
    apiRequest<void>(`/comments/${id}`, { method: "DELETE" }),
};
