"use client";

// แผง "โปรเจกต์ที่กำลังดำเนินการ" ของหน้า Dashboard
// แต่ละโปรเจกต์แสดงชื่อ + แถบความคืบหน้า (LinearProgress) + รูปทีม (AvatarGroup)

import Avatar from "@mui/material/Avatar";
import AvatarGroup from "@mui/material/AvatarGroup";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import FolderRounded from "@mui/icons-material/FolderRounded";
import type { Project } from "../data/dashboard";

type ProjectsPanelProps = {
  projects: Project[];
};

export default function ProjectsPanel({ projects }: ProjectsPanelProps) {
  return (
    <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3 }}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Active projects
        </Typography>
        <Chip
          label={`${projects.length} active`}
          size="small"
          color="primary"
          variant="outlined"
        />
      </Box>
      <Stack spacing={2.5}>
        {/* วนโปรเจกต์แต่ละอัน: ชื่อ+เปอร์เซ็นต์, แถบความคืบหน้า, รูปทีม */}
        {projects.map((project) => (
          <Box key={project.name}>
            {/* แถวชื่อโปรเจกต์ + ตัวเลข % ด้านขวา */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 0.75,
              }}
            >
              <FolderRounded fontSize="small" color="action" />
              <Typography variant="body2" sx={{ fontWeight: 600, flexGrow: 1 }}>
                {project.name}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {project.progress}%
              </Typography>
            </Box>
            {/* แถบความคืบหน้า (determinate ตาม progress) */}
            <LinearProgress
              variant="determinate"
              value={project.progress}
              sx={{ height: 8, borderRadius: 4, mb: 0.75 }}
            />
            {/* รูปทีมชิดขวา แสดงสูงสุด 4 คน ที่เหลือรวมเป็น +N */}
            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
              <AvatarGroup
                max={4}
                sx={{
                  "& .MuiAvatar-root": {
                    width: 26,
                    height: 26,
                    fontSize: 12,
                  },
                }}
              >
                {project.team.map((member) => (
                  <Avatar key={member}>{member}</Avatar>
                ))}
              </AvatarGroup>
            </Box>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}
