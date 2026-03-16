import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Card } from "../../../components/ui/Card.jsx";
import { Button } from "../../../components/ui/Button.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import { Modal } from "../../../components/ui/Modal.jsx";
import { Input } from "../../../components/ui/Input.jsx";
import {
  cancelarReserva,
  obtenerReserva,
  reprogramarReserva,
  agregarCargosExtra
} from "../services/reservasService.js";
import toast from "react-hot-toast";
import { formatCOP } from "../../../utils/formatters.js";

export function DetalleReserva() {
  const { id } = useParams();
  const [reserva, setReserva] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [montoExtra, setMontoExtra] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [newDates, setNewDates] = useState({ beginning: "", end: "" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const data = await obtenerReserva(id);
        if (!cancelled) setReserva(data);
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

  const handleCancelar = async () => {
    if (!reserva) return;
    setError("");
    try {
      setLoading(true);
      const updated = await cancelarReserva(reserva.id, reserva.version);
      setReserva(updated);
      toast.success("Reserva cancelada correctamente.");
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReprogramar = async (e) => {
    e?.preventDefault();
    if (!reserva) return;
    
    setError("");
    try {
      setLoading(true);
      const updated = await reprogramarReserva(reserva.id, {
        fecha_inicio: newDates.beginning,
        fecha_fin: newDates.end,
        version: reserva.version,
      });
      setReserva(updated);
      toast.success("Reserva reprogramada correctamente.");
      setShowModal(false);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const openReprogramar = () => {
    setNewDates({ beginning: reserva.fecha_inicio, end: reserva.fecha_fin });
    setShowModal(true);
  };

  const handleAgregarCargoExtra = async () => {
    if (!reserva || !montoExtra) return;
    const monto = parseFloat(montoExtra);
    if (isNaN(monto) || monto <= 0) {
      toast.error("Ingrese un monto válido mayor a 0.");
      return;
    }

    setError("");
    try {
      setLoading(true);
      const updated = await agregarCargosExtra(reserva.id, reserva.version, monto);
      setReserva(updated);
      setMontoExtra("");
      toast.success(`Cargo de ${formatCOP(monto)} agregado al total.`);
    } catch (err) {
      setError(err.message);
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!reserva && loading) {
    return <Loader />;
  }

  if (error && !reserva) {
    return <p className="text-sm text-red-600">{error}</p>;
  }

  if (!reserva) {
    return (
      <p className="text-sm text-slate-500">
        No se encontró la reserva solicitada.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">
        Reserva #{reserva.id}
      </h2>
      <Card className="p-4 space-y-4 max-w-xl">
        <div className="grid grid-cols-2 gap-4 text-xs text-slate-600">
          <Info label="Cliente" value={reserva.id_cliente} />
          <Info label="Habitación" value={reserva.id_habitacion} />
          <Info label="Estado" value={reserva.estado} />
          <Info label="Total Habitación & Extras" value={formatCOP(reserva.total)} />
          <Info label="Cargos Extra (Agregados)" value={formatCOP(reserva.cargos_extra)} />
          <Info label="Fecha inicio" value={reserva.fecha_inicio} />
          <Info label="Fecha fin" value={reserva.fecha_fin} />
          <Info label="Versión" value={reserva.version} />
        </div>

        {loading && <Loader />}
        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex flex-wrap gap-2">
          {reserva.estado === "confirmada" || reserva.estado === "pendiente_pago" ? (
            <div className="w-full mt-4 flex items-center space-x-2 p-3 bg-slate-50 border border-slate-100 rounded-md">
              <input
                type="number"
                step="0.01"
                placeholder="Monto a sumar ($)"
                value={montoExtra}
                onChange={(e) => setMontoExtra(e.target.value)}
                className="w-40 rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
              />
              <Button size="sm" onClick={handleAgregarCargoExtra} disabled={loading}>
                Añadir Consumo Extra
              </Button>
            </div>
          ) : null}

          <div className="w-full mt-4 flex gap-2">
            <Button onClick={handleCancelar} disabled={loading || reserva.estado === "cancelada" || reserva.estado === "completada"}>
              Cancelar reserva
            </Button>
            <Button variant="secondary" onClick={openReprogramar} disabled={loading || reserva.estado === "cancelada" || reserva.estado === "completada"}>
              Reprogramar reserva
            </Button>
          </div>
        </div>
      </Card>

      <Modal open={showModal} title="Reprogramar Reserva" onClose={() => setShowModal(false)}>
        <form onSubmit={handleReprogramar} className="space-y-4">
          <Input 
            label="Fecha Inicio"
            type="date"
            value={newDates.beginning}
            onChange={(e) => setNewDates(prev => ({...prev, beginning: e.target.value}))}
            required
          />
          <Input 
            label="Fecha Fin"
            type="date"
            value={newDates.end}
            onChange={(e) => setNewDates(prev => ({...prev, end: e.target.value}))}
            required
          />
          <div className="flex gap-2">
            <Button type="submit" disabled={loading} className="w-full">
              Confirmar
            </Button>
            <Button variant="secondary" onClick={() => setShowModal(false)} type="button" className="w-full">
              Cancelar
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <div className="font-semibold text-slate-700">{label}</div>
      <div>{String(value)}</div>
    </div>
  );
}

