package com.taskflow.board;

import com.taskflow.board.dto.BoardResponse;
import com.taskflow.common.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/projects/{projectId}/board")
@RequiredArgsConstructor
public class BoardController {
    private final BoardService boardService;

    @GetMapping
    public ApiResponse<BoardResponse> get(@PathVariable Long projectId) {
        return ApiResponse.success(boardService.getProjectBoard(projectId));
    }
}
