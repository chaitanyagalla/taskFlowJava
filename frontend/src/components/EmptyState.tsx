import { Box, Button, Typography } from "@mui/material";

export function EmptyState({
  title,
  subtitle,
  ctaLabel,
  onCtaClick,
}: {
  title: string;
  subtitle: string;
  ctaLabel?: string;
  onCtaClick?: () => void;
}) {
  return (
    <Box className="content-card" textAlign="center" py={7} px={3}>
      <Box
        width={52}
        height={52}
        borderRadius="16px"
        bgcolor="primary.light"
        color="primary.main"
        display="grid"
        sx={{ placeItems: "center" }}
        mx="auto"
        mb={2}
        fontSize={24}
      >
        ✓
      </Box>
      <Typography variant="h3">{title}</Typography>
      <Typography color="text.secondary" mt={1} mb={ctaLabel ? 2.5 : 0}>
        {subtitle}
      </Typography>
      {ctaLabel && (
        <Button variant="contained" onClick={onCtaClick}>
          {ctaLabel}
        </Button>
      )}
    </Box>
  );
}
