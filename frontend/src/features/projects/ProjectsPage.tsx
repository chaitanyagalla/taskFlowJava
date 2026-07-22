import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Grid,
  Skeleton,
  Typography,
} from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { DataError } from "../../components/DataError";
import { EmptyState } from "../../components/EmptyState";
import { PageHeader } from "../../components/PageHeader";
import { projectsApi } from "../../core/api/endpoints";
import { queryClient, queryKeys } from "../../app/queryClient";
import { useAuth } from "../../core/auth/AuthProvider";
import { useFeedback } from "../../core/feedback/FeedbackProvider";
import type { ProjectRequest, ProjectResponse } from "../../core/models/api";
import { ProjectDialog } from "./ProjectDialog";

export default function ProjectsPage() {
  const { user } = useAuth();
  const canManage = user?.role !== "MEMBER";
  const { showFeedback } = useFeedback();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectResponse | null>(null);
  const [deleting, setDeleting] = useState<ProjectResponse | null>(null);
  const projects = useQuery({
    queryKey: queryKeys.projects,
    queryFn: projectsApi.list,
  });
  const save = useMutation({
    mutationFn: (request: ProjectRequest) =>
      editing
        ? projectsApi.update(editing.id, request)
        : projectsApi.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects });
      showFeedback(editing ? "Project updated" : "Project created");
      setDialogOpen(false);
      setEditing(null);
    },
    onError: () => showFeedback("Could not save the project", "error"),
  });
  const remove = useMutation({
    mutationFn: (project: ProjectResponse) => projectsApi.delete(project.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.projects });
      showFeedback("Project deleted");
      setDeleting(null);
    },
    onError: () => showFeedback("Could not delete the project", "error"),
  });
  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  return (
    <Box className="page-container">
      <PageHeader
        title="Projects"
        subtitle="Plan work, organize tasks, and keep delivery visible."
        actions={
          canManage ? (
            <Button variant="contained" onClick={openCreate}>
              Create project
            </Button>
          ) : undefined
        }
      />
      {projects.isLoading ? (
        <Grid container spacing={2}>
          {[1, 2, 3].map((item) => (
            <Grid key={item} size={{ xs: 12, md: 6, lg: 4 }}>
              <Skeleton variant="rounded" height={210} />
            </Grid>
          ))}
        </Grid>
      ) : projects.isError ? (
        <DataError onRetry={() => projects.refetch()} />
      ) : !projects.data?.length ? (
        <EmptyState
          title="No projects yet"
          subtitle="Create your first project and TaskFlow will prepare a Kanban board for you."
          ctaLabel={canManage ? "Create your first project" : undefined}
          onCtaClick={openCreate}
        />
      ) : (
        <Grid container spacing={2}>
          {projects.data.map((project) => (
            <Grid key={project.id} size={{ xs: 12, md: 6, lg: 4 }}>
              <Card
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  transition: "box-shadow 120ms",
                  "&:hover": { boxShadow: "var(--shadow-raised)" },
                }}
              >
                <CardContent sx={{ flex: 1 }}>
                  <Box display="flex" justifyContent="space-between" gap={2}>
                    <Box>
                      <Typography variant="h3">{project.name}</Typography>
                      <Typography fontSize={12} color="text.secondary" mt={0.5}>
                        Created by {project.createdByName}
                      </Typography>
                    </Box>
                    <Box
                      width={10}
                      height={10}
                      bgcolor="primary.main"
                      borderRadius="50%"
                      mt={0.8}
                    />
                  </Box>
                  <Typography
                    color="text.secondary"
                    mt={2}
                    sx={{
                      display: "-webkit-box",
                      WebkitLineClamp: 3,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                      minHeight: 66,
                    }}
                  >
                    {project.description ||
                      "A focused workspace ready for the team’s next priorities."}
                  </Typography>
                </CardContent>
                <CardActions sx={{ px: 2, pb: 2, flexWrap: "wrap" }}>
                  <Button
                    component={Link}
                    to={`/projects/${project.id}/board`}
                    variant="contained"
                    size="small"
                  >
                    Open board
                  </Button>
                  <Button
                    component={Link}
                    to={`/projects/${project.id}/tasks`}
                    size="small"
                  >
                    Task list
                  </Button>
                  {canManage && (
                    <>
                      <Button
                        size="small"
                        onClick={() => {
                          setEditing(project);
                          setDialogOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={() => setDeleting(project)}
                      >
                        Delete
                      </Button>
                    </>
                  )}
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
      <ProjectDialog
        open={dialogOpen}
        project={editing}
        pending={save.isPending}
        onClose={() => {
          setDialogOpen(false);
          setEditing(null);
        }}
        onSubmit={(request) => save.mutate(request)}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete project?"
        message={`Delete “${deleting?.name ?? ""}” and every task on its board? This cannot be undone.`}
        pending={remove.isPending}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </Box>
  );
}
