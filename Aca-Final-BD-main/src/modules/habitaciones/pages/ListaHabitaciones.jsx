import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../../../components/ui/Card.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import { listarHabitaciones, actualizarHabitacion } from "../services/habitacionesService.js";
import toast from "react-hot-toast";

export function ListaHabitaciones() {
  const [habitaciones, setHabitaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError("");
        const data = await listarHabitaciones();
        if (!cancelled) setHabitaciones(data);
      } catch (e) {
        if (!cancelled) setError(e.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCleanRoom = (id) => {
    toast((t) => (
      <div className="flex flex-col gap-2">
        <p className="text-sm">¿Confirmar que la habitación <b>#{id}</b> está limpia y disponible?</p>
        <div className="flex gap-2">
          <button
            className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-md font-medium"
            onClick={async () => {
              toast.dismiss(t.id);
              try {
                setLoading(true);
                await actualizarHabitacion(id, { estado: "disponible" });
                const data = await listarHabitaciones();
                setHabitaciones(data);
                toast.success("Habitación marcada como disponible.");
              } catch (e) {
                toast.error(e.message);
                setError(e.message);
              } finally {
                setLoading(false);
              }
            }}
          >
            Confirmar
          </button>
          <button 
            className="text-xs text-slate-600 hover:bg-slate-100 px-3 py-1.5 rounded-md font-medium"
            onClick={() => toast.dismiss(t.id)}
          >
            Cancelar
          </button>
        </div>
      </div>
    ), { duration: Infinity });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Habitaciones</h2>

      {loading && <Loader />}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <Card className="overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
            <tr>
              <th className="px-4 py-2">ID</th>
              <th className="px-4 py-2">Número</th>
              <th className="px-4 py-2">Tipo</th>
              <th className="px-4 py-2">Estado</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {habitaciones.map((h) => (
              <tr key={h.id} className="border-t border-slate-100">
                <td className="px-4 py-2 text-xs text-slate-600">{h.id}</td>
                <td className="px-4 py-2 text-xs">{h.numero}</td>
                <td className="px-4 py-2 text-xs">{h.id_tipo_habitacion}</td>
                <td className="px-4 py-2 text-xs capitalize">{h.estado}</td>
                <td className="px-4 py-2 text-right space-x-2">
                  {h.estado === "mantenimiento" && (
                    <button
                      onClick={() => handleCleanRoom(h.id)}
                      className="text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md"
                    >
                      Marcar Limpia
                    </button>
                  )}
                  <Link
                    to={`/habitaciones/${h.id}`}
                    className="text-xs font-medium text-sky-600 hover:text-sky-700"
                  >
                    Ver detalle
                  </Link>
                </td>
              </tr>
            ))}
            {habitaciones.length === 0 && !loading && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-xs text-slate-500"
                >
                  No hay habitaciones para mostrar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

