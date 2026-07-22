import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { ProjectRequest, ProjectResponse } from "../../core/models/api";

const schema = z.object({
  name: z.string().trim().min(1, "Project name is required").max(160),
  description: z.string().max(5000, "Description is too long").optional(),
});
type Values = z.infer<typeof schema>;

export function ProjectDialog({
  open,
  project,
  pending,
  onClose,
  onSubmit,
}: {
  open: boolean;
  project?: ProjectResponse | null;
  pending: boolean;
  onClose: () => void;
  onSubmit: (request: ProjectRequest) => void;
}) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    mode: "onBlur",
    defaultValues: { name: "", description: "" },
  });
  useEffect(() => {
    if (open)
      reset({
        name: project?.name ?? "",
        description: project?.description ?? "",
      });
  }, [open, project, reset]);
  return (
    <Dialog
      open={open}
      onClose={pending ? undefined : onClose}
      maxWidth="sm"
      fullWidth
    >
      <form
        onSubmit={handleSubmit((values) =>
          onSubmit({
            name: values.name.trim(),
            description: values.description?.trim() || null,
          }),
        )}
      >
        <DialogTitle>{project ? "Edit project" : "Create project"}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            label="Project name"
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
            sx={{ mt: 1, mb: 2 }}
          />
          <TextField
            fullWidth
            multiline
            minRows={4}
            label="Description"
            error={Boolean(errors.description)}
            helperText={
              errors.description?.message ??
              "Add context so the team knows what success looks like"
            }
            {...register("description")}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={pending}>
            {pending && (
              <CircularProgress size={16} color="inherit" sx={{ mr: 1 }} />
            )}
            {pending
              ? "Saving..."
              : project
                ? "Save changes"
                : "Create project"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
