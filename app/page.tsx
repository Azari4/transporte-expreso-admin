'use client';

import { useState, useEffect } from 'react';
import { adminService, authService } from '@/lib/api';

export default function DashboardPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<any>(null);
  const [buckets, setBuckets] = useState<any[]>([]);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      try {
        await authService.getMe();
        setIsLoggedIn(true);
        loadData();
      } catch {
        localStorage.removeItem('admin_token');
      }
    }
    setLoading(false);
  };

  const loadData = async () => {
    try {
      const [dashData, bucketsData] = await Promise.all([
        adminService.getDashboard(),
        adminService.getBuckets(),
      ]);
      setDashboard(dashData);
      setBuckets(bucketsData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authService.login(phone, password);
      setIsLoggedIn(true);
      loadData();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const handleLogout = () => {
    authService.logout();
    setIsLoggedIn(false);
    setDashboard(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Cargando...</div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="bg-slate-800 p-8 rounded-2xl w-full max-w-md">
          <h1 className="text-2xl font-bold text-white text-center mb-6">
            🚐 Panel Admin
          </h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="tel"
              placeholder="Teléfono"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-700 text-white border border-slate-600"
            />
            <input
              type="password"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-700 text-white border border-slate-600"
            />
            <button
              type="submit"
              className="w-full p-3 rounded-lg bg-emerald-500 text-slate-900 font-bold hover:bg-emerald-400"
            >
              Iniciar Sesión
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 p-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold text-white">🚐 Transporte Expreso Digital</h1>
          <button onClick={handleLogout} className="text-red-400 hover:text-red-300">
            Cerrar Sesión
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <h2 className="text-2xl font-bold text-white mb-6">Dashboard</h2>

        {/* Métricas */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <MetricCard title="Usuarios" value={dashboard?.users || 0} icon="👥" />
          <MetricCard title="Conductores" value={dashboard?.drivers || 0} icon="🚐" />
          <MetricCard title="Conductores Online" value={dashboard?.activeDrivers || 0} icon="🟢" />
          <MetricCard title="Viajes Completados" value={dashboard?.completedTrips || 0} icon="✅" />
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Buckets Activos */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Buckets Activos</h3>
            {buckets.length === 0 ? (
              <p className="text-slate-400">Sin buckets activos</p>
            ) : (
              <div className="space-y-3">
                {buckets.map((bucket) => (
                  <div key={bucket.id} className="bg-slate-700 p-4 rounded-lg">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-white font-medium">{bucket.corridor}</p>
                        <p className="text-slate-400 text-sm">{bucket.delegation}</p>
                        <p className="text-emerald-400 text-sm">→ {bucket.destination}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-2 py-1 rounded text-xs ${bucket.status === 'READY' ? 'bg-emerald-500' : 'bg-amber-500'
                          } text-slate-900`}>
                          {bucket.status}
                        </span>
                        <p className="text-white mt-2">👥 {bucket.passengerCount}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Ingresos */}
          <div className="bg-slate-800 rounded-xl p-6">
            <h3 className="text-lg font-bold text-white mb-4">Resumen Financiero</h3>
            <div className="bg-emerald-500 rounded-xl p-6 text-center">
              <p className="text-slate-900 text-sm">Ingresos Totales</p>
              <p className="text-4xl font-bold text-slate-900">
                ${dashboard?.totalRevenue?.toLocaleString() || 0}
              </p>
              <p className="text-slate-900 text-sm mt-1">ARS</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string; value: number; icon: string }) {
  return (
    <div className="bg-slate-800 rounded-xl p-4">
      <div className="flex items-center gap-3">
        <span className="text-2xl">{icon}</span>
        <div>
          <p className="text-slate-400 text-sm">{title}</p>
          <p className="text-2xl font-bold text-white">{value}</p>
        </div>
      </div>
    </div>
  );
}
