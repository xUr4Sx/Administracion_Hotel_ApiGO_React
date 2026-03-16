import { useState, useEffect } from "react";
import { Card } from "../../../components/ui/Card.jsx";
import { Input } from "../../../components/ui/Input.jsx";
import { Button } from "../../../components/ui/Button.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import { registrarPago } from "../services/pagosService.js";
import { listarReservas } from "../../reservas/services/reservasService.js";
import { buildPagoKey } from "../../../utils/idempotency.js";
import { formatCOP } from "../../../utils/formatters.js";
import toast from "react-hot-toast";

export function RegistrarPago() {
  const [form, setForm] = useState({
    id_reserva: "",
    monto: "",
    fecha_pago: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pagoId, setPagoId] = useState(null);
  const [reservas, setReservas] = useState([]);

  useEffect(() => {
    async function fetchReservas() {
      try {
        const data = await listarReservas();
        // Only show reservations that are not cancelled or already completed? 
        // Actually, we should show any active ones.
        const activeReservas = (data.value || []).filter(r => r.estado !== 'cancelada');
        setReservas(activeReservas);
      } catch (err) {
        toast.error("Error al cargar lista de reservas");
      }
    }
    fetchReservas();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));

    // Auto-fill monto if a reservation is selected and monto is empty
    if (name === "id_reserva" && value) {
      const selected = reservas.find(r => r.id.toString() === value);
      if (selected && !form.monto) {
        setForm(prev => ({ ...prev, monto: selected.total }));
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setPagoId(null);
    try {
      setLoading(true);
      const key = buildPagoKey(form.id_reserva, form.fecha_pago);
      const payload = {
        id_reserva: Number(form.id_reserva),
        monto: Number(form.monto),
        fecha_pago: form.fecha_pago,
      };
      const pago = await registrarPago(payload, key);
      setPagoId(pago.id);
      setSuccess("Pago registrado correctamente.");
      toast.success("Pago registrado con éxito");
      
      // Reset form on success
      setForm({ id_reserva: "", monto: "", fecha_pago: "" });
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">
        Registrar pago de reserva
      </h2>
      <Card className="p-4 max-w-xl">
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-1.5 mr-2">
            <label className="text-sm font-semibold text-slate-700">Seleccionar Reserva</label>
            <select
              name="id_reserva"
              value={form.id_reserva}
              onChange={handleChange}
              className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              required
            >
              <option value="">-- Seleccione una reserva --</option>
              {reservas.map(r => (
                <option key={r.id} value={r.id}>
                  #{r.id} - Hab: {r.id_habitacion} ({formatCOP(r.total)})
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Monto (COP)"
            type="number"
            name="monto"
            value={form.monto}
            onChange={handleChange}
            required
          />
          <Input
            label="Fecha de pago"
            type="date"
            name="fecha_pago"
            value={form.fecha_pago}
            onChange={handleChange}
            required
          />

          <div className="md:col-span-2 space-y-3">
            {loading && <Loader />}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && (
              <p className="text-sm text-emerald-600">
                {success} {pagoId && `ID pago: ${pagoId}`}
              </p>
            )}
            <Button type="submit" disabled={loading}>
              Registrar pago
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

