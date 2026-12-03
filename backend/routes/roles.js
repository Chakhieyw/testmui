// Routes จัดการ role: GET/POST/PATCH/DELETE /api/roles
import { Router } from "express";
import {
  listRoles,
  insertRole,
  updateRole,
  deleteRole,
} from "../db/roles.js";
import { countUsersWithRole } from "../db/users.js";
import { requireAuth, requirePermission } from "../middleware/auth.js";

const router = Router();

router.get("/", requireAuth, async (_req, res) => {
  try {
    res.json({ roles: await listRoles() });
  } catch (err) {
    console.error("list roles error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

router.post("/", requirePermission("Roles"), async (req, res) => {
  const { id, name, description, permissions, status } = req.body ?? {};
  if (!id || !name || !Array.isArray(permissions) || permissions.length === 0) {
    return res
      .status(400)
      .json({ error: "Id, name and at least one permission are required." });
  }
  try {
    const role = await insertRole({
      id,
      name,
      description: description ?? "No description.",
      permissions,
      status: status ?? "Active",
    });
    res.status(201).json({ role });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Role name or id already exists." });
    }
    console.error("create role error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

// PATCH /api/roles/:id — แก้ไข role — 🔒 ต้องมี permission "Roles"
router.patch("/:id", requirePermission("Roles"), async (req, res) => {
  const { name, description, permissions, status } = req.body ?? {};

  // เก็บเฉพาะฟิลด์ที่ส่งมาจริง — PATCH แก้เท่าที่ขอ ไม่ต้องส่งครบ
  const fields = {};
  if (name !== undefined) fields.name = name;
  if (description !== undefined) fields.description = description;
  if (permissions !== undefined) {
    if (!Array.isArray(permissions) || permissions.length === 0) {
      return res
        .status(400)
        .json({ error: "Permissions must be a non-empty array." });
    }
    fields.permissions = permissions;
  }
  if (status !== undefined) fields.status = status;

  if (Object.keys(fields).length === 0) {
    return res.status(400).json({ error: "Nothing to update." });
  }

  try {
    const role = await updateRole(req.params.id, fields);
    if (!role) return res.status(404).json({ error: "Role not found." });
    res.json({ role });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ error: "Role name already exists." });
    }
    console.error("update role error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

// DELETE /api/roles/:id — ลบ role — 🔒 ต้องมี permission "Roles"
// กติกา: role ที่ยังมีผู้ใช้ถืออยู่ ลบไม่ได้ (กันผู้ใช้กลายเป็น role ที่ไม่มีอยู่)
router.delete("/:id", requirePermission("Roles"), async (req, res) => {
  try {
    const roles = await listRoles();
    const target = roles.find((r) => r.id === req.params.id);
    if (!target) return res.status(404).json({ error: "Role not found." });

    const userCount = await countUsersWithRole(target.name);
    if (userCount > 0) {
      return res.status(409).json({
        error: `Cannot delete "${target.name}" — ${userCount} user(s) still have this role. Reassign them first.`,
      });
    }

    await deleteRole(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error("delete role error:", err.message);
    res.status(500).json({ error: "Server error." });
  }
});

export default router;
