"use client";

import Box from "@mui/material/Box";
import PageHeader from "../../components/PageHeader";
import KpiCard from "../../components/KpiCard";
import RevenueChart from "../../components/RevenueChart";
import ProjectsPanel from "../../components/ProjectsPanel";
import OrdersTable from "../../components/OrdersTable";
import { kpis, revenueByMonth, orders, projects } from "../../data/dashboard";

export default function DashboardPage() {
  return (
    <Box sx={{ p: { xs: 2, sm: 3, lg: 4 } }}>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back, Mongk. Here's what's happening today."
      />

      {/* KPI cards */}
      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            xl: "repeat(4, 1fr)",
          },
          mb: 2.5,
        }}
      >
        {kpis.map((kpi) => ( // วน 4 การ์ด KPI
          <KpiCard key={kpi.label} kpi={kpi} />
        ))}
      </Box>

      {/* Chart + projects */}
      <Box
        sx={{
          display: "grid",
          gap: 2.5,
          gridTemplateColumns: { xs: "1fr", lg: "2fr 1fr" },
          mb: 2.5,
        }}
      >
        <RevenueChart data={revenueByMonth} /> {/* กราฟ (ยาว 2 ส่วน) */}
        <ProjectsPanel projects={projects} /> {/* แผงโปรเจกต์ (ยาว 1 ส่วน) */}
      </Box>

      {/* Recent orders */}
      <OrdersTable orders={orders} />
    </Box>
  );
}
