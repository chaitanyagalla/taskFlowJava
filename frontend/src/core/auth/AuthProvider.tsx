import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/endpoints";
import { setUnauthorizedHandler } from "../api/apiClient";
import type {
  LoginRequest,
  RegisterRequest,
  UserResponse,
} from "../models/api";
import { tokenService } from "./tokenService";
import { queryClient } from "../../app/queryClient";
import { useFeedback } from "../feedback/FeedbackProvider";

type AuthContextValue = {
  user: UserResponse | null;
  isLoading: boolean;
  login: (request: LoginRequest) => Promise<void>;
  register: (request: RegisterRequest) => Promise<void>;
  logout: () => void;
};
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setLoading] = useState(Boolean(tokenService.get()));
  const navigate = useNavigate();
  const { showFeedback } = useFeedback();

  const logout = useCallback(() => {
    tokenService.clear();
    setUser(null);
    queryClient.clear();
    navigate("/login", { replace: true });
  }, [navigate]);

  useEffect(() => {
    if (!tokenService.get()) return;
    authApi
      .me()
      .then(setUser)
      .catch(() => tokenService.clear())
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenService.clear();
      setUser(null);
      queryClient.clear();
      showFeedback("Session expired. Please sign in again.", "error");
      navigate(`/login?returnUrl=${encodeURIComponent(location.pathname)}`, {
        replace: true,
      });
    });
    return () => setUnauthorizedHandler(null);
  }, [navigate, showFeedback]);

  const completeAuth = useCallback(
    async (
      request: LoginRequest | RegisterRequest,
      mode: "login" | "register",
    ) => {
      const response =
        mode === "login"
          ? await authApi.login(request as LoginRequest)
          : await authApi.register(request as RegisterRequest);
      tokenService.set(response.accessToken);
      setUser(response.user);
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      login: (request) => completeAuth(request, "login"),
      register: (request) => completeAuth(request, "register"),
      logout,
    }),
    [completeAuth, isLoading, logout, user],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
