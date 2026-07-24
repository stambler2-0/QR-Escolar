import React from 'react';
import { LogIn, LogOut, History, Settings } from 'lucide-react';
import { ScanMode } from '../types';

interface DashboardCardsProps {
  activeMode: ScanMode;
  onSelectMode: (mode: ScanMode) => void;
}

export const DashboardCards: React.FC<DashboardCardsProps> = ({ activeMode, onSelectMode }) => {
  const cards = [
    {
      id: 'entry' as ScanMode,
      title: 'Registrar Entrada',
      subtitle: 'Acceso Alumnos',
      icon: LogIn,
      activeBg: 'bg-[#003366] text-white shadow-lg shadow-blue-900/30 border-blue-800 scale-[1.02]',
      inactiveBg: 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200 hover:border-slate-300',
      activeIconColor: 'text-emerald-400',
      inactiveIconColor: 'text-[#003366]',
    },
    {
      id: 'exit' as ScanMode,
      title: 'Registrar Salida',
      subtitle: 'Egreso Alumnos',
      icon: LogOut,
      activeBg: 'bg-[#003366] text-white shadow-lg shadow-blue-900/30 border-blue-800 scale-[1.02]',
      inactiveBg: 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200 hover:border-slate-300',
      activeIconColor: 'text-amber-400',
      inactiveIconColor: 'text-amber-600',
    },
    {
      id: 'history' as ScanMode,
      title: 'Historial',
      subtitle: 'Registros del día',
      icon: History,
      activeBg: 'bg-[#003366] text-white shadow-lg shadow-blue-900/30 border-blue-800 scale-[1.02]',
      inactiveBg: 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200 hover:border-slate-300',
      activeIconColor: 'text-sky-300',
      inactiveIconColor: 'text-slate-600',
    },
    {
      id: 'settings' as ScanMode,
      title: 'Configuración',
      subtitle: 'Arduino / Firebase',
      icon: Settings,
      activeBg: 'bg-[#003366] text-white shadow-lg shadow-blue-900/30 border-blue-800 scale-[1.02]',
      inactiveBg: 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200 hover:border-slate-300',
      activeIconColor: 'text-purple-300',
      inactiveIconColor: 'text-slate-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 mb-5 select-none">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeMode === card.id;

        return (
          <button
            key={card.id}
            type="button"
            onClick={() => onSelectMode(card.id)}
            className={`p-4 rounded-2xl border transition-all duration-200 flex flex-col items-center text-center justify-center cursor-pointer relative overflow-hidden group ${
              isSelected ? card.activeBg : card.inactiveBg
            }`}
          >
            {isSelected && (
              <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
            )}
            <div className="mb-2 p-2.5 rounded-xl bg-slate-100/10 group-hover:scale-110 transition-transform">
              <Icon className={`w-8 h-8 ${isSelected ? card.activeIconColor : card.inactiveIconColor}`} />
            </div>
            <h3 className="font-extrabold text-base leading-tight mb-0.5">{card.title}</h3>
            <p className={`text-xs ${isSelected ? 'text-blue-200' : 'text-slate-500'} font-medium`}>
              {card.subtitle}
            </p>
          </button>
        );
      })}
    </div>
  );
};
