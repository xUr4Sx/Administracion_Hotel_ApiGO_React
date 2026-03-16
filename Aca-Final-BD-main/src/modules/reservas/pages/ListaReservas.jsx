import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { listarReservas, completarReserva } from "../services/reservasService";
import { actualizarHabitacion } from "../../habitaciones/services/habitacionesService";
import toast from "react-hot-toast";
import { formatCOP } from "../../../utils/formatters.js";

// Helper components
import { Card } from "../../../components/ui/Card.jsx";
import { Button } from "../../../components/ui/Button.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";

export function ListaReservas() {
  const [reservas, setReservas] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReservas = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await listarReservas();
      // data.value is the array based on my backend implementation
      setReservas(data.value || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservas();
  }, []);

  const handleCheckIn = (res) => {
    toast((t) => (
      <div className="flex flex-col gap-2">
        <p className="text-sm">¿Confirmar <b>Check-In</b> para la reserva #{res.id}?</p>
        <div className="flex gap-2">
          <Button
            size="sm"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                setLoading(true);
                await actualizarHabitacion(res.id_habitacion, { estado: "ocupada" });
                await fetchReservas();
                toast.success("Check-In completado");
              } catch (err) {
                toast.error(err.message);
                setLoading(false);
              }
            }}
          >
            Confirmar
          </Button>
          <Button size="sm" variant="ghost" onClick={() => toast.dismiss(t.id)}>
            Cancelar
          </Button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const handleCheckOut = (res) => {
    toast((t) => (
      <div className="flex flex-col gap-2">
        <p className="text-sm">¿Confirmar <b>Check-Out</b> para la reserva #{res.id}?</p>
        <div className="flex gap-2">
          <Button
            size="sm"
            className="bg-red-500 hover:bg-red-600 text-white"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                setLoading(true);
                await completarReserva(res.id, res.version);
                await actualizarHabitacion(res.id_habitacion, { estado: "mantenimiento" });
                await fetchReservas();
                toast.success("Check-Out completado.");
              } catch (err) {
                toast.error(err.message);
                setLoading(false);
              }
            }}
          >
            Confirmar
          </Button>
          <Button size="sm" variant="ghost" onClick={() => toast.dismiss(t.id)}>
            Cancelar
          </Button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  const getEstadoBadge = (estado) => {
    const clases = {
      confirmada: "bg-blue-100 text-blue-800",
      pendiente_pago: "bg-yellow-100 text-yellow-800",
      completada: "bg-green-100 text-green-800",
      cancelada: "bg-red-100 text-red-800",
    };
    return `px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
      clases[estado] || "bg-gray-100 text-gray-800"
    }`;
  };

  if (loading) return <Loader fullScreen text="Cargando reservas..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Historial de Reservas
        </h1>
        <Link to="/reservas/nueva">
          <Button>Nueva Reserva</Button>
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-md text-sm mb-4">
          {error}
        </div>
      )}

      <div className="flex items-center space-x-4 mb-4">
        <div className="w-full max-w-sm">
          <input
            type="text"
            placeholder="Buscar por ID Reserva o ID Cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID Cliente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID Habitación
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fechas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reservas.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                    No se encontraron reservas.
                  </td>
                </tr>
              ) : (
                reservas
                  .filter((r) => 
                    r.id.toString().includes(search) || 
                    r.id_cliente.toString().includes(search)
                  )
                  .map((r) => (
                  <tr key={r.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      #{r.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {r.id_cliente}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {r.id_habitacion}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {r.fecha_inicio} a {r.fecha_fin}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {formatCOP(r.total)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className={getEstadoBadge(r.estado)}>
                        {r.estado.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 space-x-2">
                      {r.estado === "confirmada" && (
                        <button
                          onClick={() => handleCheckIn(r)}
                          className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-md mb-2 md:mb-0"
                        >
                          Check-In
                        </button>
                      )}
                      
                      {r.estado === "confirmada" && (
                        <button
                          onClick={() => handleCheckOut(r)}
                          className="text-white bg-red-500 hover:bg-red-600 px-3 py-1 rounded-md"
                        >
                          Check-Out
                        </button>
                      )}

                      <Link
                        to={`/reservas/${r.id}`}
                        className="text-primary hover:text-primary/80 font-medium ml-2"
                      >
                        Detalle
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
