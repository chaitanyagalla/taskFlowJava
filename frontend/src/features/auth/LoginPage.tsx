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
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { ApiError } from "../../core/api/apiClient";
import { useAuth } from "../../core/auth/AuthProvider";

const schema = z.object({
  email: z.email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), mode: "onBlur" });
  const submit = handleSubmit(async (values) => {
    setServerError("");
    try {
      await login(values);
      navigate(params.get("returnUrl") || "/dashboard", { replace: true });
    } catch (error) {
      setServerError(
        error instanceof ApiError ? error.message : "Unable to sign in",
      );
    }
  });
  return (
    <Box component="form" onSubmit={submit} noValidate>
      <Typography variant="h1">Welcome back</Typography>
      <Typography color="text.secondary" mt={1} mb={3}>
        Sign in to continue to your workspace.
      </Typography>
      {serverError && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {serverError}
        </Alert>
      )}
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
        autoComplete="current-password"
        error={Boolean(errors.password)}
        helperText={errors.password?.message}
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
        {isSubmitting ? "Signing in..." : "Sign in"}
      </Button>
      <Typography textAlign="center" mt={3} color="text.secondary">
        New to TaskFlow?{" "}
        <MuiLink component={Link} to="/register" fontWeight={600}>
          Create an account
        </MuiLink>
      </Typography>
    </Box>
  );
}
