import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../../../components/ui/Card.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import { listarHabitaciones, actualizarHabitacion } from "../services/habitacionesService.js";
import toast from "react-hot-toast";

function getImageForType(type) {
  const t = type?.toString().toLowerCase().trim().replace(/\s+/g, '');
  if (['1', 'estandard'].includes(t)) return 'estandar.jpg';
  if (['2', 'deluxe'].includes(t)) return 'deluxe.jpg';
  if (['3', 'suite'].includes(t)) return 'suite.jpg';
  return 'estandar.jpg';
}

function getTextForType(type) {
  const t = type?.toString().toLowerCase().trim().replace(/\s+/g, '');
  if (['1', 'estandard'].includes(t)) return 'estandar';
  if (['2', 'deluxe'].includes(t)) return 'deluxe';
  if (['3', 'suite'].includes(t)) return 'suite';
  return 'estandar';
}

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

      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {habitaciones.map((h) => (
            <Card
              key={h.id}
              className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer h-fit"
            >
              <div
                className="relative h-48 bg-cover bg-center bg-gray-300"
                style={{ backgroundImage: `url(/images/${getImageForType(h.id_tipo_habitacion)})` }}
              >
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all" />
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-full text-sm font-bold text-slate-800 shadow-lg">
                  Hab. #{h.numero}
                </div>
                <div className="absolute top-4 right-4 text-xs font-semibold">
                  {h.estado === "mantenimiento" && (
                    <>
                    <span className="bg-amber-500/95 text-white px-2.5 py-1.5 rounded-full backdrop-blur-sm shadow-lg mr-2">Mantenimiento</span>                                      
                    <button
                    onClick={() => handleCleanRoom(h.id)}
                    className="text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md"
                    >
                      Marcar Limpia
                    </button>
                    </>
                  )}

                  {h.estado === 'disponible' && (
                    <span className="bg-emerald-500/95 text-white px-2.5 py-1.5 rounded-full backdrop-blur-sm shadow-lg">Disponible</span>
                  )}

                  {h.estado === 'ocupada' && (
                    <span className="bg-red-500/95 text-white px-2.5 py-1.5 rounded-full backdrop-blur-sm shadow-lg">Ocupada</span>
                  )}                  
                </div>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold capitalize text-slate-800">{getTextForType(h.id_tipo_habitacion)}</span>
                </div>
                <Link
                  to={`/habitaciones/${h.id}`}
                  className="block w-full text-center bg-sky-600 hover:bg-sky-700 text-white font-medium py-2 px-4 rounded-lg transition-all text-sm shadow-sm"
                >
                  Ver detalle →
                </Link>
              </div>
            </Card>
          ))}
          {habitaciones.length === 0 && !loading && (
            <div className="col-span-full flex flex-col items-center justify-center py-12 text-slate-500 text-lg">
              <div className="w-24 h-24 bg-slate-200 rounded-2xl flex items-center justify-center mb-4">
                <span className="text-3xl">🏠</span>
              </div>
              No hay habitaciones para mostrar.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}