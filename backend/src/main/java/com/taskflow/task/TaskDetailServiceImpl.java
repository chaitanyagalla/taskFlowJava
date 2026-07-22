package com.taskflow.task;

import com.taskflow.auth.CurrentUser;
import com.taskflow.common.exception.ForbiddenException;
import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.task.dto.*;
import com.taskflow.user.Role;
import com.taskflow.user.User;
import com.taskflow.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskDetailServiceImpl implements TaskDetailService {
    private final TaskRepository taskRepository;
    private final SubtaskRepository subtaskRepository;
    private final CommentRepository commentRepository;
    private final UserRepository userRepository;
    private final SubtaskMapper subtaskMapper;
    private final CommentMapper commentMapper;
    private final CurrentUser currentUser;

    @Override
    @Transactional(readOnly = true)
    public List<SubtaskResponse> listSubtasks(Long taskId) {
        requireTask(taskId);
        return subtaskRepository.findAllByTaskIdAndTaskOrganizationIdOrderByIdAsc(
                        taskId, currentUser.organizationId()).stream()
                .map(subtaskMapper::toResponse).toList();
    }

    @Override
    @Transactional
    public SubtaskResponse createSubtask(Long taskId, CreateSubtaskRequest request) {
        Subtask subtask = new Subtask();
        subtask.setTask(requireTask(taskId));
        subtask.setTitle(request.title().trim());
        subtask.setDone(false);
        return subtaskMapper.toResponse(subtaskRepository.save(subtask));
    }

    @Override
    @Transactional
    public SubtaskResponse updateSubtask(Long subtaskId, UpdateSubtaskRequest request) {
        Subtask subtask = subtaskRepository.findByIdAndTaskOrganizationId(subtaskId, currentUser.organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Subtask not found"));
        subtask.setTitle(request.title().trim());
        subtask.setDone(request.done());
        return subtaskMapper.toResponse(subtask);
    }

    @Override
    @Transactional
    public void deleteSubtask(Long subtaskId) {
        Subtask subtask = subtaskRepository.findByIdAndTaskOrganizationId(subtaskId, currentUser.organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Subtask not found"));
        subtaskRepository.delete(subtask);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CommentResponse> listComments(Long taskId) {
        requireTask(taskId);
        return commentRepository.findAllByTaskIdAndTaskOrganizationIdOrderByCreatedAtAsc(
                        taskId, currentUser.organizationId()).stream()
                .map(commentMapper::toResponse).toList();
    }

    @Override
    @Transactional
    public CommentResponse createComment(Long taskId, CreateCommentRequest request) {
        User author = userRepository.findByIdAndOrganizationId(currentUser.id(), currentUser.organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Comment comment = new Comment();
        comment.setTask(requireTask(taskId));
        comment.setAuthor(author);
        comment.setBody(request.body().trim());
        return commentMapper.toResponse(commentRepository.save(comment));
    }

    @Override
    @Transactional
    public void deleteComment(Long commentId) {
        Comment comment = commentRepository.findByIdAndTaskOrganizationId(commentId, currentUser.organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));
        Role role = currentUser.principal().role();
        if (role == Role.MEMBER && !comment.getAuthor().getId().equals(currentUser.id())) {
            throw new ForbiddenException("Members can only delete their own comments");
        }
        commentRepository.delete(comment);
    }

    private Task requireTask(Long taskId) {
        return taskRepository.findByIdAndOrganizationId(taskId, currentUser.organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
    }
}
