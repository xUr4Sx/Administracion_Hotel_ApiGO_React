import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import { ProtectedRoute } from "./ProtectedRoute.jsx";
import { AppLayout } from "../layout/AppLayout.jsx";
import { AuthLayout } from "../layout/AuthLayout.jsx";

import { Login } from "../../modules/auth/pages/Login.jsx";
import { Dashboard } from "../../modules/dashboard/pages/Dashboard.jsx";
import { ListaClientes } from "../../modules/clientes/pages/ListaClientes.jsx";
import { CrearCliente } from "../../modules/clientes/pages/CrearCliente.jsx";
import { EditarCliente } from "../../modules/clientes/pages/EditarCliente.jsx";
import { ListaHabitaciones } from "../../modules/habitaciones/pages/ListaHabitaciones.jsx";
import { DetalleHabitacion } from "../../modules/habitaciones/pages/DetalleHabitacion.jsx";
import { ListaReservas } from "../../modules/reservas/pages/ListaReservas.jsx";
import { CrearReserva } from "../../modules/reservas/pages/CrearReserva.jsx";
import { DetalleReserva } from "../../modules/reservas/pages/DetalleReserva.jsx";
import { RegistrarPago } from "../../modules/pagos/pages/RegistrarPago.jsx";

export function AppRouter() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>

          <Route element={<AppLayout />}>
            <Route element={<ProtectedRoute allowedRoles={["admin", "recepcion"]} />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/clientes" element={<ListaClientes />} />
              <Route path="/clientes/nuevo" element={<CrearCliente />} />
              <Route path="/clientes/:id" element={<EditarCliente />} />

              <Route path="/habitaciones" element={<ListaHabitaciones />} />
              <Route path="/habitaciones/:id" element={<DetalleHabitacion />} />

              <Route path="/reservas" element={<ListaReservas />} />
              <Route path="/reservas" element={<ListaReservas />} />
              <Route path="/reservas/nueva" element={<CrearReserva />} />
              <Route path="/reservas/:id" element={<DetalleReserva />} />

              {/* Both roles can access new payments, but only Admin gets Dashboard stats */}
              <Route path="/pagos/nuevo" element={<RegistrarPago />} />
            </Route>

            <Route path="/forbidden" element={<div className="p-8 text-center text-red-600 font-bold">No tienes permisos para acceder a esta página.</div>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

