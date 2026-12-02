"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import PageHeader from "../../components/PageHeader";
import RoleCard from "../../components/RoleCard";
import RolesTable from "../../components/RolesTable";
import AddRounded from "@mui/icons-material/AddRounded";
import { roles } from "../../data/roles";

export default function RolePage() {
  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      <PageHeader
        title="Roles"
        subtitle="Define roles and what each of them can access."
        action={
          <Button variant="contained" startIcon={<AddRounded />}>
            Add role
          </Button>
        }
      />

      {/* Role summary cards */}
      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            xl: "repeat(4, 1fr)",
          },
          mb: 3,
        }}
      >
        {roles.map((role) => ( // วน 1 การ์ดต่อ 1 role
          <RoleCard key={role.id} role={role} />
        ))}
      </Box>

      {/* Roles table */}
      <RolesTable roles={roles} />
    </Box>
  );
}
