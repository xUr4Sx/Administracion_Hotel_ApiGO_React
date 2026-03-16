import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "../../../components/ui/Card.jsx";
import { Input } from "../../../components/ui/Input.jsx";
import { Button } from "../../../components/ui/Button.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import {
  obtenerCliente,
  actualizarCliente,
} from "../services/clientesService.js";

export function EditarCliente() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: "", email: "", telefono: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const data = await obtenerCliente(id);
        if (!cancelled) {
          setForm({
            nombre: data.nombre ?? "",
            email: data.email ?? "",
            telefono: data.telefono ?? "",
          });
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      setLoading(true);
      await actualizarCliente(id, {
        nombre: form.nombre,
        email: form.email,
        telefono: form.telefono || undefined,
      });
      setSuccess("Cliente actualizado correctamente.");
      setTimeout(() => navigate("/clientes"), 800);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">
        Editar cliente #{id}
      </h2>
      <Card className="p-4 max-w-lg">
        {loading && !form.email ? (
          <Loader />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Nombre"
              name="nombre"
              value={form.nombre}
              onChange={handleChange}
              required
            />
            <Input
              label="Email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
            />
            <Input
              label="Teléfono"
              name="telefono"
              value={form.telefono}
              onChange={handleChange}
            />

            {loading && <Loader />}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {success && <p className="text-sm text-emerald-600">{success}</p>}

            <div className="flex gap-2">
              <Button type="submit" disabled={loading}>
                Guardar cambios
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/clientes")}
              >
                Cancelar
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}

