import { useState, useEffect } from "react";
import { Card } from "../../../components/ui/Card.jsx";
import { Input } from "../../../components/ui/Input.jsx";
import { Button } from "../../../components/ui/Button.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import { crearReserva } from "../services/reservasService.js";
import { listarClientes } from "../../clientes/services/clientesService.js";
import { listarHabitaciones } from "../../habitaciones/services/habitacionesService.js";
import { buildReservaKey } from "../../../utils/idempotency.js";

export function CrearReserva() {
  const [form, setForm] = useState({
    id_cliente: "",
    id_habitacion: "",
    fecha_inicio: "",
    fecha_fin: "",
  });
  const [clientes, setClientes] = useState([]);
  const [habitaciones, setHabitaciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [reservaId, setReservaId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      try {
        setDataLoading(true);
        const [clientesData, habitacionesData] = await Promise.all([
          listarClientes(),
          listarHabitaciones()
        ]);
        if (!cancelled) {
          setClientes(clientesData);
          setHabitaciones(habitacionesData.filter(h => h.estado === 'disponible'));
        }
      } catch (err) {
        if (!cancelled) setError("Error cargando datos: " + err.message);
      } finally {
        if (!cancelled) setDataLoading(false);
      }
    }
    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setReservaId(null);
    try {
      setLoading(true);
      const key = buildReservaKey(
        form.id_cliente,
        form.id_habitacion,
        form.fecha_inicio
      );
      const payload = {
        id_cliente: Number(form.id_cliente),
        id_habitacion: Number(form.id_habitacion),
        fecha_inicio: form.fecha_inicio,
        fecha_fin: form.fecha_fin,
      };
      const reserva = await crearReserva(payload, key);
      setReservaId(reserva.id);
      setSuccess("Reserva creada correctamente.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Crear reserva</h2>
      <Card className="p-4 max-w-xl">
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-600">Cliente</label>
            <select
              name="id_cliente"
              value={form.id_cliente}
              onChange={handleChange}
              required
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            >
              <option value="">Seleccione un cliente...</option>
              {clientes.map(c => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({c.email})
                </option>
              ))}
            </select>
          </div>
          
          <div className="space-y-1">
            <label className="block text-xs font-medium text-slate-600">Habitación</label>
            <select
              name="id_habitacion"
              value={form.id_habitacion}
              onChange={handleChange}
              required
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
            >
              <option value="">Seleccione una habitación disponible...</option>
              {habitaciones.map(h => (
                <option key={h.id} value={h.id}>
                  Hab {h.numero} (Tipo: {h.id_tipo_habitacion})
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Fecha inicio"
            type="date"
            name="fecha_inicio"
            value={form.fecha_inicio}
            onChange={handleChange}
            required
          />
          <Input
            label="Fecha fin"
            type="date"
            name="fecha_fin"
            value={form.fecha_fin}
            onChange={handleChange}
            required
          />

          <div className="md:col-span-2 space-y-3">
            {(loading || dataLoading) && <Loader />}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && (
              <p className="text-sm text-emerald-600">
                {success} {reservaId && `ID reserva: ${reservaId}`}
              </p>
            )}
            <Button type="submit" disabled={loading}>
              Crear reserva
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

