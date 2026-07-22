package com.taskflow.project;

import com.taskflow.project.dto.CreateProjectRequest;
import com.taskflow.project.dto.ProjectResponse;
import com.taskflow.project.dto.UpdateProjectRequest;
import java.util.List;

public interface ProjectService {
    ProjectResponse createProject(CreateProjectRequest request);
    List<ProjectResponse> listProjects();
    ProjectResponse getProject(Long projectId);
    ProjectResponse updateProject(Long projectId, UpdateProjectRequest request);
    void deleteProject(Long projectId);
}
