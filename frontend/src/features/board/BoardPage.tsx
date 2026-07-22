import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import {
  Box,
  Button,
  Card,
  CardContent,
  Skeleton,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { queryClient, queryKeys } from "../../app/queryClient";
import { DataError } from "../../components/DataError";
import { EmptyState } from "../../components/EmptyState";
import { PageHeader } from "../../components/PageHeader";
import { PriorityChip } from "../../components/PriorityChip";
import { projectsApi, tasksApi, usersApi } from "../../core/api/endpoints";
import { useFeedback } from "../../core/feedback/FeedbackProvider";
import type { BoardResponse, TaskResponse } from "../../core/models/api";
import { StatusColumn } from "./StatusColumn";
import { TaskDialog } from "./TaskDialog";

export default function BoardPage() {
  const projectId = Number(useParams().id);
  const theme = useTheme();
  const mobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { showFeedback } = useFeedback();
  const [selectedColumn, setSelectedColumn] = useState(0);
  const [dialog, setDialog] = useState<{
    task: TaskResponse | null;
    columnId?: number;
  } | null>(null);
  const [activeTask, setActiveTask] = useState<TaskResponse | null>(null);
  const project = useQuery({
    queryKey: queryKeys.project(projectId),
    queryFn: () => projectsApi.get(projectId),
    enabled: Number.isFinite(projectId),
  });
  const board = useQuery({
    queryKey: queryKeys.board(projectId),
    queryFn: () => projectsApi.board(projectId),
    enabled: Number.isFinite(projectId),
  });
  const users = useQuery({ queryKey: queryKeys.users, queryFn: usersApi.list });
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const move = useMutation({
    mutationFn: ({
      taskId,
      columnId,
      position,
    }: {
      taskId: number;
      columnId: number;
      position: number;
    }) => tasksApi.move(taskId, columnId, position),
    onMutate: async (variables) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.board(projectId) });
      const previous = queryClient.getQueryData<BoardResponse>(
        queryKeys.board(projectId),
      );
      if (previous)
        queryClient.setQueryData(
          queryKeys.board(projectId),
          moveInBoard(
            previous,
            variables.taskId,
            variables.columnId,
            variables.position,
          ),
        );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous)
        queryClient.setQueryData(queryKeys.board(projectId), context.previous);
      showFeedback("Could not move the task. The board was restored.", "error");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.board(projectId) });
      queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
    },
  });
  const quickCreate = useMutation({
    mutationFn: ({ columnId, title }: { columnId: number; title: string }) =>
      tasksApi.create(projectId, { columnId, title }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.board(projectId) });
      showFeedback("Task created");
    },
    onError: () => showFeedback("Could not create the task", "error"),
  });

  const handleStart = (event: DragStartEvent) =>
    setActiveTask(event.active.data.current?.task as TaskResponse | null);
  const handleEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    if (!event.over) return;
    const taskId = Number(String(event.active.id).replace("task-", ""));
    let columnId: number;
    let position: number;
    const overId = String(event.over.id);
    if (overId.startsWith("column-")) {
      columnId = Number(overId.replace("column-", ""));
      position =
        board.data?.columns.find((column) => column.id === columnId)?.tasks
          .length ?? 0;
    } else {
      const overTaskId = Number(overId.replace("task-", ""));
      const target = board.data?.columns.find((column) =>
        column.tasks.some((task) => task.id === overTaskId),
      );
      if (!target) return;
      columnId = target.id;
      position = target.tasks.findIndex((task) => task.id === overTaskId);
    }
    const current = board.data?.columns.find((column) =>
      column.tasks.some((task) => task.id === taskId),
    );
    if (
      current?.id === columnId &&
      current.tasks.findIndex((task) => task.id === taskId) === position
    )
      return;
    move.mutate({ taskId, columnId, position });
  };

  if (!Number.isFinite(projectId))
    return (
      <Box className="page-container">
        <DataError
          message="This project link is invalid."
          onRetry={() => location.assign("/projects")}
        />
      </Box>
    );
  return (
    <Box className="page-container page-container--board">
      <PageHeader
        title={project.data?.name ?? "Project board"}
        subtitle={
          project.data?.description ??
          "Move tasks through the workflow as work progresses."
        }
        actions={
          <Box display="flex" gap={1}>
            <Button component={Link} to={`/projects/${projectId}/tasks`}>
              Task list
            </Button>
            <Button
              variant="contained"
              onClick={() =>
                setDialog({ task: null, columnId: board.data?.columns[0]?.id })
              }
            >
              Create task
            </Button>
          </Box>
        }
      />
      {board.isLoading ? (
        <Box display="flex" gap={2}>
          {[1, 2, 3].map((item) => (
            <Skeleton key={item} variant="rounded" width={300} height={520} />
          ))}
        </Box>
      ) : board.isError ? (
        <DataError onRetry={() => board.refetch()} />
      ) : !board.data?.columns.length ? (
        <EmptyState
          title="No board columns"
          subtitle="This project does not have a workflow yet."
        />
      ) : (
        <>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCorners}
            onDragStart={handleStart}
            onDragEnd={handleEnd}
          >
            {mobile ? (
              <>
                <Tabs
                  value={Math.min(
                    selectedColumn,
                    board.data.columns.length - 1,
                  )}
                  onChange={(_, value: number) => setSelectedColumn(value)}
                  variant="scrollable"
                  sx={{ mb: 2 }}
                >
                  {board.data.columns.map((column) => (
                    <Tab
                      key={column.id}
                      label={`${column.name} (${column.tasks.length})`}
                    />
                  ))}
                </Tabs>
                <StatusColumn
                  fullWidth
                  column={
                    board.data.columns[
                      Math.min(selectedColumn, board.data.columns.length - 1)
                    ]
                  }
                  pending={quickCreate.isPending}
                  onTaskClick={(task) => setDialog({ task })}
                  onQuickCreate={(columnId, title) =>
                    quickCreate.mutate({ columnId, title })
                  }
                />
              </>
            ) : (
              <Box className="kanban-scroll">
                {board.data.columns.map((column) => (
                  <StatusColumn
                    key={column.id}
                    column={column}
                    pending={quickCreate.isPending}
                    onTaskClick={(task) => setDialog({ task })}
                    onQuickCreate={(columnId, title) =>
                      quickCreate.mutate({ columnId, title })
                    }
                  />
                ))}
              </Box>
            )}
            <DragOverlay>
              {activeTask && (
                <Card
                  sx={{
                    width: 292,
                    transform: "rotate(4deg)",
                    opacity: 0.95,
                    boxShadow: "var(--shadow-raised)",
                  }}
                >
                  <CardContent>
                    <Typography fontWeight={600} mb={1.5}>
                      {activeTask.title}
                    </Typography>
                    <PriorityChip priority={activeTask.priority} />
                  </CardContent>
                </Card>
              )}
            </DragOverlay>
          </DndContext>
          {dialog && (
            <TaskDialog
              open
              projectId={projectId}
              task={dialog.task}
              initialColumnId={dialog.columnId}
              columns={board.data.columns}
              users={users.data ?? []}
              onClose={() => setDialog(null)}
            />
          )}
        </>
      )}
    </Box>
  );
}

export function moveInBoard(
  board: BoardResponse,
  taskId: number,
  targetColumnId: number,
  requestedPosition: number,
): BoardResponse {
  let moving: TaskResponse | undefined;
  const columns = board.columns.map((column) => {
    const found = column.tasks.find((task) => task.id === taskId);
    if (found) moving = found;
    return {
      ...column,
      tasks: column.tasks
        .filter((task) => task.id !== taskId)
        .map((task, position) => ({ ...task, position })),
    };
  });
  if (!moving) return board;
  return {
    ...board,
    columns: columns.map((column) => {
      if (column.id !== targetColumnId) return column;
      const position = Math.min(requestedPosition, column.tasks.length);
      const updated = {
        ...moving!,
        columnId: column.id,
        columnName: column.name,
        position,
      };
      const tasks = [...column.tasks];
      tasks.splice(position, 0, updated);
      return {
        ...column,
        tasks: tasks.map((task, index) => ({ ...task, position: index })),
      };
    }),
  };
}
