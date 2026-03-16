import { getToken } from "../../../utils/authStorage.js";
import { parseApiError } from "../../../utils/errors.js";

const BASE_URL = "http://localhost:8082";

export async function listarHabitaciones(params = {}) {
  const token = getToken();
  const query = new URLSearchParams(params).toString();
  const url = query
    ? `${BASE_URL}/api/habitaciones?${query}`
    : `${BASE_URL}/api/habitaciones`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

export async function obtenerHabitacion(id) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/habitaciones/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Error al obtener habitación: ${await response.text()}`);
  }

  return response.json();
}

export async function actualizarHabitacion(id, payload) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/habitaciones/${id}`, {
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

