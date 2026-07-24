import React from 'react';
import { ArrowDownRight, ArrowUpRight, Users } from 'lucide-react';

interface CounterBadgesProps {
  entriesCount: number;
  exitsCount: number;
}

export const CounterBadges: React.FC<CounterBadgesProps> = ({ entriesCount, exitsCount }) => {
  return (
    <div className="flex items-center gap-3">
      {/* Today's Entries Badge */}
      <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
          <ArrowDownRight className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Entradas Hoy
          </span>
          <span className="text-xl font-extrabold text-slate-800 leading-tight">
            {entriesCount}
          </span>
        </div>
      </div>

      {/* Today's Exits Badge */}
      <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm">
        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
          <ArrowUpRight className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            Salidas Hoy
          </span>
          <span className="text-xl font-extrabold text-slate-800 leading-tight">
            {exitsCount}
          </span>
        </div>
      </div>

      {/* Total Today Badge */}
      <div className="hidden lg:flex items-center gap-3 bg-blue-50/80 px-4 py-2.5 rounded-2xl border border-blue-100">
        <div className="w-10 h-10 rounded-xl bg-[#003366] text-white flex items-center justify-center font-bold shadow-sm">
          <Users className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[11px] font-bold text-blue-900/60 uppercase tracking-wider block">
            Total Movimientos
          </span>
          <span className="text-xl font-extrabold text-[#003366] leading-tight">
            {entriesCount + exitsCount}
          </span>
        </div>
      </div>
    </div>
  );
};
