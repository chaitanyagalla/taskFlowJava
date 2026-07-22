import { Avatar } from "@mui/material";

export function UserAvatar({
  name,
  size = "md",
}: {
  name: string;
  size?: "sm" | "md";
}) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const colors = ["#4F46E5", "#0284C7", "#16A34A", "#D97706", "#64748B"];
  const index =
    [...name].reduce((sum, char) => sum + char.charCodeAt(0), 0) %
    colors.length;
  const pixels = size === "sm" ? 28 : 36;
  return (
    <Avatar
      sx={{
        width: pixels,
        height: pixels,
        bgcolor: colors[index],
        fontSize: size === "sm" ? 11 : 13,
        fontWeight: 600,
      }}
    >
      {initials}
    </Avatar>
  );
}
