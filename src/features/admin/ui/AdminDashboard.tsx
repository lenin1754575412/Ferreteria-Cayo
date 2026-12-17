"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
  LayoutDashboard, Package, ShoppingBag, Users,
  Tags, Truck, ChartNoAxesCombined, AlertTriangle,
  Barcode, Search, RefreshCw, ArrowRight, Download,
  House, Boxes, CheckCircle, Store, Settings,
  Wallet, Menu, X, Clock
} from "lucide-react";

import ThemeToggle from "@/features/account/ui/ThemeToggle";
import { ProductManager } from "./ProductManager";
import { UserManager } from "./UserManager";
import { CategoryManager } from "./CategoryManager";
import { OrderHistory } from "@/features/orders/ui/OrderHistory";
import { DiscountManager } from "@/features/account/ui/DiscountManager";

import {
  calculateMetrics,
  money,
  type DashboardData,
  type Product
} from "./dashboardMetrics";

import styles from "./AdminDashboard.module.css";

type Tab =
  | "inicio"
  | "pedidos"
  | "productos"
  | "usuarios"
  | "descuentos"
  | "categorias"
  | "reportes"
  | "despachos";

const modules = [
  { id: "inicio", label: "Resumen", icon: LayoutDashboard },
  { id: "pedidos", label: "Pedidos", icon: ShoppingBag },
  { id: "productos", label: "Productos", icon: Package },
  { id: "usuarios", label: "Clientes y usuarios", icon: Users },
  { id: "descuentos", label: "Ofertas y cupones", icon: Tags },
  { id: "categorias", label: "Categorías", icon: Boxes },
  { id: "despachos", label: "Despachos", icon: Truck },
  { id: "reportes", label: "Reportes", icon: ChartNoAxesCombined },
] as const;

const quickModules = [
  {
    id: "productos", title: "Productos e inventario",
    description: "Precios, existencias y catálogo",
    icon: Package, color: "yellow"
  },
  {
    id: "descuentos", title: "Ofertas y cupones",
    description: "Promociones y descuentos",
    icon: Tags, color: "blue"
  },
  {
    id: "despachos", title: "Despachos y entregas",
    description: "Gestionar el envío de pedidos",
    icon: Truck, color: "green"
  },
  {
    id: "reportes", title: "Reportes y estadísticas",
    description: "Indicadores comerciales",
    icon: ChartNoAxesCombined, color: "purple"
  },
  {
    id: "usuarios", title: "Clientes y usuarios",
    description: "Administración de cuentas",
    icon: Users, color: "blue"
  },
  {
    id: "categorias", title: "Categorías",
    description: "Organización del catálogo",
    icon: Boxes, color: "yellow"
  },
] as const;

async function readCollection(url: string, key: string) {
  const response = await fetch(url, {
    cache: "no-store",
    credentials: "same-origin",
  });

  if (!response.ok) {
    throw new Error(
      "No se pudo consultar " + key + " (" + response.status + ")."
    );
  }

  const data = await response.json();

  if (!Array.isArray(data[key])) {
    throw new Error("Respuesta inválida de " + key);
  }

  return data[key];
}

function Bars({
  rows
}: {
  rows: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...rows.map(r => r.value));

  return (
    <div className={styles.chart}>
      {rows.map((row, i) => (
        <div className={styles.barColumn} key={i}>
          <small>{money(row.value)}</small>
          <div className={styles.barTrack}>
            <div
              className={styles.barFill}
              style={{ height: `${row.value / max * 100}%` }}
              title={money(row.value)}
            />
          </div>
          <span>{row.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function AdminDashboard() {
  const [tab, setTab] = useState<Tab>("inicio");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<Product[]>([]);
  const [searched, setSearched] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [orders, products, users] = await Promise.all([
        readCollection("/api/orders", "orders"),
        readCollection("/api/admin/products", "products"),
        readCollection("/api/users", "users"),
      ]);

      setData({ orders, products, users });
    } catch (e) {
      setData(null);
      setError(e instanceof Error ? e.message : "Error de conexión.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "inicio" || tab === "reportes") {
      void load();
    }
  }, [tab, load]);

  const metrics = data ? calculateMetrics(data) : null;

  function navigate(next: Tab) {
    setTab(next);
    setMenuOpen(false);
  }

  function searchSku(value: string) {
    if (!data || !value.trim()) return;

    const q = value.toLowerCase().trim();

    setFound(data.products.filter(
      p => [p.name, p.sku, p.brand]
        .join(" ").toLowerCase().includes(q)
    ).slice(0, 10));

    setSearched(true);
  }

  function exportReport() {
    if (!metrics) return;

    const csv = [
      "Indicador;Valor",
      "Pedidos de hoy;" + metrics.todayOrders.length,
      "Pedidos confirmados creados hoy;" + metrics.confirmedTotal.toFixed(2),
      "Productos activos;" + metrics.activeProducts.length,
      "Clientes;" + metrics.customers,
      "Stock critico;" + metrics.lowStock.length,
      "Pedidos pendientes de pago;" + metrics.pending,
      "Pedidos entregados;" + metrics.delivered,
      "Valor teorico inventario;" + metrics.inventoryValue.toFixed(2),
    ].join("\r\n");

    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], {
        type: "text/csv;charset=utf-8;"
      })
    );

    const a = document.createElement("a");
    a.href = url;
    a.download = "Cayo-reporte-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const currentModule = modules.find(m => m.id === tab);

  return (
    <div className={styles.dashboard}>
      <header className={styles.topbar}>
        <button
          type="button"
          className={styles.menuButton}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menú de administración"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className={styles.brand}>
          <div className={styles.logo}><House size={25} /></div>
          <div>
            <strong>CAYO</strong>
            <small>ADMINISTRACIÓN</small>
          </div>
        </div>

        <div className={styles.topActions}>
          <ThemeToggle />
          <Link href="/" className={styles.storeLink}>
            <Store size={17} /> <span>Ver tienda</span>
          </Link>
          <Link href="/cuenta" className={styles.avatar} title="Ajustes de cuenta" aria-label="Ajustes de cuenta"><Settings size={20} /></Link>
        </div>
      </header>

      <div className={styles.layout}>
        <aside className={
          styles.sidebar + (menuOpen ? " " + styles.open : "")
        }>
          <div className={styles.sidebarTitle}>ESPACIO DE TRABAJO</div>

          {modules.map(module => (
            <button
              key={module.id}
              type="button"
              className={
                styles.navButton +
                (tab === module.id ? " " + styles.selected : "")
              }
              aria-pressed={tab === module.id}
              onClick={() => navigate(module.id)}
            >
              <module.icon size={19} />
              {module.label}
            </button>
          ))}

          <div className={styles.sideNote}>
            <CheckCircle size={18} />
            Acceso de administrador
          </div>

          <Link href="/cuenta" className={styles.profileLink}>
            <Users size={18} /> Mi cuenta
          </Link>
        </aside>

        <div className={styles.content}>
          <div className={styles.heading}>
            <div>
              <span className={styles.eyebrow}>PANEL ADMINISTRATIVO</span>
              <h1>{tab === "inicio" ? "Hola, Administrador" : currentModule?.label}</h1>
              <p>Gestiona las operaciones de Ferretería Cayo.</p>
            </div>

            <button
              className={styles.secondary}
              type="button"
              disabled={loading}
              onClick={load}
            >
              <RefreshCw size={17} />
              Actualizar
            </button>
          </div>

          {(tab === "inicio" || tab === "reportes") && (
            <>
              {loading && <div role="status" className={styles.panel}>Cargando información...</div>}

              {error && (
                <div role="alert" className={styles.alert}>
                  <AlertTriangle size={20} />
                  {error}
                  <button type="button" onClick={load}>Reintentar</button>
                </div>
              )}

              {!loading && metrics && (
                <>
                  <div className={styles.kpiGrid}>
                    <div className={styles.sales}>
                      <Wallet size={23} />
                      <span>Pedidos confirmados creados hoy</span>
                      <strong>{money(metrics.confirmedTotal)}</strong>
                      <small>Importe de pedidos, no saldo de caja</small>
                    </div>
                    <div className={styles.kpi}>
                      <ShoppingBag size={24} />
                      <span>Pedidos de hoy</span>
                      <strong>{metrics.todayOrders.length}</strong>
                      <small>{metrics.pending} pendientes de pago en total</small>
                    </div>
                    <div className={styles.kpi}>
                      <Package size={24} />
                      <span>Productos activos</span>
                      <strong>{metrics.activeProducts.length}</strong>
                      <small>Inventario actual</small>
                    </div>
                    <div className={styles.kpi}>
                      <Users size={24} />
                      <span>Clientes registrados</span>
                      <strong>{metrics.customers}</strong>
                      <small>{metrics.delivered} pedidos entregados</small>
                    </div>
                  </div>

                  {tab === "inicio" && (
                    <section className={styles.stockPanel}>
                      <div className={styles.sectionHeading}>
                        <h2><AlertTriangle size={21} /> Stock crítico</h2>
                        <span>{metrics.lowStock.length} alertas</span>
                      </div>

                      {metrics.lowStock.length === 0 && (
                        <p>No hay productos con stock crítico.</p>
                      )}

                      {metrics.lowStock.slice(0, 5).map(p => (
                        <div className={styles.stockRow} key={p.id}>
                          <Package size={21} />
                          <div>
                            <strong>{p.name}</strong>
                            <small>{p.sku}</small>
                          </div>
                          <b>{p.stock === 0 ? "Agotado" : p.stock + " unid."}</b>
                        </div>
                      ))}

                      <button type="button" className={styles.secondary}
                        onClick={() => navigate("productos")}>
                        Administrar inventario <ArrowRight size={17} />
                      </button>
                    </section>
                  )}

                  {tab === "inicio" && (
                    <section>
                      <div className={styles.sectionHeading}>
                        <h2>Módulos de gestión rápida</h2>
                      </div>
                      <div className={styles.quickGrid}>
                        {quickModules.map(m => (
                          <button
                            type="button"
                            key={m.id}
                            className={styles.quickCard}
                            onClick={() => navigate(m.id)}
                          >
                            <div className={styles[m.color]}>
                              <m.icon size={24} />
                            </div>
                            <strong>{m.title}</strong>
                            <small>{m.description}</small>
                            <ArrowRight size={17} />
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  <div className={styles.chartGrid}>
                    <section className={styles.panel}>
                      <h2>Actividad de los últimos 7 días</h2>
                      <p>Importes confirmados por fecha del pedido.</p>
                      <Bars rows={metrics.weekly} />
                    </section>
                    <section className={styles.panel}>
                      <h2>Actividad por hora de hoy</h2>
                      <p>Pedidos confirmados en intervalos de 4 horas.</p>
                      <Bars rows={metrics.hourly} />
                    </section>
                  </div>

                  <section className={styles.panel}>
                    <div className={styles.sectionHeading}>
                      <h2>Últimos pedidos recibidos</h2>
                      <button className={styles.secondary} type="button"
                        onClick={() => navigate("pedidos")}>
                        Ver todos <ArrowRight size={16} />
                      </button>
                    </div>

                    {!metrics.recent.length && (
                      <p>Todavía no hay pedidos registrados.</p>
                    )}

                    {metrics.recent.map(o => (
                      <div className={styles.orderRow} key={o.id}>
                        <ShoppingBag size={22} />
                        <div>
                          <strong>#{o.id}</strong>
                          <small>
                            {new Date(o.createdAt).toLocaleString("es-PE", {
                              timeZone: "America/Lima"
                            })}
                          </small>
                        </div>
                        <div className={styles.orderTotal}>
                          <strong>{money(o.total)}</strong>
                          <small>{o.paymentStatus}</small>
                          <small>{o.status}</small>
                        </div>
                      </div>
                    ))}
                  </section>

                  <section className={styles.panel}>
                    <h2>Resumen de inventario</h2>
                    <p>Valor teórico a precio de venta</p>
                    <strong className={styles.bigNumber}>
                      {money(metrics.inventoryValue)}
                    </strong>
                    <p>Despachos en preparación o enviados: {metrics.dispatches}</p>
                    <button className={styles.primary} type="button" onClick={exportReport}>
                      <Download size={18} /> Exportar reporte CSV
                    </button>
                  </section>

                  {tab === "inicio" && (
                    <section className={styles.scanner}>
                      <Barcode size={39} />
                      <div>
                        <h2>Consulta rápida de productos</h2>
                        <p>Ingresa el SKU, nombre o utiliza un lector USB.</p>
                        <form onSubmit={e => {
                          e.preventDefault();
                          searchSku(query);
                        }}>
                          <input value={query} onChange={e => setQuery(e.target.value)}
                            placeholder="Código SKU o nombre" aria-label="Código SKU o nombre" />
                          <button className={styles.primary} type="submit">
                            <Search size={18} /> Buscar
                          </button>
                        </form>
                        {searched && !found.length && <p>No encontramos coincidencias.</p>}
                        {found.map(p => (
                          <div key={p.id} className={styles.searchResult}>
                            <strong>{p.name}</strong>
                            <span>{p.sku} · Stock: {p.stock} · {money(p.price)}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}
            </>
          )}

          {tab === "pedidos" && <OrderHistory manage />}
          {tab === "despachos" && <OrderHistory manage />}
          {tab === "productos" && <ProductManager />}
          {tab === "usuarios" && <UserManager role="admin" />}
          {tab === "descuentos" && <DiscountManager admin />}
          {tab === "categorias" && <CategoryManager />}

          <footer className={styles.footer}>
            FERRETERÍA CAYO · Sistema de gestión
          </footer>
        </div>
      </div>
    </div>
  );
}