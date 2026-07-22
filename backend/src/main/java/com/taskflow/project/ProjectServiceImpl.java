package com.taskflow.project;

import com.taskflow.auth.CurrentUser;
import com.taskflow.board.Board;
import com.taskflow.board.BoardColumn;
import com.taskflow.common.exception.ResourceNotFoundException;
import com.taskflow.organization.Organization;
import com.taskflow.organization.OrganizationRepository;
import com.taskflow.project.dto.CreateProjectRequest;
import com.taskflow.project.dto.ProjectResponse;
import com.taskflow.project.dto.UpdateProjectRequest;
import com.taskflow.user.User;
import com.taskflow.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProjectServiceImpl implements ProjectService {
    private static final List<String> DEFAULT_COLUMNS = List.of("To Do", "In Progress", "Done");

    private final ProjectRepository projectRepository;
    private final OrganizationRepository organizationRepository;
    private final UserRepository userRepository;
    private final ProjectMapper projectMapper;
    private final CurrentUser currentUser;

    @Override
    @Transactional
    public ProjectResponse createProject(CreateProjectRequest request) {
        Organization organization = organizationRepository.findById(currentUser.organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Organization not found"));
        User creator = userRepository.findByIdAndOrganizationId(currentUser.id(), currentUser.organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Project project = new Project();
        project.setOrganization(organization);
        project.setName(request.name().trim());
        project.setDescription(normalize(request.description()));
        project.setCreatedBy(creator);

        Board board = new Board();
        board.setProject(project);
        board.setName(project.getName() + " Board");
        for (int index = 0; index < DEFAULT_COLUMNS.size(); index++) {
            BoardColumn column = new BoardColumn();
            column.setName(DEFAULT_COLUMNS.get(index));
            column.setPosition(index);
            board.addColumn(column);
        }
        project.setBoard(board);
        return projectMapper.toResponse(projectRepository.save(project));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ProjectResponse> listProjects() {
        return projectRepository.findAllByOrganizationIdOrderByUpdatedAtDesc(currentUser.organizationId()).stream()
                .map(projectMapper::toResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ProjectResponse getProject(Long projectId) {
        return projectMapper.toResponse(requireProject(projectId));
    }

    @Override
    @Transactional
    public ProjectResponse updateProject(Long projectId, UpdateProjectRequest request) {
        Project project = requireProject(projectId);
        project.setName(request.name().trim());
        project.setDescription(normalize(request.description()));
        project.getBoard().setName(project.getName() + " Board");
        return projectMapper.toResponse(project);
    }

    @Override
    @Transactional
    public void deleteProject(Long projectId) {
        projectRepository.delete(requireProject(projectId));
    }

    private Project requireProject(Long projectId) {
        return projectRepository.findByIdAndOrganizationId(projectId, currentUser.organizationId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
