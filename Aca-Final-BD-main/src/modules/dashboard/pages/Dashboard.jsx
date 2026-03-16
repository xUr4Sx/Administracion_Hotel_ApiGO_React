import { useEffect, useState } from "react";
import { useAuth } from "../../../app/context/AuthContext.jsx";
import { Card } from "../../../components/ui/Card.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import { listarReservas } from "../../reservas/services/reservasService.js";
import { listarPagos } from "../../pagos/services/pagosService.js";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCOP } from "../../../utils/formatters.js";

export function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Data state
  const [reservas, setReservas] = useState([]);
  const [pagos, setPagos] = useState([]);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      try {
        setLoading(true);
        setError("");
        
        // Fetch reservas (both roles need this for different reasons)
        const resData = await listarReservas();
        if (!cancelled) setReservas(resData.value || []);

        // Admin needs pagos
        if (user?.role === "admin") {
          const pagData = await listarPagos();
          if (!cancelled) setPagos(pagData.value || []);
        }
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadData();
    return () => { cancelled = true; };
  }, [user]);

  if (loading) return <Loader fullScreen text="Cargando dashboard..." />;
  if (error) return <div className="p-4 text-red-600 bg-red-50 rounded-md">Error: {error}</div>;

  const todayStr = new Date().toISOString().split('T')[0];

  // ================= ADMIN DASHBOARD =================
  if (user?.role === "admin") {
    const totalIngresos = pagos
      .filter((p) => p.estado_pago === "aprobado")
      .reduce((sum, p) => sum + p.monto, 0);

    const totalReservas = reservas.length;
    const reservasActivas = reservas.filter(r => r.estado === "confirmada" || r.estado === "pendiente_pago").length;

    // Aggregate Data for Chart (Reservations Count by Status)
    const statsData = [
      { name: 'Pendientes', count: reservas.filter(r => r.estado === 'pendiente_pago').length, fill: '#eab308' },
      { name: 'Confirmadas', count: reservas.filter(r => r.estado === 'confirmada').length, fill: '#0284c7' },
      { name: 'Completadas', count: reservas.filter(r => r.estado === 'completada').length, fill: '#10b981' },
      { name: 'Canceladas', count: reservas.filter(r => r.estado === 'cancelada').length, fill: '#ef4444' }
    ];

    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">Dashboard Administrativo</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="p-6 bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-none shadow-md">
            <h3 className="text-sm font-medium opacity-90">Ingresos Totales (Caja)</h3>
            <p className="mt-2 text-4xl font-bold">{formatCOP(totalIngresos)}</p>
          </Card>
          <Card className="p-6 bg-white border border-slate-200 shadow-sm flex flex-col justify-center align-middle">
            <h3 className="text-sm font-medium text-slate-500">Últimos Pagos Aprobados</h3>
            <p className="mt-2 text-3xl font-bold text-slate-800">{pagos.filter(p => p.estado_pago === 'aprobado').length}</p>
          </Card>
          <Card className="p-6 bg-white border border-slate-200 shadow-sm flex flex-col justify-center align-middle">
            <h3 className="text-sm font-medium text-slate-500">Huéspedes de Hoy (Activas)</h3>
            <p className="mt-2 text-3xl font-bold text-sky-600">{reservasActivas}</p>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 mt-6">
          <Card className="p-6 bg-white border border-slate-200 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-800 mb-6">Estado Histórico de Reservas</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData} margin={{ top: 5, right: 30, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} allowDecimals={false} />
                  <Tooltip 
                    cursor={{fill: '#F1F5F9'}} 
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // ================= RECEPTION DASHBOARD =================
  const llegadasHoy = reservas.filter((r) => r.fecha_inicio === todayStr && r.estado === "confirmada");
  const salidasHoy = reservas.filter((r) => r.fecha_fin === todayStr && r.estado === "confirmada");

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold tracking-tight text-gray-900">Panel de Recepción</h2>
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="p-0 overflow-hidden shadow-sm border border-slate-200">
          <div className="bg-sky-50 px-4 py-3 border-b border-sky-100">
            <h3 className="text-sm font-bold text-sky-800 flex items-center gap-2">
              Llegadas de Hoy (Check-Ins Pendientes)
              <span className="bg-sky-200 text-sky-800 py-0.5 px-2 rounded-full text-xs">{llegadasHoy.length}</span>
            </h3>
          </div>
          <ul className="divide-y divide-slate-100">
            {llegadasHoy.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-slate-500">No hay llegadas programadas para hoy.</li>
            ) : (
              llegadasHoy.map(r => (
                <li key={r.id} className="px-4 py-3 text-sm">
                  <div className="font-medium text-slate-800">Reserva #{r.id} - Habitación {r.id_habitacion}</div>
                  <div className="text-xs text-slate-500 mt-1">Cliente ID: {r.id_cliente}</div>
                </li>
              ))
            )}
          </ul>
        </Card>

        <Card className="p-0 overflow-hidden shadow-sm border border-slate-200">
          <div className="bg-amber-50 px-4 py-3 border-b border-amber-100">
            <h3 className="text-sm font-bold text-amber-800 flex items-center gap-2">
              Salidas de Hoy (Check-Outs Pendientes)
              <span className="bg-amber-200 text-amber-800 py-0.5 px-2 rounded-full text-xs">{salidasHoy.length}</span>
            </h3>
          </div>
          <ul className="divide-y divide-slate-100">
            {salidasHoy.length === 0 ? (
              <li className="px-4 py-6 text-center text-sm text-slate-500">No hay salidas programadas para hoy.</li>
            ) : (
              salidasHoy.map(r => (
                <li key={r.id} className="px-4 py-3 text-sm">
                  <div className="font-medium text-slate-800">Reserva #{r.id} - Habitación {r.id_habitacion}</div>
                  <div className="text-xs text-slate-500 mt-1">Saldrá hoy</div>
                </li>
              ))
            )}
          </ul>
        </Card>
      </div>
    </div>
  );
}
