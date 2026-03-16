import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card } from "../../../components/ui/Card.jsx";
import { Button } from "../../../components/ui/Button.jsx";
import { Loader } from "../../../components/ui/Loader.jsx";
import { listarClientes } from "../services/clientesService.js";

export function ListaClientes() {
  const [clientes, setClientes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        setError("");
        const data = await listarClientes();
        if (!cancelled) setClientes(data);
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

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-800">Clientes</h2>
        <Link to="/clientes/nuevo">
          <Button>Nuevo cliente</Button>
        </Link>
      </div>

      {loading && <Loader />}
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center space-x-4 mb-4">
        <div className="w-full max-w-sm">
          <input
            type="text"
            placeholder="Buscar por nombre o ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400 shadow-sm focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
            <tr>
              <th className="px-4 py-2">ID</th>
              <th className="px-4 py-2">Nombre</th>
              <th className="px-4 py-2">Email</th>
              <th className="px-4 py-2">Teléfono</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {clientes
              .filter((c) => 
                c.nombre.toLowerCase().includes(search.toLowerCase()) || 
                c.id.toString().includes(search)
              )
              .map((c) => (
              <tr key={c.id} className="border-t border-slate-100">
                <td className="px-4 py-2 text-xs text-slate-600">{c.id}</td>
                <td className="px-4 py-2 text-xs">{c.nombre}</td>
                <td className="px-4 py-2 text-xs">{c.email}</td>
                <td className="px-4 py-2 text-xs">{c.telefono ?? "-"}</td>
                <td className="px-4 py-2 text-right">
                  <Link
                    to={`/clientes/${c.id}`}
                    className="text-xs font-medium text-sky-600 hover:text-sky-700"
                  >
                    Editar
                  </Link>
                </td>
              </tr>
            ))}
            {clientes.length === 0 && !loading && (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-6 text-center text-xs text-slate-500"
                >
                  No hay clientes para mostrar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}

