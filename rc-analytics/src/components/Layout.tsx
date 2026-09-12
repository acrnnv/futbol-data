import { NavLink, Outlet } from 'react-router-dom';
import {
  BarChart3,
  Film,
  FileText,
  Layers,
  Search,
  Settings,
  Users,
} from 'lucide-react';
import { BRAND } from '../brand';

const NAV = [
  { to: '/', label: 'Panel', icon: BarChart3, end: true },
  { to: '/partidos', label: 'Partidos y video', icon: Film },
  { to: '/informes', label: 'Informes', icon: FileText },
  { to: '/buscar', label: 'Buscador', icon: Search },
  { to: '/taxonomia', label: 'Taxonomía', icon: Layers },
  { to: '/equipos', label: 'Equipos y jugadores', icon: Users },
  { to: '/ajustes', label: 'Ajustes', icon: Settings },
];

export default function Layout() {
  return (
    <div className="flex h-full min-h-screen">
      <aside className="no-print flex w-60 shrink-0 flex-col bg-vino-dark text-white">
        <div className="border-b border-white/10 px-5 py-5">
          <div className="font-display text-2xl italic leading-none text-dorado">{BRAND.name}</div>
          <div className="mt-1 text-[11px] uppercase tracking-widest text-white/50">{BRAND.tagline}</div>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-dorado text-tinta' : 'text-white/80 hover:bg-white/10'
                }`
              }
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="px-5 pb-5 text-[11px] leading-relaxed text-white/40">
          Los datos viven solo en este navegador. Exporta una copia de seguridad desde Ajustes.
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
