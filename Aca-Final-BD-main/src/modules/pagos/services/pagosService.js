import { getToken } from "../../../utils/authStorage.js";
import { parseApiError } from "../../../utils/errors.js";

const BASE_URL = "http://localhost:8084";

export async function registrarPago(payload, idempotencyKey) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/pagos`, {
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

export async function listarPagos() {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/pagos`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

export async function obtenerPago(id) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/pagos/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
}

