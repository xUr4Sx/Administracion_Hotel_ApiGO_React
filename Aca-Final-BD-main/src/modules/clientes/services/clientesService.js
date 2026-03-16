import { getToken } from "../../../utils/authStorage.js";
import { parseApiError } from "../../../utils/errors.js";

const BASE_URL = "http://localhost:8081";

export async function listarClientes() {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/clientes`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  const data = await response.json();
  // El backend retorna { value: [...], Count: X }
  return data.value || [];
}

export async function crearCliente(payload) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/clientes`, {
    method: "POST",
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

export async function obtenerCliente(id) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/clientes/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Error al obtener cliente: ${await response.text()}`);
  }

  return response.json();
}

export async function actualizarCliente(id, payload) {
  const token = getToken();
  const response = await fetch(`${BASE_URL}/api/clientes/${id}`, {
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

