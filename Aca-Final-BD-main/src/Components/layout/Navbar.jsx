import { useAuth } from "../../app/context/AuthContext.jsx";

export function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white/80 backdrop-blur px-6 py-3">
      <div className="font-semibold text-slate-800">Hotel Reservas · Dashboard</div>
      <div className="flex items-center gap-3 text-sm">
        {user && (
          <>
            <span className="text-slate-500">{user.sub}</span>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium uppercase tracking-wide text-slate-700">
              {user.role}
            </span>
          </>
        )}
        <button
          type="button"
          onClick={logout}
          className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Cerrar sesión
        </button>
      </div>
    </header>
  );
}

