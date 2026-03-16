export function Loader({ label = "Cargando..." }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-500">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-sky-500 border-t-transparent" />
      <span>{label}</span>
    </div>
  );
}

