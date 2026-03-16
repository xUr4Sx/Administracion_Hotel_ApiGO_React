const statusMessages = {
  400: "Datos inválidos. Revisa la información ingresada.",
  401: "Tu sesión ha expirado. Inicia sesión nuevamente.",
  403: "No tienes permisos para esta acción.",
  404: "Recurso no encontrado.",
  409: "Conflicto de datos. Actualiza la información y vuelve a intentar.",
  422: "La operación no está permitida por las reglas de negocio.",
  429: "Demasiadas solicitudes. Intenta nuevamente en unos momentos.",
  500: "Ocurrió un error inesperado. Intenta nuevamente.",
};

export async function parseApiError(response) {
  let backendMessage;
  try {
    const data = await response.json();
    backendMessage = data?.error;
  } catch {
    backendMessage = undefined;
  }

  const fallback = statusMessages[response.status] ?? statusMessages[500];
  return backendMessage || fallback;
}

