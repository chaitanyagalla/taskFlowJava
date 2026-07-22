import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <Box
      minHeight="100vh"
      display="grid"
      sx={{ placeItems: "center" }}
      textAlign="center"
      p={3}
    >
      <Box>
        <Typography color="primary" fontWeight={700}>
          404
        </Typography>
        <Typography variant="h1" mt={1}>
          That page is not on the board
        </Typography>
        <Typography color="text.secondary" mt={1} mb={3}>
          The link may be outdated or the page may have moved.
        </Typography>
        <Button component={Link} to="/dashboard" variant="contained">
          Back to dashboard
        </Button>
      </Box>
    </Box>
  );
}
