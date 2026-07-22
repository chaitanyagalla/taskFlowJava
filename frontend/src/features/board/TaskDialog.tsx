import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  MenuItem,
  Select,
  Tab,
  Tabs,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { queryClient, queryKeys } from "../../app/queryClient";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { UserAvatar } from "../../components/UserAvatar";
import { tasksApi } from "../../core/api/endpoints";
import { ApiError } from "../../core/api/apiClient";
import { useAuth } from "../../core/auth/AuthProvider";
import { useFeedback } from "../../core/feedback/FeedbackProvider";
import type {
  BoardColumnResponse,
  Priority,
  TaskResponse,
  UserResponse,
} from "../../core/models/api";

const schema = z.object({
  title: z.string().trim().min(1, "Task title is required").max(255),
  description: z.string().max(10000).optional(),
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]),
  dueDate: z.string().optional(),
  assigneeId: z.union([z.number(), z.literal("")]),
  columnId: z.number(),
});
type Values = z.infer<typeof schema>;

export function TaskDialog({
  open,
  projectId,
  task,
  initialColumnId,
  columns,
  users,
  onClose,
}: {
  open: boolean;
  projectId: number;
  task: TaskResponse | null;
  initialColumnId?: number;
  columns: BoardColumnResponse[];
  users: UserResponse[];
  onClose: () => void;
}) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));
  const { showFeedback } = useFeedback();
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), mode: "onBlur" });
  useEffect(() => {
    if (!open) return;
    setTab(0);
    setGlobalError("");
    reset({
      title: task?.title ?? "",
      description: task?.description ?? "",
      priority: task?.priority ?? "MEDIUM",
      dueDate: task?.dueDate ?? "",
      assigneeId: task?.assignee?.id ?? "",
      columnId: task?.columnId ?? initialColumnId ?? columns[0]?.id,
    });
  }, [columns, initialColumnId, open, reset, task]);
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.board(projectId) });
    queryClient.invalidateQueries({ queryKey: ["tasks", projectId] });
  };
  const save = useMutation({
    mutationFn: async (values: Values) => {
      const payload = {
        title: values.title.trim(),
        description: values.description?.trim() || null,
        priority: values.priority as Priority,
        dueDate: values.dueDate || null,
        assigneeId: values.assigneeId === "" ? null : values.assigneeId,
      };
      if (!task)
        return tasksApi.create(projectId, {
          ...payload,
          columnId: values.columnId,
        });
      const updated = await tasksApi.update(task.id, payload);
      if (values.columnId !== task.columnId)
        await tasksApi.move(
          task.id,
          values.columnId,
          columns.find((column) => column.id === values.columnId)?.tasks
            .length ?? 0,
        );
      return updated;
    },
    onSuccess: () => {
      refresh();
      showFeedback(task ? "Task updated" : "Task created");
      onClose();
    },
    onError: (error) => {
      if (error instanceof ApiError && error.fieldErrors)
        Object.entries(error.fieldErrors).forEach(([field, message]) =>
          setError(field as keyof Values, { message }),
        );
      else
        setGlobalError(
          error instanceof ApiError ? error.message : "Could not save the task",
        );
    },
  });
  const remove = useMutation({
    mutationFn: () => tasksApi.delete(task!.id),
    onSuccess: () => {
      refresh();
      showFeedback("Task deleted");
      setConfirmDelete(false);
      onClose();
    },
    onError: () => showFeedback("Could not delete the task", "error"),
  });
  const canDelete =
    task && (user?.role !== "MEMBER" || task.createdById === user?.id);
  return (
    <>
      <Dialog
        open={open}
        onClose={save.isPending ? undefined : onClose}
        maxWidth="md"
        fullWidth
        fullScreen={fullScreen}
      >
        <DialogTitle>{task ? task.title : "Create task"}</DialogTitle>
        {task && (
          <Tabs
            value={tab}
            onChange={(_, value: number) => setTab(value)}
            sx={{ px: 3, borderBottom: "1px solid", borderColor: "divider" }}
          >
            <Tab label="Details" />
            <Tab label="Subtasks" />
            <Tab label="Comments" />
          </Tabs>
        )}
        {tab === 0 && (
          <Box
            component="form"
            onSubmit={handleSubmit((values) => save.mutate(values))}
          >
            <DialogContent>
              {globalError && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {globalError}
                </Alert>
              )}
              <TextField
                fullWidth
                label="Title"
                autoFocus={!task}
                error={Boolean(errors.title)}
                helperText={errors.title?.message}
                {...register("title")}
                sx={{ mb: 2 }}
              />
              <TextField
                fullWidth
                multiline
                minRows={3}
                label="Description"
                error={Boolean(errors.description)}
                helperText={errors.description?.message}
                {...register("description")}
                sx={{ mb: 2 }}
              />
              <Box
                display="grid"
                gridTemplateColumns={{ xs: "1fr", sm: "1fr 1fr" }}
                gap={2}
              >
                <Controller
                  name="priority"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small">
                      <InputLabel>Priority</InputLabel>
                      <Select label="Priority" {...field}>
                        {["CRITICAL", "HIGH", "MEDIUM", "LOW"].map(
                          (priority) => (
                            <MenuItem key={priority} value={priority}>
                              {priority[0] + priority.slice(1).toLowerCase()}
                            </MenuItem>
                          ),
                        )}
                      </Select>
                    </FormControl>
                  )}
                />
                <TextField
                  label="Due date"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  {...register("dueDate")}
                />
                <Controller
                  name="assigneeId"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small">
                      <InputLabel>Assignee</InputLabel>
                      <Select
                        label="Assignee"
                        {...field}
                        onChange={(event) =>
                          field.onChange(
                            String(event.target.value) === ""
                              ? ""
                              : Number(event.target.value),
                          )
                        }
                      >
                        <MenuItem value="">Unassigned</MenuItem>
                        {users.map((item) => (
                          <MenuItem key={item.id} value={item.id}>
                            {item.fullName}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
                <Controller
                  name="columnId"
                  control={control}
                  render={({ field }) => (
                    <FormControl size="small">
                      <InputLabel>Column</InputLabel>
                      <Select
                        label="Column"
                        {...field}
                        onChange={(event) =>
                          field.onChange(Number(event.target.value))
                        }
                      >
                        {columns.map((column) => (
                          <MenuItem key={column.id} value={column.id}>
                            {column.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                />
              </Box>
            </DialogContent>
            <DialogActions
              sx={{ justifyContent: canDelete ? "space-between" : "flex-end" }}
            >
              {canDelete && (
                <Button color="error" onClick={() => setConfirmDelete(true)}>
                  Delete task
                </Button>
              )}
              <Box>
                <Button onClick={onClose} disabled={save.isPending}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={save.isPending}
                  sx={{ ml: 1 }}
                >
                  {save.isPending && (
                    <CircularProgress
                      size={16}
                      color="inherit"
                      sx={{ mr: 1 }}
                    />
                  )}
                  {save.isPending
                    ? "Saving..."
                    : task
                      ? "Save changes"
                      : "Create task"}
                </Button>
              </Box>
            </DialogActions>
          </Box>
        )}
        {tab === 1 && task && <SubtasksPanel taskId={task.id} />}
        {tab === 2 && task && <CommentsPanel taskId={task.id} />}
      </Dialog>
      <ConfirmDialog
        open={confirmDelete}
        title="Delete task?"
        message={`Delete “${task?.title ?? ""}”? This cannot be undone.`}
        pending={remove.isPending}
        onClose={() => setConfirmDelete(false)}
        onConfirm={() => remove.mutate()}
      />
    </>
  );
}

function SubtasksPanel({ taskId }: { taskId: number }) {
  const { showFeedback } = useFeedback();
  const [title, setTitle] = useState("");
  const query = useQuery({
    queryKey: queryKeys.subtasks(taskId),
    queryFn: () => tasksApi.subtasks(taskId),
  });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.subtasks(taskId) });
  const create = useMutation({
    mutationFn: () => tasksApi.createSubtask(taskId, title.trim()),
    onSuccess: () => {
      setTitle("");
      refresh();
    },
    onError: () => showFeedback("Could not add the subtask", "error"),
  });
  const update = useMutation({
    mutationFn: tasksApi.updateSubtask,
    onSuccess: refresh,
    onError: () => showFeedback("Could not update the subtask", "error"),
  });
  const remove = useMutation({
    mutationFn: tasksApi.deleteSubtask,
    onSuccess: refresh,
    onError: () => showFeedback("Could not delete the subtask", "error"),
  });
  return (
    <DialogContent>
      <Box display="flex" gap={1} mb={2}>
        <TextField
          fullWidth
          label="New subtask"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && title.trim()) {
              event.preventDefault();
              create.mutate();
            }
          }}
        />
        <Button
          variant="contained"
          disabled={!title.trim() || create.isPending}
          onClick={() => create.mutate()}
        >
          Add
        </Button>
      </Box>
      {query.isError && (
        <Alert severity="error">Could not load subtasks.</Alert>
      )}
      <List>
        {query.data?.map((subtask) => (
          <ListItem
            key={subtask.id}
            divider
            secondaryAction={
              <IconButton
                aria-label={`Delete ${subtask.title}`}
                color="error"
                onClick={() => remove.mutate(subtask.id)}
              >
                ×
              </IconButton>
            }
          >
            <ListItemAvatar>
              <Checkbox
                edge="start"
                checked={subtask.done}
                onChange={() =>
                  update.mutate({ ...subtask, done: !subtask.done })
                }
              />
            </ListItemAvatar>
            <ListItemText
              primary={subtask.title}
              sx={{
                textDecoration: subtask.done ? "line-through" : "none",
                color: subtask.done ? "text.secondary" : "text.primary",
              }}
            />
          </ListItem>
        ))}
        {query.data?.length === 0 && (
          <Typography color="text.secondary" textAlign="center" py={4}>
            Break this task into smaller steps.
          </Typography>
        )}
      </List>
    </DialogContent>
  );
}

function CommentsPanel({ taskId }: { taskId: number }) {
  const { showFeedback } = useFeedback();
  const { user } = useAuth();
  const [body, setBody] = useState("");
  const query = useQuery({
    queryKey: queryKeys.comments(taskId),
    queryFn: () => tasksApi.comments(taskId),
  });
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.comments(taskId) });
  const create = useMutation({
    mutationFn: () => tasksApi.createComment(taskId, body.trim()),
    onSuccess: () => {
      setBody("");
      refresh();
    },
    onError: () => showFeedback("Could not post the comment", "error"),
  });
  const remove = useMutation({
    mutationFn: tasksApi.deleteComment,
    onSuccess: refresh,
    onError: () => showFeedback("Could not delete the comment", "error"),
  });
  return (
    <DialogContent>
      <List>
        {query.data?.map((comment) => (
          <Box key={comment.id}>
            <ListItem
              alignItems="flex-start"
              secondaryAction={
                (user?.role !== "MEMBER" || comment.author.id === user?.id) && (
                  <IconButton
                    aria-label="Delete comment"
                    color="error"
                    onClick={() => remove.mutate(comment.id)}
                  >
                    ×
                  </IconButton>
                )
              }
            >
              <ListItemAvatar>
                <UserAvatar name={comment.author.fullName} size="sm" />
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Typography fontWeight={600}>
                    {comment.author.fullName}
                  </Typography>
                }
                secondary={
                  <Typography
                    color="text.secondary"
                    sx={{ whiteSpace: "pre-wrap" }}
                  >
                    {comment.body}
                  </Typography>
                }
              />
            </ListItem>
            <Divider />
          </Box>
        ))}
        {query.data?.length === 0 && (
          <Typography color="text.secondary" textAlign="center" py={3}>
            No comments yet. Start the conversation.
          </Typography>
        )}
      </List>
      <Box display="flex" gap={1} mt={2}>
        <TextField
          fullWidth
          multiline
          minRows={2}
          label="Add a comment"
          value={body}
          onChange={(event) => setBody(event.target.value)}
        />
        <Button
          variant="contained"
          disabled={!body.trim() || create.isPending}
          onClick={() => create.mutate()}
        >
          Post
        </Button>
      </Box>
    </DialogContent>
  );
}
