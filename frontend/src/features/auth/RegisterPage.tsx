import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Link as MuiLink,
  TextField,
  Typography,
} from "@mui/material";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { ApiError } from "../../core/api/apiClient";
import { useAuth } from "../../core/auth/AuthProvider";

const schema = z.object({
  organizationName: z
    .string()
    .trim()
    .min(1, "Organization name is required")
    .max(120),
  fullName: z.string().trim().min(1, "Full name is required").max(120),
  email: z.email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: createAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: "onBlur" });
  const submit = handleSubmit(async (values) => {
    setServerError("");
    try {
      await createAccount(values);
      navigate("/dashboard", { replace: true });
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors)
        Object.entries(error.fieldErrors).forEach(([field, message]) =>
          setError(field as keyof FormValues, { message }),
        );
      else
        setServerError(
          error instanceof ApiError
            ? error.message
            : "Unable to create account",
        );
    }
  });
  return (
    <Box component="form" onSubmit={submit} noValidate>
      <Typography variant="h1">Create your workspace</Typography>
      <Typography color="text.secondary" mt={1} mb={3}>
        Start with your organization and admin account.
      </Typography>
      {serverError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {serverError}
        </Alert>
      )}
      <TextField
        fullWidth
        label="Organization name"
        error={Boolean(errors.organizationName)}
        helperText={errors.organizationName?.message}
        {...register("organizationName")}
        sx={{ mb: 2 }}
      />
      <TextField
        fullWidth
        label="Full name"
        autoComplete="name"
        error={Boolean(errors.fullName)}
        helperText={errors.fullName?.message}
        {...register("fullName")}
        sx={{ mb: 2 }}
      />
      <TextField
        fullWidth
        label="Email"
        autoComplete="email"
        error={Boolean(errors.email)}
        helperText={errors.email?.message}
        {...register("email")}
        sx={{ mb: 2 }}
      />
      <TextField
        fullWidth
        label="Password"
        type="password"
        autoComplete="new-password"
        error={Boolean(errors.password)}
        helperText={errors.password?.message ?? "Use at least 8 characters"}
        {...register("password")}
        sx={{ mb: 2.5 }}
      />
      <Button
        fullWidth
        type="submit"
        variant="contained"
        size="large"
        disabled={isSubmitting}
      >
        {isSubmitting && (
          <CircularProgress color="inherit" size={16} sx={{ mr: 1 }} />
        )}
        {isSubmitting ? "Creating workspace..." : "Create workspace"}
      </Button>
      <Typography textAlign="center" mt={3} color="text.secondary">
        Already have an account?{" "}
        <MuiLink component={Link} to="/login" fontWeight={600}>
          Sign in
        </MuiLink>
      </Typography>
    </Box>
  );
}
