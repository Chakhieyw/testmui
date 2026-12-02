// ข้อมูลตัวอย่างของหน้า Account Settings (ไม่มี JSX จึงเป็น .ts)
// notifications = ตัวเลือกเปิด/ปิดการแจ้งเตือนแต่ละช่องทาง (enabled = ค่าเริ่มต้นของ Switch)
export type NotificationOption = {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
};

export const notificationOptions: NotificationOption[] = [
  {
    id: "email-digest",
    label: "Email digest",
    description: "Weekly summary of orders, users and revenue.",
    enabled: true,
  },
  {
    id: "order-alerts",
    label: "Order alerts",
    description: "Immediate email when a new order comes in.",
    enabled: true,
  },
  {
    id: "push",
    label: "Push notifications",
    description: "Browser notifications for mentions and comments.",
    enabled: false,
  },
  {
    id: "product-updates",
    label: "Product updates",
    description: "News about features, improvements and offers.",
    enabled: false,
  },
];
