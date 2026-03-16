import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card } from "../../../components/ui/Card.jsx";
import { Input } from "../../../components/ui/Input.jsx";
import { Button } from "../../../components/ui/Button.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import { Link } from "react-router-dom";
import {
  actualizarHabitacion,
  obtenerHabitacion,
} from "../services/habitacionesService.js";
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

function getDescripcionForType(type) {
  const t = type?.toString().toLowerCase().trim().replace(/\s+/g, '');
  if (['1', 'estandard'].includes(t)) {
    return 'Habitación individual perfecta para viajeros solitarios o ejecutivos. Cama queen size, baño privado, WiFi de alta velocidad y todas las comodidades modernas para una estancia confortable y productiva.';
  }
  if (['2', 'deluxe'].includes(t)) {
    return 'Espaciosa habitación doble ideal para parejas o amigos. Dos camas queen, amplio escritorio, minibar y vistas panorámicas. Perfecta para estancias románticas o viajes en pareja.';
  }
  if (['3', 'suite'].includes(t)) {
    return 'Suite presidencial de lujo con sala de estar separada, cama king size, jacuzzi privado, TV 55" 4K y servicio de habitaciones 24h. Experiencia 5 estrellas inolvidable.';
  }
  return 'Habitación cómoda con todas las amenidades básicas. Amplia, luminosa y totalmente equipada para garantizar su descanso perfecto.';
}

export function DetalleHabitacion() {
  const { id } = useParams();
  const [habitacion, setHabitacion] = useState(null);
  const [estado, setEstado] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const data = await obtenerHabitacion(id);
        if (!cancelled) {
          setHabitacion(data);
          setEstado(data.estado);
        }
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
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      setLoading(true);
      const updated = await actualizarHabitacion(id, { estado });
      setHabitacion(updated);
      setSuccess("Habitación actualizada correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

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
                const data = await obtenerHabitacion(id);
                setHabitacion(data);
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

  if (!habitacion && loading) {
    return <Loader />;
  }

  if (error && !habitacion) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!habitacion) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <p className="text-slate-500 text-lg">No se encontró la habitación solicitada.</p>
      </div>
    );
  }

  const descripcion = getDescripcionForType(habitacion.id_tipo_habitacion);

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:gap-8">
        {/* Header */}
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-slate-800">
              Habitación #{habitacion.numero}
            </h1>
            {habitacion.estado === "mantenimiento" && (
              <>
                <span className="bg-amber-500/95 text-white px-2.5 py-1.5 rounded-full backdrop-blur-sm shadow-lg mr-2">Mantenimiento</span>
                <button
                  onClick={() => handleCleanRoom(habitacion.id)}
                  className="text-xs font-medium text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md"
                >
                  Marcar Limpia
                </button>
              </>
            )}

            {habitacion.estado === 'disponible' && (
              <span className="bg-emerald-500/95 text-white px-2.5 py-1.5 rounded-full backdrop-blur-sm shadow-lg">Disponible</span>
            )}

            {habitacion.estado === 'ocupada' && (
              <span className="bg-red-500/95 text-white px-2.5 py-1.5 rounded-full backdrop-blur-sm shadow-lg">Ocupada</span>
            )}

          </div>
          <div className="flex items-center gap-6 text-sm text-slate-500">
            <span>ID: {habitacion.id}</span>
            <span>Tipo: <span className="font-semibold text-slate-800 capitalize">{getTextForType(habitacion.id_tipo_habitacion)}</span></span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image + Visuals */}
        <Card className="overflow-hidden shadow-xl group hover:shadow-2xl transition-all">
          <div
            className="relative h-96 bg-cover bg-center bg-gray-300 group-hover:scale-[1.02] transition-transform duration-500"
            style={{ backgroundImage: `url(/images/${getImageForType(habitacion.id_tipo_habitacion)})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6">
              <h3 className="text-2xl font-bold text-white mb-2 drop-shadow-lg">Vista previa</h3>
            </div>
          </div>
        </Card>

        {/* Info & Description */}
        <div className="space-y-6">
          <div>
            <h3 className="text-2xl font-bold text-slate-800 mb-4">Descripción</h3>
            <p className="text-slate-600 leading-relaxed text-lg">{descripcion}</p>
          </div>

          {/* Update Form */}
          <Card className="p-6">
            <h4 className="text-xl font-semibold text-slate-800 mb-6">Actualizar Estado</h4>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-slate-600">
                  Estado
                </label>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
                >
                  <option value="disponible">Disponible</option>
                  <option value="ocupada">Ocupada</option>
                  <option value="mantenimiento">Mantenimiento</option>
                </select>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={loading} className="flex-1 bg-sky-600 hover:bg-sky-700">
                  {loading ? 'Actualizando...' : 'Actualizar Estado'}
                </Button>
                <Link to="/habitaciones">
                  <Button type="button" variant="outline" className="flex-1" disabled={loading}>
                    Cancelar
                  </Button>
                </Link>
              </div>
              {error && <p className="text-sm text-red-600 p-3 bg-red-50 border rounded-lg">{error}</p>}
              {success && <p className="text-sm text-emerald-600 p-3 bg-emerald-50 border rounded-lg">{success}</p>}
              {loading && !success && <Loader className="text-center" />}
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
