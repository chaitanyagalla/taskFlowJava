import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Skeleton,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { DataError } from "../../components/DataError";
import { EmptyState } from "../../components/EmptyState";
import { PageHeader } from "../../components/PageHeader";
import { projectsApi } from "../../core/api/endpoints";
import { queryKeys } from "../../app/queryClient";
import { useAuth } from "../../core/auth/AuthProvider";

export default function DashboardPage() {
  const { user } = useAuth();
  const projects = useQuery({
    queryKey: queryKeys.projects,
    queryFn: projectsApi.list,
  });
  return (
    <Box className="page-container">
      <PageHeader
        title={`Good to see you, ${user?.fullName.split(" ")[0] ?? "there"}`}
        subtitle="Here’s where your project work stands today."
        actions={
          <Button component={Link} to="/projects" variant="contained">
            View projects
          </Button>
        }
      />
      <Grid container spacing={2} mb={3}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Active projects</Typography>
              <Typography fontSize={34} fontWeight={700} mt={1}>
                {projects.data?.length ?? "—"}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary">Your role</Typography>
              <Typography
                fontSize={24}
                fontWeight={700}
                mt={1}
                textTransform="capitalize"
              >
                {user?.role.toLowerCase()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ bgcolor: "primary.main", color: "white" }}>
            <CardContent>
              <Typography sx={{ opacity: 0.8 }}>Next move</Typography>
              <Typography fontSize={18} fontWeight={600} mt={1}>
                Pick one priority and move it forward.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Typography variant="h2" mb={2}>
        Recent projects
      </Typography>
      {projects.isLoading ? (
        <Grid container spacing={2}>
          {[1, 2].map((i) => (
            <Grid size={{ xs: 12, md: 6 }} key={i}>
              <Skeleton variant="rounded" height={150} />
            </Grid>
          ))}
        </Grid>
      ) : projects.isError ? (
        <DataError onRetry={() => projects.refetch()} />
      ) : !projects.data?.length ? (
        <EmptyState
          title="Your workspace is ready"
          subtitle="Create a project to start organizing work into a clear board."
          ctaLabel={user?.role !== "MEMBER" ? "Create a project" : undefined}
          onCtaClick={() => location.assign("/projects")}
        />
      ) : (
        <Grid container spacing={2}>
          {projects.data.slice(0, 4).map((project) => (
            <Grid size={{ xs: 12, md: 6 }} key={project.id}>
              <Card
                component={Link}
                to={`/projects/${project.id}/board`}
                sx={{
                  display: "block",
                  textDecoration: "none",
                  transition: "120ms",
                  "&:hover": {
                    transform: "translateY(-2px)",
                    boxShadow: "var(--shadow-raised)",
                  },
                }}
              >
                <CardContent>
                  <Typography variant="h3">{project.name}</Typography>
                  <Typography color="text.secondary" mt={1}>
                    {project.description ||
                      "Open the board to start planning this project."}
                  </Typography>
                  <Typography color="primary" fontWeight={600} mt={2}>
                    Open board →
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}
