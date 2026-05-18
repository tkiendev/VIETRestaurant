export const ROLE_PERMISSIONS = {
  admin: [
    "order.view",
    "order.create",
    "order.update",
    "order.delete",
    "kitchen.view",
    "kitchen.update",
    "cashier.view",
    "cashier.payment",
    "cashier.history",
    "admin.menu.view",
    "admin.menu.create",
    "admin.menu.edit",
    "admin.menu.delete",
    "admin.category.view",
    "admin.category.create",
    "admin.category.edit",
    "admin.category.delete",
    "admin.table.view",
    "admin.table.create",
    "admin.table.edit",
    "admin.table.delete",
    "admin.staff.view",
    "admin.staff.create",
    "admin.staff.edit",
    "admin.staff.delete",
    "admin.customer.view",
  ],
  order: ["order.view", "order.create", "order.update", "order.table.view"],
  bếp: ["kitchen.view", "kitchen.update"],
  "thu ngân": ["cashier.view", "cashier.payment", "cashier.history"],
};

export function getPermissionsForRole(roleName) {
  if (!roleName) return [];
  const normalized = roleName.toLowerCase().trim();
  return ROLE_PERMISSIONS[normalized] || [];
}
