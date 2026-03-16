import { getToken } from "../../../utils/authStorage.js";
import { parseApiError } from "../../../utils/errors.js";

const BASE_URL = "http://localhost:8083";

export async function crearReserva(payload, idempotencyKey) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/reservas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

export async function listarReservas() {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/reservas`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

export async function obtenerReserva(id) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/reservas/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

export async function cancelarReserva(id, version) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/reservas/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ accion: "cancelar", version }),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

export async function completarReserva(id, version) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/reservas/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ accion: "completar", version }),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

export async function reprogramarReserva(id, payload) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/reservas/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

export async function agregarCargosExtra(id, version, monto) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/reservas/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ cargos_extra: monto, version }),
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

