import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../app/context/AuthContext.jsx";
import { Button } from "../../../components/ui/Button.jsx";
import { Input } from "../../../components/ui/Input.jsx";

export function Login() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("recepcion");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (!email.includes("@")) {
      setError("Ingresa un email válido.");
      return;
    }

    const fakeToken = buildFakeJwt({ sub: email, role, expSecondsFromNow: 60 * 60 });
    login(fakeToken);
    navigate("/", { replace: true });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error}
      />

      <div className="space-y-1">
        <label className="block text-xs font-medium text-slate-400">
          Rol de acceso
        </label>
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-50 focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500"
        >
          <option value="admin">Administrador</option>
          <option value="recepcion">Recepción</option>
        </select>
      </div>

      <Button type="submit" className="w-full mt-2">
        Ingresar
      </Button>
    </form>
  );
}

function buildFakeJwt({ sub, role, expSecondsFromNow }) {
  const header = { alg: "HS256", typ: "JWT" };
  const nowSeconds = Math.floor(Date.now() / 1000);
  const payload = { sub, role, exp: nowSeconds + expSecondsFromNow };

  const encode = (obj) =>
    btoa(JSON.stringify(obj))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  return `${encode(header)}.${encode(payload)}.signature`;
}

