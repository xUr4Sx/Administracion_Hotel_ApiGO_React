import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card } from "../../../components/ui/Card.jsx";
import { Input } from "../../../components/ui/Input.jsx";
import { Button } from "../../../components/ui/Button.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import {
  actualizarHabitacion,
  obtenerHabitacion,
} from "../services/habitacionesService.js";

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
      setSuccess("Habitación actualizada.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!habitacion && loading) {
    return <Loader />;
  }

  if (error && !habitacion) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!habitacion) {
    return (
      <p className="text-sm text-slate-500">
        No se encontró la habitación solicitada.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">
        Habitación #{habitacion.numero}
      </h2>
      <Card className="p-4 max-w-lg space-y-4">
        <div className="grid grid-cols-2 gap-4 text-xs text-slate-600">
          <div>
            <div className="font-semibold text-slate-700">ID</div>
            <div>{habitacion.id}</div>
          </div>
          <div>
            <div className="font-semibold text-slate-700">Tipo</div>
            <div>{habitacion.id_tipo_habitacion}</div>
          </div>
        </div>

        <form onSubmit={handleUpdate} className="space-y-3">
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

          {loading && <Loader />}
          {error && <p className="text-sm text-red-600">{error}</p>}
          {success && <p className="text-sm text-emerald-600">{success}</p>}

          <Button type="submit" disabled={loading}>
            Actualizar estado
          </Button>
        </form>
      </Card>
    </div>
  );
}

