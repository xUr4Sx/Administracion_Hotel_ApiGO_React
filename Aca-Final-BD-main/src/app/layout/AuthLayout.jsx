import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 bg-[radial-gradient(circle_at_top,_#1e293b,_#020617)]">
      <div className="w-full max-w-md rounded-2xl bg-slate-900/80 border border-slate-700 shadow-xl p-8">
        <h1 className="text-xl font-semibold text-slate-50 mb-6 text-center">
          Sistema de Reservas Hoteleras
        </h1>
        <Outlet />
      </div>
    </div>
  );
}

