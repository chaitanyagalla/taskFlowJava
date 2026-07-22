package com.taskflow.board;

import com.taskflow.board.dto.BoardResponse;

public interface BoardService {
    BoardResponse getProjectBoard(Long projectId);
}
