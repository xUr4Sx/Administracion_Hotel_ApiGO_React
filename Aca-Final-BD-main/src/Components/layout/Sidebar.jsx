import { NavLink } from "react-router-dom";

const linkBase =
  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium";

export function Sidebar() {
  return (
    <aside className="hidden md:flex md:w-60 flex-col border-r border-slate-200 bg-slate-950 text-slate-100">
      <div className="px-4 py-4 text-sm font-semibold tracking-wide uppercase text-slate-400">
        Navegación
      </div>
      <nav className="flex-1 px-2 space-y-1">
        <SidebarLink to="/" label="Dashboard" />
        <SidebarLink to="/clientes" label="Clientes" />
        <SidebarLink to="/habitaciones" label="Habitaciones" />
        <SidebarLink to="/reservas" label="Historial Reservas" />
        <SidebarLink to="/reservas/nueva" label="Crear reserva" />
        <SidebarLink to="/pagos/nuevo" label="Registrar pago" />
      </nav>
    </aside>
  );
}

function SidebarLink({ to, label }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `${linkBase} ${
          isActive
            ? "bg-slate-800 text-white"
            : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
        }`
      }
    >
      <span>{label}</span>
    </NavLink>
  );
}

