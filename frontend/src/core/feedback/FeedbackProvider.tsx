import { Alert, Snackbar } from "@mui/material";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type Severity = "success" | "error" | "info";
type Feedback = { message: string; severity: Severity } | null;
type FeedbackContextValue = {
  showFeedback: (message: string, severity?: Severity) => void;
};
const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [feedback, setFeedback] = useState<Feedback>(null);
  const showFeedback = useCallback(
    (message: string, severity: Severity = "success") => {
      setFeedback({ message, severity });
    },
    [],
  );
  const value = useMemo(() => ({ showFeedback }), [showFeedback]);
  return (
    <FeedbackContext.Provider value={value}>
      {children}
      <Snackbar
        open={Boolean(feedback)}
        autoHideDuration={feedback?.severity === "error" ? 5000 : 3000}
        onClose={() => setFeedback(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity={feedback?.severity ?? "info"}
          variant="filled"
          onClose={() => setFeedback(null)}
        >
          {feedback?.message}
        </Alert>
      </Snackbar>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const value = useContext(FeedbackContext);
  if (!value)
    throw new Error("useFeedback must be used inside FeedbackProvider");
  return value;
}
