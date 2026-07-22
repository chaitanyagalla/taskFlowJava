package com.taskflow.board;

import com.taskflow.auth.CurrentUser;
import com.taskflow.board.dto.BoardColumnResponse;
import com.taskflow.board.dto.BoardResponse;
import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.task.Task;
import com.taskflow.task.TaskMapper;
import com.taskflow.task.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BoardServiceImpl implements BoardService {
    private final BoardRepository boardRepository;
    private final TaskRepository taskRepository;
    private final TaskMapper taskMapper;
    private final CurrentUser currentUser;

    @Override
    public BoardResponse getProjectBoard(Long projectId) {
        Long organizationId = currentUser.organizationId();
        Board board = boardRepository.findByProjectIdAndProjectOrganizationId(projectId, organizationId)
                .orElseThrow(() -> new ResourceNotFoundException("Board not found"));
        Map<Long, List<Task>> tasksByColumn = taskRepository
                .findAllByProjectIdAndOrganizationIdOrderByBoardColumnPositionAscPositionAsc(projectId, organizationId)
                .stream().collect(Collectors.groupingBy(task -> task.getBoardColumn().getId()));
        List<BoardColumnResponse> columns = board.getColumns().stream()
                .map(column -> new BoardColumnResponse(column.getId(), column.getName(), column.getPosition(),
                        tasksByColumn.getOrDefault(column.getId(), List.of()).stream()
                                .map(taskMapper::toResponse).toList()))
                .toList();
        return new BoardResponse(board.getId(), projectId, board.getName(), columns);
    }
}
