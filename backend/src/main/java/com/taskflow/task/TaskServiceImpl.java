package com.taskflow.task;

import com.taskflow.auth.CurrentUser;
import com.taskflow.board.Board;
import com.taskflow.board.BoardColumn;
import com.taskflow.board.BoardColumnRepository;
import com.taskflow.board.BoardRepository;
import com.taskflow.common.dto.PageResponse;
import com.taskflow.common.exception.BadRequestException;
import com.taskflow.common.exception.ForbiddenException;
import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.project.Project;
import com.taskflow.project.ProjectRepository;
import com.taskflow.task.dto.CreateTaskRequest;
import com.taskflow.task.dto.MoveTaskRequest;
import com.taskflow.task.dto.TaskResponse;
import com.taskflow.task.dto.UpdateTaskRequest;
import com.taskflow.user.Role;
import com.taskflow.user.User;
import com.taskflow.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {
    private static final int MAX_PAGE_SIZE = 100;
    private static final Set<String> SORT_FIELDS = Set.of(
            "title", "priority", "dueDate", "position", "createdAt", "updatedAt");

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final BoardRepository boardRepository;
    private final BoardColumnRepository boardColumnRepository;
    private final UserRepository userRepository;
    private final TaskMapper taskMapper;
    private final CurrentUser currentUser;

    @Override
    @Transactional
    public TaskResponse createTask(Long projectId, CreateTaskRequest request) {
        Long organizationId = currentUser.organizationId();
        Project project = requireProject(projectId, organizationId);
        BoardColumn column = request.columnId() == null
                ? defaultColumn(projectId, organizationId)
                : requireProjectColumn(request.columnId(), projectId, organizationId);
        User creator = requireUser(currentUser.id(), organizationId);

        Task task = new Task();
        task.setProject(project);
        task.setOrganization(project.getOrganization());
        task.setBoardColumn(column);
        task.setTitle(request.title().trim());
        task.setDescription(normalize(request.description()));
        task.setPriority(request.priority() == null ? Priority.MEDIUM : request.priority());
        task.setDueDate(request.dueDate());
        task.setAssignee(request.assigneeId() == null ? null : requireUser(request.assigneeId(), organizationId));
        task.setCreatedBy(creator);
        task.setPosition(taskRepository.findColumnTasksForUpdate(column.getId(), organizationId).size());
        return taskMapper.toResponse(taskRepository.save(task));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<TaskResponse> listTasks(Long projectId, Long columnId, Priority priority,
                                                Long assigneeId, LocalDate dueBefore, String search,
                                                int page, int size, String sort) {
        Long organizationId = currentUser.organizationId();
        requireProject(projectId, organizationId);
        if (page < 0 || size < 1 || size > MAX_PAGE_SIZE) {
            throw new BadRequestException("Page must be 0 or greater and size must be between 1 and 100");
        }
        Pageable pageable = PageRequest.of(page, size, parseSort(sort));
        Page<TaskResponse> responsePage = taskRepository.findAll(
                        TaskSpecifications.filtered(organizationId, projectId, columnId, priority,
                                assigneeId, dueBefore, search), pageable)
                .map(taskMapper::toResponse);
        return PageResponse.from(responsePage);
    }

    @Override
    @Transactional(readOnly = true)
    public TaskResponse getTask(Long taskId) {
        return taskMapper.toResponse(requireTask(taskId, currentUser.organizationId()));
    }

    @Override
    @Transactional
    public TaskResponse updateTask(Long taskId, UpdateTaskRequest request) {
        Task task = requireTask(taskId, currentUser.organizationId());
        task.setTitle(request.title().trim());
        task.setDescription(normalize(request.description()));
        task.setPriority(request.priority() == null ? Priority.MEDIUM : request.priority());
        task.setDueDate(request.dueDate());
        task.setAssignee(request.assigneeId() == null ? null
                : requireUser(request.assigneeId(), currentUser.organizationId()));
        return taskMapper.toResponse(task);
    }

    @Override
    @Transactional
    public TaskResponse moveTask(Long taskId, MoveTaskRequest request) {
        Long organizationId = currentUser.organizationId();
        Task task = requireTask(taskId, organizationId);
        BoardColumn targetColumn = requireProjectColumn(request.columnId(), task.getProject().getId(), organizationId);
        Long sourceId = task.getBoardColumn().getId();
        Long targetId = targetColumn.getId();

        List<Task> sourceTasks;
        List<Task> targetTasks;
        if (sourceId.equals(targetId)) {
            sourceTasks = taskRepository.findColumnTasksForUpdate(sourceId, organizationId);
            targetTasks = sourceTasks;
        } else if (sourceId < targetId) {
            sourceTasks = taskRepository.findColumnTasksForUpdate(sourceId, organizationId);
            targetTasks = taskRepository.findColumnTasksForUpdate(targetId, organizationId);
        } else {
            targetTasks = taskRepository.findColumnTasksForUpdate(targetId, organizationId);
            sourceTasks = taskRepository.findColumnTasksForUpdate(sourceId, organizationId);
        }

        sourceTasks.removeIf(existing -> existing.getId().equals(taskId));
        int targetPosition = Math.min(request.position(), targetTasks.size());
        task.setBoardColumn(targetColumn);
        targetTasks.add(targetPosition, task);
        resequence(sourceTasks);
        if (targetTasks != sourceTasks) {
            resequence(targetTasks);
        }
        return taskMapper.toResponse(task);
    }

    @Override
    @Transactional
    public void deleteTask(Long taskId) {
        Long organizationId = currentUser.organizationId();
        Task task = requireTask(taskId, organizationId);
        if (currentUser.principal().role() == Role.MEMBER
                && !task.getCreatedBy().getId().equals(currentUser.id())) {
            throw new ForbiddenException("Members can only delete tasks they created");
        }
        List<Task> columnTasks = taskRepository.findColumnTasksForUpdate(task.getBoardColumn().getId(), organizationId);
        columnTasks.removeIf(existing -> existing.getId().equals(taskId));
        taskRepository.delete(task);
        resequence(columnTasks);
    }

    private void resequence(List<Task> tasks) {
        for (int index = 0; index < tasks.size(); index++) {
            tasks.get(index).setPosition(index);
        }
    }

    private Sort parseSort(String sort) {
        String value = sort == null || sort.isBlank() ? "updatedAt,desc" : sort.trim();
        String[] parts = value.split(",", 2);
        if (!SORT_FIELDS.contains(parts[0])) {
            throw new BadRequestException("Unsupported sort field: " + parts[0]);
        }
        Sort.Direction direction;
        try {
            direction = parts.length == 1 ? Sort.Direction.ASC : Sort.Direction.fromString(parts[1]);
        } catch (IllegalArgumentException exception) {
            throw new BadRequestException("Sort direction must be asc or desc");
        }
        return Sort.by(direction, parts[0]);
    }

    private Project requireProject(Long projectId, Long organizationId) {
        return projectRepository.findByIdAndOrganizationId(projectId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
    }

    private Task requireTask(Long taskId, Long organizationId) {
        return taskRepository.findByIdAndOrganizationId(taskId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
    }

    private User requireUser(Long userId, Long organizationId) {
        return userRepository.findByIdAndOrganizationId(userId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
    }

    private BoardColumn requireProjectColumn(Long columnId, Long projectId, Long organizationId) {
        return boardColumnRepository.findByIdAndBoardProjectIdAndBoardProjectOrganizationId(
                        columnId, projectId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Board column not found"));
    }

    private BoardColumn defaultColumn(Long projectId, Long organizationId) {
        Board board = boardRepository.findByProjectIdAndProjectOrganizationId(projectId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Board not found"));
        if (board.getColumns().isEmpty()) {
            throw new BadRequestException("The project board has no columns");
        }
        return board.getColumns().getFirst();
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
