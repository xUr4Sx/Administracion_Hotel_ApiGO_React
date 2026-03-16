export function buildReservaKey(clienteId, habitacionId, fechaInicio) {
  return `reserva-${clienteId}-hab${habitacionId}-${fechaInicio}`.slice(0, 64);
}

export function buildPagoKey(idReserva, fechaPago) {
  return `pago-reserva${idReserva}-${fechaPago}`.slice(0, 64);
}

