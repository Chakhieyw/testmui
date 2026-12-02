"use client";

// หน้า Dashboard (/dashboard)
// KPI/กราฟ/โปรเจกต์ยังใช้ข้อมูล local จาก data/dashboard.tsx
// ส่วน orders ดึงจริงจาก backend (GET /api/orders)
import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import PageHeader from "../../components/PageHeader";
import KpiCard from "../../components/KpiCard";
import RevenueChart from "../../components/RevenueChart";
import ProjectsPanel from "../../components/ProjectsPanel";
import OrdersTable from "../../components/OrdersTable";
import {
  kpis,
  revenueByMonth,
  orders as staticOrders,
  projects,
  type Order,
} from "../../data/dashboard";
import { apiGet } from "../../lib/api";

export default function DashboardPage() {
  // ข้อมูล orders จาก backend (เริ่มด้วย static ไว้ก่อน กันหน้าว่างช่วงโหลด)
  const [orders, setOrders] = useState<Order[]>(staticOrders);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // ดึง orders จาก backend — พลาดแล้วแสดง Alert แต่หน้ายังใช้ static ได้ต่อ
  useEffect(() => {
    (async () => {
      try {
        const body = await apiGet<{ orders: Order[] }>("/api/orders");
        setOrders(body.orders);
        setOrdersError(null);
      } catch (err) {
        setOrdersError(
          err instanceof Error
            ? err.message
            : "Cannot load orders — showing sample data.",
        );
      } finally {
        setLoading(false);
      }
    })();
  }, []);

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

      {/* ข้อความเมื่อดึง orders จาก backend ไม่สำเร็จ */}
      {ordersError && !loading && (
        <Alert severity="warning" sx={{ mb: 2 }}>{ordersError}</Alert>
      )}

      {/* Recent orders — ข้อมูลจาก backend */}
      <OrdersTable orders={orders} />
    </Box>
  );
}
