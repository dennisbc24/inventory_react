import "./menu.css";
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ContextUser } from "../context/userContext";

const ROLE_LABELS = {
  admin: "Admin",
  seller: "Vendedor",
  viewer: "Lector",
};

const MENU_BY_ROLE = {
  admin: [
    {
      title: "Consultas y reportes",
      items: [
        { name: "Ventas", link: "/searchSales" },
        { name: "Precios e inventario", link: "/inventory" },
        { name: "Stock bajo", link: "/stockLow" },
        { name: "Mejores productos", link: "/bestProducts" },
        { name: "Productos populares", link: "/lastBestProducts" },
        { name: "Movimientos / Traslados", link: "/lastTransactions" },
        { name: "Últimos ingresos", link: "/lastEntries" },
        { name: "Productos", link: "/products" },
        { name: "Buscar stock", link: "/inventorySearch" },
        { name: "Buscar gasto", link: "/searchSpends" },
        { name: "Suma mensual", link: "/sumSalesMonthly" },
        { name: "Resumen / Ganancia", link: "/summaries" },
        { name: "Caja", link: "/box" },
        { name: "Lista de compras", link: "/shoppingList" },
        { name: "Proyecciones", link: "/proyecciones" },
        { name: "Facturas", link: "/invoices" },
      ],
    },
    {
      title: "Registrar",
      items: [
        { name: "Venta", link: "/putSale" },
        { name: "Traslado", link: "/transactions" },
        { name: "Gasto", link: "/expense" },
        { name: "Ingreso", link: "/entries" },
        { name: "Producto", link: "/newProduct" },
      ],
    },
    {
      title: "Administración",
      items: [
        { name: "Editar stock", link: "/existenceCount" },
        { name: "Editar producto", link: "/updateProduct" },
        { name: "Eliminar venta", link: "/deleteSale" },
        { name: "Categorías", link: "/categories" },
        { name: "Proveedores", link: "/suppliers" },
      ],
    },
  ],
  seller: [
    {
      title: "Consultas",
      items: [
        { name: "Ventas", link: "/searchSales" },
        { name: "Precios e inventario", link: "/inventory" },
        { name: "Productos", link: "/products" },
        { name: "Stock bajo", link: "/stockLow" },
        { name: "Mejores productos", link: "/bestProducts" },
        { name: "Productos populares", link: "/lastBestProducts" },
        { name: "Movimientos / Traslados", link: "/lastTransactions" },
        { name: "Últimos ingresos", link: "/lastEntries" },
        { name: "Buscar gasto", link: "/searchSpends" },
        { name: "Lista de compras", link: "/shoppingList" },
        { name: "Proyecciones", link: "/proyecciones" },
      ],
    },
    {
      title: "Registrar",
      items: [{ name: "Venta", link: "/putSale" }],
    },
  ],
  viewer: [
    {
      title: "Solo consulta",
      items: [
        { name: "Ventas", link: "/searchSales" },
        { name: "Precios e inventario", link: "/inventory" },
        { name: "Productos", link: "/products" },
        { name: "Buscar stock", link: "/inventorySearch" },
        { name: "Suma mensual", link: "/sumSalesMonthly" },
        { name: "Stock bajo", link: "/stockLow" },
        { name: "Mejores productos", link: "/bestProducts" },
        { name: "Productos populares", link: "/lastBestProducts" },
        { name: "Movimientos / Traslados", link: "/lastTransactions" },
        { name: "Últimos ingresos", link: "/lastEntries" },
        { name: "Buscar gasto", link: "/searchSpends" },
        { name: "Lista de compras", link: "/shoppingList" },
        { name: "Proyecciones", link: "/proyecciones" },
      ],
    },
  ],
};

export function Pestana({ children, titulo }) {
  const [vista, setVista] = useState("close");
  const classDropDown = vista === "close" ? "dropDown dropDownClose" : "dropDown";

  const toggle = () => {
    setVista((prev) => (prev === "close" ? "abierto" : "close"));
  };

  return (
    <li className="pestaña" onClick={toggle}>
      {titulo}
      <ul className={classDropDown}>{children}</ul>
    </li>
  );
}

export function EnlaceLi({ name, link = "#", func }) {
  return (
    <li className="dropDown_li" onClick={func}>
      <Link className="dropDown_a" to={link}>
        {name}
      </Link>
    </li>
  );
}

export function Menu() {
  const { usuario } = useContext(ContextUser);
  const [open, setOpen] = useState(false);
  const role = usuario?.role || usuario?.user?.role || "viewer";
  const sections = MENU_BY_ROLE[role] || MENU_BY_ROLE.viewer;

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    const handleKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("open-app-menu", handleOpen);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("open-app-menu", handleOpen);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <>
      <header className="app_header">
        <Link to="/home" className="app_brand" onClick={closeMenu}>
          <span className="app_brand_mark">CM</span>
          <span className="app_brand_text">
            <strong>CocinaMejor</strong>
            <span>Panel de tienda</span>
          </span>
        </Link>

        <div className="app_header_actions">
          <span className="app_role_badge">{ROLE_LABELS[role] || role}</span>
          <button
            type="button"
            className="app_menu_btn"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
          >
            {open ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="6" y1="6" x2="18" y2="18" />
                <line x1="18" y1="6" x2="6" y2="18" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <line x1="4" y1="7" x2="20" y2="7" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="17" x2="20" y2="17" />
              </svg>
            )}
          </button>
        </div>
      </header>

      <div
        className={open ? "app_drawer_backdrop open" : "app_drawer_backdrop"}
        onClick={closeMenu}
      />

      <aside
        className={open ? "app_drawer open" : "app_drawer"}
        aria-hidden={!open}
      >
        <div className="app_drawer_head">
          <h3>Menú</h3>
          <button
            type="button"
            className="app_menu_btn"
            onClick={closeMenu}
            aria-label="Cerrar menú"
          >
            ✕
          </button>
        </div>

        <nav className="app_drawer_body">
          <Link to="/home" className="app_drawer_link home" onClick={closeMenu}>
            Inicio
          </Link>

          {sections.map((section) => (
            <div className="app_drawer_group" key={section.title}>
              <h4>{section.title}</h4>
              {section.items.map((item) => (
                <Link
                  key={item.link}
                  to={item.link}
                  className="app_drawer_link"
                  onClick={closeMenu}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}
