import {
  Box,
  Button,
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Typography,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { queryKeys } from "../../app/queryClient";
import { DataError } from "../../components/DataError";
import { EmptyState } from "../../components/EmptyState";
import { PageHeader } from "../../components/PageHeader";
import { PriorityChip } from "../../components/PriorityChip";
import { UserAvatar } from "../../components/UserAvatar";
import { projectsApi, tasksApi, usersApi } from "../../core/api/endpoints";
import { useDebouncedValue } from "../../core/hooks/useDebouncedValue";
import type { TaskFilters, TaskResponse } from "../../core/models/api";
import { formatDate, isOverdue } from "../../core/utils/date";
import { TaskDialog } from "../board/TaskDialog";
import { FilterBar } from "./FilterBar";

const initialFilters: TaskFilters = {
  search: "",
  columnId: "",
  priority: "",
  assigneeId: "",
};

export default function TaskListPage() {
  const projectId = Number(useParams().id);
  const [filters, setFilters] = useState(initialFilters);
  const debouncedSearch = useDebouncedValue(filters.search);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(20);
  const [selected, setSelected] = useState<TaskResponse | null | undefined>(
    undefined,
  );
  const project = useQuery({
    queryKey: queryKeys.project(projectId),
    queryFn: () => projectsApi.get(projectId),
  });
  const board = useQuery({
    queryKey: queryKeys.board(projectId),
    queryFn: () => projectsApi.board(projectId),
  });
  const users = useQuery({ queryKey: queryKeys.users, queryFn: usersApi.list });
  const requestFilters = {
    page,
    size,
    sort: "updatedAt,desc",
    search: debouncedSearch || undefined,
    columnId: filters.columnId || undefined,
    priority: filters.priority || undefined,
    assigneeId: filters.assigneeId || undefined,
  };
  const tasks = useQuery({
    queryKey: queryKeys.tasks(projectId, requestFilters),
    queryFn: () => tasksApi.list(projectId, requestFilters),
  });
  const changeFilters = (next: TaskFilters) => {
    setFilters(next);
    setPage(0);
  };
  return (
    <Box className="page-container">
      <PageHeader
        title={`${project.data?.name ?? "Project"} tasks`}
        subtitle="Search, filter, and update every task from one view."
        actions={
          <Box display="flex" gap={1}>
            <Button component={Link} to={`/projects/${projectId}/board`}>
              Board view
            </Button>
            <Button variant="contained" onClick={() => setSelected(null)}>
              Create task
            </Button>
          </Box>
        }
      />
      <FilterBar
        columns={board.data?.columns ?? []}
        users={users.data ?? []}
        value={filters}
        onChange={changeFilters}
      />
      {tasks.isLoading ? (
        <Box>
          {[1, 2, 3, 4].map((item) => (
            <Skeleton key={item} variant="rounded" height={62} sx={{ mb: 1 }} />
          ))}
        </Box>
      ) : tasks.isError ? (
        <DataError onRetry={() => tasks.refetch()} />
      ) : !tasks.data?.content.length ? (
        <EmptyState
          title="No tasks found"
          subtitle={
            Object.values(filters).some(Boolean)
              ? "Try clearing one or more filters."
              : "Create a task to start planning this project."
          }
          ctaLabel={
            !Object.values(filters).some(Boolean) ? "Create task" : undefined
          }
          onCtaClick={() => setSelected(null)}
        />
      ) : (
        <Paper variant="outlined">
          <TableContainer>
            <Table sx={{ minWidth: 760 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Task</TableCell>
                  <TableCell>Column</TableCell>
                  <TableCell>Priority</TableCell>
                  <TableCell>Assignee</TableCell>
                  <TableCell>Due date</TableCell>
                  <TableCell align="right">Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tasks.data.content.map((task) => (
                  <TableRow key={task.id} hover>
                    <TableCell>
                      <Typography fontWeight={600}>{task.title}</Typography>
                      <Typography
                        fontSize={12}
                        color="text.secondary"
                        maxWidth={320}
                        noWrap
                      >
                        {task.description || "No description"}
                      </Typography>
                    </TableCell>
                    <TableCell>{task.columnName}</TableCell>
                    <TableCell>
                      <PriorityChip priority={task.priority} />
                    </TableCell>
                    <TableCell>
                      {task.assignee ? (
                        <Box display="flex" alignItems="center" gap={1}>
                          <UserAvatar name={task.assignee.fullName} size="sm" />
                          {task.assignee.fullName}
                        </Box>
                      ) : (
                        <Typography color="text.secondary">
                          Unassigned
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography
                        color={
                          isOverdue(task.dueDate)
                            ? "error.main"
                            : "text.primary"
                        }
                      >
                        {task.dueDate ? formatDate(task.dueDate) : "—"}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button size="small" onClick={() => setSelected(task)}>
                        Open
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={tasks.data.totalElements}
            page={page}
            rowsPerPage={size}
            onPageChange={(_, next) => setPage(next)}
            onRowsPerPageChange={(event) => {
              setSize(Number(event.target.value));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 20, 50]}
          />
        </Paper>
      )}
      {selected !== undefined && board.data && (
        <TaskDialog
          open
          projectId={projectId}
          task={selected}
          initialColumnId={board.data.columns[0]?.id}
          columns={board.data.columns}
          users={users.data ?? []}
          onClose={() => setSelected(undefined)}
        />
      )}
    </Box>
  );
}
