import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, BarChart3, BookOpen, Trash2, Sprout, FlaskConical } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
  { to: '/',           icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/add',        icon: PlusCircle,      label: 'Add Record'  },
  { to: '/records',    icon: BarChart3,        label: 'All Records' },
  { to: '/analytics',  icon: BarChart3,        label: 'Analytics'  },
  { to: '/benchmarks', icon: BookOpen,         label: 'Benchmarks' },
  { to: '/farm-twin',  icon: FlaskConical,     label: 'Farm Twin'  },
  { to: '/delete',     icon: Trash2,           label: 'Delete'     },
];

export const Sidebar: React.FC = () => (
  <aside className="w-60 bg-neutral-bg2/80 border-r border-border-subtle backdrop-blur-lg flex flex-col h-screen fixed left-0 top-0 z-20">
    <div className="p-5 border-b border-border-subtle">
      <div className="flex items-center gap-2">
        <span className="w-9 h-9 rounded-lg bg-brand-subtle text-brand flex items-center justify-center">
          <Sprout size={20} />
        </span>
        <div>
          <p className="text-sm font-bold text-brand leading-none">CropTracker</p>
          <p className="text-xs text-text-muted">Smart Yield & Expense</p>
        </div>
      </div>
    </div>
    <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
      {navItems.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-brand-subtle text-brand'
                : 'text-text-secondary hover:text-text-primary hover:bg-neutral-bg4'
            )
          }
        >
          <Icon size={18} />
          {label}
        </NavLink>
      ))}
    </nav>
    <div className="p-4 border-t border-border-subtle">
      <p className="text-xs text-text-muted">v1.0.0 • Offline First</p>
    </div>
  </aside>
);
