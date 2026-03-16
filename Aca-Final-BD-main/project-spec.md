Actúa como un arquitecto de software senior especializado en frontend con React.

Analiza el archivo Guia.pdf que está en la raíz del proyecto.

Es la documentación de los microservicios de un sistema de gestión
de reservas hoteleras.

Necesito que identifiques:

- microservicios
- endpoints
- métodos HTTP
- reglas de negocio
- flujo del sistema
- roles
- errores posibles

Tecnologías obligatorias:
- React
- Vite
- Tailwind CSS
- Fetch API (NO usar Axios)
- JWT para autenticación
- Context API para manejo de sesión
- React Router para navegación

IMPORTANTE:

NO centralizar las peticiones HTTP en una sola clase.

Cada funcionalidad debe tener su propio fetch dentro de su servicio o hook correspondiente.

Ejemplo correcto:

ClientesService.js
→ fetch para crear cliente
→ fetch para obtener cliente
→ fetch para actualizar cliente

ReservasService.js
→ fetch para crear reserva
→ fetch para cancelar reserva
→ fetch para reprogramar reserva

PagosService.js
→ fetch para registrar pago

HabitacionesService.js
→ fetch para listar habitaciones
→ fetch para actualizar estado de habitación

Esto se hace para evitar dependencias innecesarias y facilitar el mantenimiento del código.

------------------------------------------------

OBJETIVO

Generar el frontend completo del sistema de reservas hoteleras basado en el documento de endpoints proporcionado.

El sistema debe consumir los siguientes microservicios:

Clientes → puerto 8081
Inventario → puerto 8082
Reservas → puerto 8083
Pagos → puerto 8084

Todos los endpoints requieren autenticación JWT mediante header:

Authorization: Bearer <token>

------------------------------------------------

PASO 1 — ANALIZAR DOCUMENTO

Primero analiza completamente el documento de endpoints y extrae:

- endpoints
- métodos HTTP
- validaciones
- reglas de negocio
- roles permitidos
- errores posibles
- flujo del sistema

------------------------------------------------

PASO 2 — GENERAR ESTRUCTURA DEL PROYECTO

Genera una estructura profesional de carpetas para React + Vite:

Ejemplo esperado:

src

app
router
context

modules
auth
clientes
habitaciones
reservas
pagos

components
layout
ui

services

utils

Explica brevemente cada carpeta.

------------------------------------------------

PASO 3 — CONFIGURACIÓN INICIAL

Genera:

main.jsx
App.jsx
Router.jsx

Configuración de Tailwind.

------------------------------------------------

PASO 4 — SISTEMA DE AUTENTICACIÓN JWT

Implementar:

AuthContext
AuthProvider
useAuth hook

Debe incluir:

login
logout
guardar token
leer token
verificar expiración

El token debe guardarse en localStorage.

Si el backend responde 401 se debe redirigir automáticamente al login.

------------------------------------------------

PASO 5 — PROTECCIÓN DE RUTAS

Crear:

ProtectedRoute.jsx

Debe validar:

- si hay token
- si el usuario tiene el rol correcto

Roles disponibles:

admin
recepcion

Solo admin puede modificar habitaciones.

------------------------------------------------

PASO 6 — SERVICIOS POR MÓDULO

IMPORTANTE:

Cada módulo debe tener su propio archivo de servicio con sus propios fetch.

Ejemplo:

services

clientesService.js
habitacionesService.js
reservasService.js
pagosService.js

Cada función debe incluir:

fetch
headers
token
manejo de errores

Ejemplo esperado:

async function crearCliente(data)

async function obtenerCliente(id)

async function actualizarCliente(id, data)

ReservasService debe incluir:

crearReserva
obtenerReserva
cancelarReserva
reprogramarReserva

PagosService debe incluir:

registrarPago
obtenerPago

HabitacionesService debe incluir:

listarHabitaciones
obtenerHabitacion
actualizarHabitacion

------------------------------------------------

PASO 7 — PANTALLAS DEL SISTEMA

Generar las siguientes pantallas completas:

Login

Dashboard

Clientes
ListaClientes
CrearCliente
EditarCliente

Habitaciones
ListaHabitaciones
DetalleHabitacion

Reservas
CrearReserva
DetalleReserva

Pagos
RegistrarPago

Cada pantalla debe incluir:

formulario
consumo de servicio
manejo de errores
estado de carga
mensajes de éxito

------------------------------------------------

PASO 8 — COMPONENTES REUTILIZABLES

Generar:

Navbar
Sidebar
Card
Button
Input
Modal
Loader

Usando Tailwind.

------------------------------------------------

PASO 9 — MANEJO DE ERRORES DEL BACKEND

Implementar manejo de:

400
401
403
404
409
422
429
500

Mostrar mensajes claros al usuario.

------------------------------------------------

PASO 10 — MANEJO DE IDEMPOTENCY KEY

Para:

POST /reservas
POST /pagos

El frontend debe generar una Idempotency-Key antes de enviar el request.

Ejemplo:

reserva-{clienteId}-hab{habitacionId}-{fecha}

Explica cómo generarla.

------------------------------------------------

PASO 11 — FLUJO COMPLETO DE UNA RESERVA

Implementar flujo:

1 Buscar habitaciones disponibles

2 Buscar cliente o crear cliente

3 Crear reserva

4 Registrar pago

------------------------------------------------

PASO 12 — EJEMPLOS DE CÓDIGO

Mostrar ejemplos completos de:

AuthContext
ProtectedRoute
clientesService
reservasService
pantalla CrearReserva
pantalla RegistrarPago

------------------------------------------------

REQUISITO FINAL

El código generado debe ser:

- claro
- modular
- escalable
- listo para producción
- compatible con React + Vite

Organiza la respuesta en secciones:

Arquitectura
Estructura del proyecto
Configuración
Servicios
Pantallas
Componentes
Autenticación
Ejemplos de código
Flujo de reserva

Analiza el documento antes de generar la solución.