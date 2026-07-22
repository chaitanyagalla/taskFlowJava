package com.taskflow.task;

import com.taskflow.task.dto.*;
import java.util.List;

public interface TaskDetailService {
    List<SubtaskResponse> listSubtasks(Long taskId);
    SubtaskResponse createSubtask(Long taskId, CreateSubtaskRequest request);
    SubtaskResponse updateSubtask(Long subtaskId, UpdateSubtaskRequest request);
    void deleteSubtask(Long subtaskId);
    List<CommentResponse> listComments(Long taskId);
    CommentResponse createComment(Long taskId, CreateCommentRequest request);
    void deleteComment(Long commentId);
}
