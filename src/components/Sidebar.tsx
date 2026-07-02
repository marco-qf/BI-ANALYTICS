import React from 'react';
import { 
  BarChart3, 
  Package, 
  Store, 
  Users, 
  Calendar, 
  Download, 
  RefreshCw,
  Sliders,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { ActiveContext } from '../types';

interface SidebarProps {
  activeContext: ActiveContext;
  setActiveContext: (context: ActiveContext) => void;
  unidadFilter: number;
  setUnidadFilter: (value: number) => void;
  selectedAnio: string; // 'Todos' | '2010' | '2011' | '2012'
  setSelectedAnio: (value: string) => void;
  previsionAI: boolean;
  setPrevisionAI: (value: boolean) => void;
  alertaRotura: boolean;
  setAlertaRotura: (value: boolean) => void;
  onRefresh: () => void;
  onExport: () => void;
  isRefreshing: boolean;
}

export default function Sidebar({
  activeContext,
  setActiveContext,
  unidadFilter,
  setUnidadFilter,
  selectedAnio,
  setSelectedAnio,
  previsionAI,
  setPrevisionAI,
  alertaRotura,
  setAlertaRotura,
  onRefresh,
  onExport,
  isRefreshing
}: SidebarProps & {
  activeContext: ActiveContext;
  setActiveContext: (c: ActiveContext) => void;
  unidadFilter: number;
  setUnidadFilter: (v: number) => void;
}) {
  return (
    <aside className="fixed left-0 top-0 h-full flex flex-col z-40 w-64 bg-white border-r border-gray-200 overflow-y-auto select-none">
      {/* Sidebar Header */}
      <div className="p-6 flex items-center gap-3 border-b border-gray-100">
        <div className="w-10 h-10 rounded-xl bg-blue-500 flex items-center justify-center text-white shadow-md">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <div>
          <h2 className="text-base font-bold text-gray-900 tracking-tight leading-none font-sans">BI ANALYTICS</h2>
          <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider mt-1 font-mono">Insumos Tech</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 mt-6 px-4 space-y-6">
        <div>
          <p className="px-3 text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 font-mono">
            Módulos del Sistema
          </p>
          <div className="space-y-1">
            <button
              onClick={() => setActiveContext('ventas')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeContext === 'ventas'
                  ? 'bg-blue-50 text-blue-600 shadow-sm border border-blue-100/50'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Ventas (Retail)</span>
            </button>

            <button
              onClick={() => setActiveContext('inventario')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeContext === 'inventario'
                  ? 'bg-blue-50 text-blue-600 shadow-sm border border-blue-100/50'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>Inventario & Stock</span>
            </button>

            <button
              onClick={() => setActiveContext('sucursales')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeContext === 'sucursales'
                  ? 'bg-blue-50 text-blue-600 shadow-sm border border-blue-100/50'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Store className="w-4 h-4" />
              <span>Sucursales</span>
            </button>

            <button
              onClick={() => setActiveContext('proveedores')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                activeContext === 'proveedores'
                  ? 'bg-blue-50 text-blue-600 shadow-sm border border-blue-100/50'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Proveedores</span>
            </button>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="pt-4 border-t border-gray-100 space-y-6">
          <div className="flex items-center gap-2 px-3">
            <Sliders className="w-3.5 h-3.5 text-gray-400" />
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
              Filtros de Análisis
            </p>
          </div>

          {/* Slider Cantidad de Unidades */}
          <div className="px-3">
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-gray-600">Unidades Max.</label>
              <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                {unidadFilter === 5000 ? 'Todos' : `${unidadFilter} un.`}
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="5000"
              step="50"
              value={unidadFilter}
              onChange={(e) => setUnidadFilter(Number(e.target.value))}
              className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-[10px] text-gray-400 mt-1 font-mono">
              <span>0</span>
              <span>5000</span>
            </div>
          </div>

          {/* Rango de Análisis Year selector */}
          <div className="px-3">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              Año de Análisis
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              {['Todos', '2010', '2011', '2012'].map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedAnio(yr)}
                  className={`text-xs font-semibold py-1.5 px-2 rounded-lg border transition-all ${
                    selectedAnio === yr
                      ? 'bg-blue-500 text-white border-blue-500 shadow-sm'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  {yr === 'Todos' ? '2010 - 2012' : yr}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="px-3 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                Previsión Stock AI
              </span>
              <button
                onClick={() => setPrevisionAI(!previsionAI)}
                className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${
                  previsionAI ? 'bg-emerald-500' : 'bg-gray-200'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${
                    previsionAI ? 'translate-x-4.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                Alerta de Rotura
              </span>
              <button
                onClick={() => setAlertaRotura(!alertaRotura)}
                className={`w-10 h-5.5 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${
                  alertaRotura ? 'bg-rose-500' : 'bg-gray-200'
                }`}
              >
                <div
                  className={`w-4.5 h-4.5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${
                    alertaRotura ? 'translate-x-4.5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Footer Actions */}
      <div className="p-4 border-t border-gray-100 bg-gray-50 space-y-2">
        <button
          onClick={onRefresh}
          disabled={isRefreshing}
          className="w-full bg-[#10B981] hover:bg-[#059669] disabled:opacity-75 text-white py-2.5 rounded-lg text-xs font-bold shadow-sm transition-all active:scale-98 flex items-center justify-center gap-2"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>{isRefreshing ? 'Actualizando...' : 'Actualizar Datos'}</span>
        </button>

        <button
          onClick={onExport}
          className="w-full bg-white border border-blue-500 hover:bg-blue-50 text-blue-600 py-2 rounded-lg text-xs font-bold transition-all active:scale-98 flex items-center justify-center gap-2"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Exportar Excel (.xlsx)</span>
        </button>
      </div>
    </aside>
  );
}

// Support simple type typing for compatibility
interface SidebarProps {
  unidadFilter: number;
  setUnidadFilter: (value: number) => void;
  selectedAnio: string;
  setSelectedAnio: (value: string) => void;
  previsionAI: boolean;
  setPrevisionAI: (value: boolean) => void;
  alertaRotura: boolean;
  setAlertaRotura: (value: boolean) => void;
  onRefresh: () => void;
  onExport: () => void;
  isRefreshing: boolean;
}
