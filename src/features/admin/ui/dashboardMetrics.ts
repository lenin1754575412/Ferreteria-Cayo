export type Order = {
  id: string;
  createdAt: string;
  total: number;
  paymentStatus: string;
  status: string;
};

export type Product = {
  id: string;
  name: string;
  sku: string;
  brand: string;
  stock: number;
  price: number;
  active?: boolean | number;
};

export type Customer = {
  id: string;
  role: string;
};

export type DashboardData = {
  orders: Order[];
  products: Product[];
  users: Customer[];
};

export const money = (value: number) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);

const timezone = "America/Lima";

function dayKey(value: string | Date) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function calculateMetrics(data: DashboardData) {
  const now = new Date();
  const today = dayKey(now);

  const activeProducts = data.products.filter(
    p => p.active !== false && p.active !== 0
  );

  const validOrders = data.orders.filter(
    o => o.status !== "Cancelado"
  );

  const todayOrders = validOrders.filter(
    o => dayKey(o.createdAt) === today
  );

  const confirmed = validOrders.filter(
    o => o.paymentStatus === "Pago confirmado"
  );

  const todayConfirmed = confirmed.filter(
    o => dayKey(o.createdAt) === today
  );

  const confirmedTotal = todayConfirmed.reduce(
    (sum, o) => sum + Number(o.total || 0), 0
  );

  const lowStock = activeProducts
    .filter(p => p.stock <= 5)
    .sort((a, b) => a.stock - b.stock);

  const pending = validOrders.filter(
    o => o.paymentStatus !== "Pago confirmado"
  ).length;

  const delivered = validOrders.filter(
    o => o.status === "Entregado"
  ).length;

  const dispatches = validOrders.filter(
    o => ["Preparando envío", "Enviado"].includes(o.status)
  ).length;

  const customers = data.users.filter(
    u => u.role === "cliente"
  ).length;

  const inventoryValue = activeProducts.reduce(
    (sum, p) =>
      sum + Math.max(0, Number(p.stock)) * Number(p.price || 0),
    0
  );

  const weekly = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now.getTime() - (6 - i) * 86400000);
    const key = dayKey(date);

    return {
      label: new Intl.DateTimeFormat("es-PE", {
        weekday: "short",
        timeZone: timezone,
      }).format(date),
      value: confirmed
        .filter(o => dayKey(o.createdAt) === key)
        .reduce((sum, o) => sum + Number(o.total || 0), 0),
    };
  });

  const hourly = Array.from({ length: 6 }, (_, i) => {
    const start = i * 4;

    return {
      label: String(start).padStart(2, "0") + ":00",
      value: todayConfirmed.filter(o => {
        const hour = Number(
          new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            hourCycle: "h23",
            timeZone: timezone,
          }).format(new Date(o.createdAt))
        );
        return hour >= start && hour < start + 4;
      }).reduce((sum, o) => sum + Number(o.total || 0), 0),
    };
  });

  const recent = [...data.orders]
    .sort((a, b) =>
      new Date(b.createdAt).getTime() -
      new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  return {
    activeProducts,
    confirmedTotal,
    todayOrders,
    lowStock,
    pending,
    delivered,
    dispatches,
    customers,
    inventoryValue,
    weekly,
    hourly,
    recent,
  };
}