"use client";

// ข้อมูลตัวอย่างของหน้า Dashboard (ตัวเลข KPI, กราฟรายได้, คำสั่งซื้อ, โปรเจกต์)
// เป็น .tsx เพราะใน kpis มี JSX (<TrendingUpRounded /> ฯลฯ) ฝังอยู่ — .ts เขียน JSX ไม่ได้
import { ReactNode } from "react";
import TrendingUpRounded from "@mui/icons-material/TrendingUpRounded";
import ShoppingCartRounded from "@mui/icons-material/ShoppingCartRounded";
import PeopleRounded from "@mui/icons-material/PeopleRounded";
import Inventory2Rounded from "@mui/icons-material/Inventory2Rounded";

export type Kpi = {
  label: string;
  value: string;
  change: string;
  up: boolean;
  icon: ReactNode;
  color: string;
};

export const kpis: Kpi[] = [
  {
    label: "Total Revenue",
    value: "$54,320",
    change: "+12.4%",
    up: true,
    icon: <TrendingUpRounded />,
    color: "primary.main",
  },
  {
    label: "Orders",
    value: "1,284",
    change: "+8.1%",
    up: true,
    icon: <ShoppingCartRounded />,
    color: "secondary.main",
  },
  {
    label: "New Customers",
    value: "342",
    change: "-2.3%",
    up: false,
    icon: <PeopleRounded />,
    color: "success.main",
  },
  {
    label: "Products in Stock",
    value: "5,910",
    change: "+4.7%",
    up: true,
    icon: <Inventory2Rounded />,
    color: "warning.main",
  },
];

export type RevenuePoint = { month: string; value: number };

export const revenueByMonth: RevenuePoint[] = [
  { month: "Jan", value: 32 },
  { month: "Feb", value: 45 },
  { month: "Mar", value: 38 },
  { month: "Apr", value: 61 },
  { month: "May", value: 55 },
  { month: "Jun", value: 74 },
  { month: "Jul", value: 68 },
  { month: "Aug", value: 86 },
  { month: "Sep", value: 79 },
  { month: "Oct", value: 94 },
  { month: "Nov", value: 88 },
  { month: "Dec", value: 100 },
];

export type Order = {
  id: string;
  customer: string;
  date: string;
  amount: string;
  status: string;
};

export const orders: Order[] = [
  { id: "#ORD-1042", customer: "Somchai Jaidee", date: "Dec 2, 2026", amount: "$1,250.00", status: "Paid" },
  { id: "#ORD-1041", customer: "Nisha Patel", date: "Dec 2, 2026", amount: "$340.50", status: "Pending" },
  { id: "#ORD-1040", customer: "Anna Larsen", date: "Dec 1, 2026", amount: "$2,980.00", status: "Paid" },
  { id: "#ORD-1039", customer: "Tanaka Ken", date: "Dec 1, 2026", amount: "$89.99", status: "Shipped" },
  { id: "#ORD-1038", customer: "Maria Garcia", date: "Nov 30, 2026", amount: "$675.25", status: "Refunded" },
];

export type Project = { name: string; team: string[]; progress: number };

export const projects: Project[] = [
  { name: "Website redesign", team: ["A", "B", "C"], progress: 78 },
  { name: "Mobile app beta", team: ["D", "E"], progress: 45 },
  { name: "Marketing campaign", team: ["F", "G", "H"], progress: 92 },
];
