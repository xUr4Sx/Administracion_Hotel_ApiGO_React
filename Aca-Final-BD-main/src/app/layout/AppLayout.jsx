import { Outlet } from "react-router-dom";
import { Navbar } from "../../components/layout/Navbar.jsx";
import { Sidebar } from "../../components/layout/Sidebar.jsx";
import { Toaster } from "react-hot-toast";

export function AppLayout() {
  return (
    <div className="min-h-screen flex bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <Navbar />
        <main className="flex-1 p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <Toaster position="top-right" />
    </div>
  );
}

