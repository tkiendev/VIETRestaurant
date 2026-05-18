export const formatMoney = (amount) => {
  const validAmount = Number(amount) || 0;
  return validAmount.toLocaleString("vi-VN", {
    style: "currency",
    currency: "VND",
  });
};

export const getStatsByRange = (invoicesList, range) => {
  const now = new Date();
  const startOfDay = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const startOfWeek = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1),
  ).getTime();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

  const filtered = invoicesList.filter((inv) => {
    if (range === "day") return inv.timestamp >= startOfDay;
    if (range === "week") return inv.timestamp >= startOfWeek;
    if (range === "month") return inv.timestamp >= startOfMonth;
    return true;
  });

  const total = filtered.reduce((sum, inv) => sum + inv.total, 0);
  const cash = filtered
    .filter((inv) => inv.method === "cash")
    .reduce((sum, inv) => sum + inv.total, 0);
  const transfer = filtered
    .filter((inv) => inv.method === "transfer")
    .reduce((sum, inv) => sum + inv.total, 0);

  return { total, cash, transfer, count: filtered.length, list: filtered };
};
