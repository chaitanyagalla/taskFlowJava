package com.taskflow.task;

import com.taskflow.auth.CurrentUser;
import com.taskflow.auth.UserPrincipal;
import com.taskflow.board.*;
import com.taskflow.common.exception.ForbiddenException;
import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.organization.Organization;
import com.taskflow.project.*;
import com.taskflow.task.dto.MoveTaskRequest;
import com.taskflow.task.dto.TaskResponse;
import com.taskflow.user.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceImplTest {
    @Mock TaskRepository taskRepository;
    @Mock ProjectRepository projectRepository;
    @Mock BoardRepository boardRepository;
    @Mock BoardColumnRepository boardColumnRepository;
    @Mock UserRepository userRepository;
    @Mock TaskMapper taskMapper;
    @Mock CurrentUser currentUser;
    @InjectMocks TaskServiceImpl taskService;

    @Test
    void getTask_usesCurrentTenantAndHidesCrossTenantTask() {
        when(currentUser.organizationId()).thenReturn(7L);
        when(taskRepository.findByIdAndOrganizationId(99L, 7L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> taskService.getTask(99L)).isInstanceOf(ResourceNotFoundException.class);
        verify(taskRepository).findByIdAndOrganizationId(99L, 7L);
        verify(taskRepository, never()).findById(99L);
    }

    @Test
    void deleteTask_memberCannotDeleteAnotherUsersTask() {
        User creator = user(2L);
        Task task = task(50L, creator, null, 0);
        when(currentUser.organizationId()).thenReturn(7L);
        when(currentUser.id()).thenReturn(1L);
        when(currentUser.principal()).thenReturn(new UserPrincipal(1L, 7L, "member@test.com", "", Role.MEMBER));
        when(taskRepository.findByIdAndOrganizationId(50L, 7L)).thenReturn(Optional.of(task));

        assertThatThrownBy(() -> taskService.deleteTask(50L)).isInstanceOf(ForbiddenException.class);
        verify(taskRepository, never()).delete(any(Task.class));
    }

    @Test
    void moveTask_betweenColumns_resequencesBothColumns() {
        Organization organization = new Organization();
        organization.setId(7L);
        Project project = new Project();
        project.setId(3L);
        project.setOrganization(organization);
        Board board = new Board();
        board.setProject(project);
        BoardColumn source = column(10L, board);
        BoardColumn target = column(11L, board);
        User creator = user(1L);
        Task moving = task(100L, creator, source, 1);
        moving.setProject(project);
        Task sourceTask = task(101L, creator, source, 0);
        Task targetTask = task(102L, creator, target, 0);

        when(currentUser.organizationId()).thenReturn(7L);
        when(taskRepository.findByIdAndOrganizationId(100L, 7L)).thenReturn(Optional.of(moving));
        when(boardColumnRepository.findByIdAndBoardProjectIdAndBoardProjectOrganizationId(11L, 3L, 7L))
                .thenReturn(Optional.of(target));
        when(taskRepository.findColumnTasksForUpdate(10L, 7L))
                .thenReturn(new ArrayList<>(List.of(sourceTask, moving)));
        when(taskRepository.findColumnTasksForUpdate(11L, 7L))
                .thenReturn(new ArrayList<>(List.of(targetTask)));
        when(taskMapper.toResponse(moving)).thenReturn(mock(TaskResponse.class));

        taskService.moveTask(100L, new MoveTaskRequest(11L, 0));

        assertThat(moving.getBoardColumn()).isSameAs(target);
        assertThat(moving.getPosition()).isZero();
        assertThat(sourceTask.getPosition()).isZero();
        assertThat(targetTask.getPosition()).isEqualTo(1);
    }

    private static User user(Long id) {
        User user = new User();
        user.setId(id);
        return user;
    }

    private static BoardColumn column(Long id, Board board) {
        BoardColumn column = new BoardColumn();
        column.setId(id);
        column.setBoard(board);
        return column;
    }

    private static Task task(Long id, User creator, BoardColumn column, int position) {
        Task task = new Task();
        task.setId(id);
        task.setCreatedBy(creator);
        task.setBoardColumn(column);
        task.setPosition(position);
        return task;
    }
}
