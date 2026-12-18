import "./css/main.css";
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ContextGlobal } from "../context/globalContext.jsx";
import { ContextUser } from "../context/userContext.jsx";
import { SalesService } from "../services/sales.js";
import shoppingService from "../services/shoppingList.js";
import { SalesChart } from "./graph/graph.jsx";
import { todayPeru } from "../utils/date.js";
import noImagen from "./img/no_imagen.png";

const salesService = new SalesService();

const formatMoney = (value) => {
  const n = Number(value || 0);
  return `S/. ${n.toLocaleString("es-PE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const formatTodayLabel = () => {
  const [y, m, d] = todayPeru().split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString("es-PE", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const SaleIcon = () => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
);

const TransferIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 2l4 4-4 4" />
    <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
    <path d="M7 22l-4-4 4-4" />
    <path d="M21 13v1a4 4 0 0 1-4 4H3" />
  </svg>
);

const ExpenseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2" />
    <line x1="2" y1="10" x2="22" y2="10" />
  </svg>
);

const ShoppingIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
);

const HomeIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
);

const SalesListIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" />
    <line x1="8" y1="17" x2="14" y2="17" />
  </svg>
);

const PlusIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const MenuIcon = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="12" x2="20" y2="12" />
    <line x1="4" y1="17" x2="20" y2="17" />
  </svg>
);

const CashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);

const ROLE_TITLES = {
  admin: "Panel principal",
  seller: "Panel de vendedor",
  viewer: "Vista de consulta",
};

export const Landing = ({ onLogout }) => {
  const { urlGlobal } = useContext(ContextGlobal);
  const { usuario } = useContext(ContextUser);
  const role = usuario?.role || usuario?.user?.role || "viewer";
  const userName = usuario?.name || usuario?.user?.name || "";

  const [saleOfTheDay, setSaleOfTheDay] = useState(0);
  const [shoppingItems, setShoppingItems] = useState([]);
  const [shopIdx, setShopIdx] = useState(0);

  useEffect(() => {
    const fetchShoppingList = async () => {
      try {
        const data = await shoppingService.getList(urlGlobal);
        setShoppingItems(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
      }
    };
    fetchShoppingList();
  }, [urlGlobal]);

  useEffect(() => {
    if (shoppingItems.length <= 1) return;
    const t = setInterval(() => setShopIdx((i) => (i + 1) % shoppingItems.length), 5000);
    return () => clearInterval(t);
  }, [shoppingItems]);

  useEffect(() => {
    const fetchSalesOfTheDay = async () => {
      const totalSales = await salesService.getSalesOfTheDay(urlGlobal);
      setSaleOfTheDay(totalSales ?? 0);
    };
    fetchSalesOfTheDay();
  }, [urlGlobal]);

  const currentItem = shoppingItems[shopIdx];
  const canSell = role === "admin" || role === "seller";
  const isAdmin = role === "admin";
  const maxDots = Math.min(shoppingItems.length, 6);

  const openMenu = () => {
    window.dispatchEvent(new Event("open-app-menu"));
  };

  const prevShop = () => {
    if (!shoppingItems.length) return;
    setShopIdx((i) => (i - 1 + shoppingItems.length) % shoppingItems.length);
  };

  const nextShop = () => {
    if (!shoppingItems.length) return;
    setShopIdx((i) => (i + 1) % shoppingItems.length);
  };

  return (
    <>
      <main className="landing_main">
        <div className="landing_greeting">
          <div>
            <h1>{userName ? `Hola, ${userName}` : ROLE_TITLES[role]}</h1>
            <span className="landing_date">{formatTodayLabel()}</span>
          </div>
          {onLogout ? (
            <button type="button" className="landing_logout_btn" onClick={onLogout}>
              Cerrar sesión
            </button>
          ) : null}
        </div>

        <div className="landing_grid">
          <div className="landing_col">
            <Link className="hero_sales_card" to="/searchSales">
              <div>
                <div className="hero_sales_label">
                  <CashIcon />
                  <span>Ventas hoy</span>
                </div>
                <div className="hero_sales_amount">{formatMoney(saleOfTheDay)}</div>
                <div className="hero_sales_sub">Toca para ver el detalle del día</div>
              </div>
              <span className="hero_sales_cta">Ver →</span>
            </Link>

            <div className="landing_section_label">
              {isAdmin ? "Acciones rápidas" : canSell ? "Acciones de vendedor" : "Accesos de consulta"}
            </div>

            {isAdmin ? (
              <div className="landing_actions">
                <Link className="landing_action_primary" to="/putSale">
                  <span className="landing_action_left">
                    <span className="landing_action_icon primary">
                      <SaleIcon />
                    </span>
                    <span>
                      <strong className="landing_action_title">Registrar venta</strong>
                      <span className="landing_action_desc">Cobro rápido y descuento de stock</span>
                    </span>
                  </span>
                  <span className="landing_action_arrow">→</span>
                </Link>

                <div className="landing_actions_row">
                  <Link className="landing_action_tile transfer" to="/transactions">
                    <span className="landing_action_icon transfer">
                      <TransferIcon />
                    </span>
                    <span>
                      <strong className="landing_action_title">Realizar traslado</strong>
                      <span className="landing_action_desc">Mover entre sucursales</span>
                    </span>
                  </Link>

                  <Link className="landing_action_tile expense" to="/expense">
                    <span className="landing_action_icon expense">
                      <ExpenseIcon />
                    </span>
                    <span>
                      <strong className="landing_action_title">Registrar gasto</strong>
                      <span className="landing_action_desc">Salidas de caja</span>
                    </span>
                  </Link>
                </div>
              </div>
            ) : canSell ? (
              <div className="landing_actions">
                <Link className="landing_action_primary" to="/putSale">
                  <span className="landing_action_left">
                    <span className="landing_action_icon primary">
                      <SaleIcon />
                    </span>
                    <span>
                      <strong className="landing_action_title">Registrar venta</strong>
                      <span className="landing_action_desc">Cobro rápido y descuento de stock</span>
                    </span>
                  </span>
                  <span className="landing_action_arrow">→</span>
                </Link>
              </div>
            ) : (
              <div className="landing_actions_row">
                <Link className="landing_action_tile transfer" to="/searchSales">
                  <span className="landing_action_icon transfer">
                    <SalesListIcon />
                  </span>
                  <span>
                    <strong className="landing_action_title">Ver ventas</strong>
                    <span className="landing_action_desc">Historial por fecha</span>
                  </span>
                </Link>

                <Link className="landing_action_tile shopping" to="/shoppingList">
                  <span className="landing_action_icon shopping">
                    <ShoppingIcon />
                  </span>
                  <span>
                    <strong className="landing_action_title">Lista compras</strong>
                    <span className="landing_action_desc">Productos por pedir</span>
                  </span>
                </Link>
              </div>
            )}

            <section className="shopping_summary_card">
              <div className="shopping_summary_head">
                <div className="shopping_summary_title">
                  <span>Lista de compras</span>
                  <span className="shopping_count_pill">
                    {shoppingItems.length} {shoppingItems.length === 1 ? "pendiente" : "pendientes"}
                  </span>
                </div>
                <Link className="shopping_view_all" to="/shoppingList">
                  Ver todo →
                </Link>
              </div>

              {currentItem ? (
                <>
                  <div className="shopping_item_row">
                    <Link to="/shoppingList" className="shopping_item_link">
                      <img
                        src={currentItem.url_image || noImagen}
                        alt={currentItem.product_name || "Producto"}
                        className="shopping_item_thumb"
                      />
                      <div className="shopping_item_info">
                        <strong>{currentItem.product_name || "Producto"}</strong>
                        <span>Stock actual: {currentItem.total_stock ?? 0}</span>
                      </div>
                    </Link>
                    {shoppingItems.length > 1 ? (
                      <div className="shopping_carousel_btns">
                        <button type="button" onClick={prevShop} aria-label="Anterior producto">
                          ‹
                        </button>
                        <button type="button" onClick={nextShop} aria-label="Siguiente producto">
                          ›
                        </button>
                      </div>
                    ) : null}
                  </div>
                  {maxDots > 1 ? (
                    <div className="shopping_dots">
                      {Array.from({ length: maxDots }, (_, idx) => (
                        <span
                          key={idx}
                          className={idx === shopIdx % maxDots ? "dot active" : "dot"}
                        />
                      ))}
                    </div>
                  ) : null}
                </>
              ) : (
                <div className="shopping_empty">Sin productos en la lista de compras</div>
              )}
            </section>
          </div>

          <div className="landing_col">
            <section className="landing_graph_wrap">
              <SalesChart urlBase={urlGlobal} />
            </section>
          </div>
        </div>
      </main>

      <nav className="landing_bottom_nav" aria-label="Navegación inferior">
        <Link className="bottom_nav_item active" to="/home">
          <HomeIcon />
          <span>Inicio</span>
        </Link>
        <Link className="bottom_nav_item" to="/searchSales">
          <SalesListIcon />
          <span>Ventas</span>
        </Link>
        {canSell ? (
          <Link className="bottom_nav_item" to="/putSale">
            <span className="bottom_nav_fab">
              <PlusIcon />
            </span>
            <span>Vender</span>
          </Link>
        ) : null}
        <Link className="bottom_nav_item" to="/shoppingList">
          <ShoppingIcon />
          <span>Compras</span>
        </Link>
        <button type="button" className="bottom_nav_item" onClick={openMenu}>
          <MenuIcon />
          <span>Menú</span>
        </button>
      </nav>
    </>
  );
};
