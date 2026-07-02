import React, { useState } from 'react';
import { MoreVertical, ChevronRight, BarChart3, PieChart, Activity, TrendingUp } from 'lucide-react';
import { Transaccion } from '../types';

interface ChartsProps {
  filteredTransactions: Transaccion[];
}

export default function ChartsContainer({ filteredTransactions }: ChartsProps) {
  const [hoveredMonth, setHoveredMonth] = useState<{ month: string; val: number; x: number; y: number } | null>(null);

  // Helper: Format CLP
  const formatCLPShort = (val: number) => {
    if (val >= 1000000000) {
      return `$${(val / 1000000000).toFixed(1)}B`;
    }
    if (val >= 1000000) {
      return `$${(val / 1000000).toFixed(1)}M`;
    }
    return `$${Math.round(val / 1000).toLocaleString('es-CL')}K`;
  };

  // ----------------------------------------------------
  // DATA PREPARATION: Line Chart (Monthly Revenues)
  // ----------------------------------------------------
  // We'll map monthly revenues. Let's aggregate sales by month (1 to 12).
  const monthsNames = [
    'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
    'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'
  ];

  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const monthIndex = i + 1;
    const total = filteredTransactions
      .filter((t) => t.mes === monthIndex)
      .reduce((sum, t) => sum + t.total, 0);
    return {
      monthNum: monthIndex,
      monthName: monthsNames[i],
      total: total
    };
  });

  const maxRevenue = Math.max(...monthlyData.map((d) => d.total), 1);

  // SVG Coordinates mapping
  const svgWidth = 600;
  const svgHeight = 160;
  const paddingX = 40;
  const paddingY = 20;

  const points = monthlyData.map((d, index) => {
    const x = paddingX + (index * (svgWidth - 2 * paddingX)) / 11;
    // Invert Y coordinate so 0 is at bottom of SVG
    const y = svgHeight - paddingY - (d.total / maxRevenue) * (svgHeight - 2 * paddingY);
    return { x, y, ...d };
  });

  // Build SVG path string for the line
  let linePath = '';
  let areaPath = '';
  if (points.length > 0) {
    linePath = `M ${points[0].x} ${points[0].y} ` + points.slice(1).map((p) => `L ${p.x} ${p.y}`).join(' ');
    // Closes path to the bottom for shading
    areaPath = `${linePath} L ${points[points.length - 1].x} ${svgHeight - paddingY} L ${points[0].x} ${svgHeight - paddingY} Z`;
  }

  // ----------------------------------------------------
  // DATA PREPARATION: Donut Chart (Region Distribution)
  // ----------------------------------------------------
  // Group by Region
  const regionTotals: { [key: string]: number } = {};
  filteredTransactions.forEach((t) => {
    const reg = t.nombreRegion || 'OTRAS';
    regionTotals[reg] = (regionTotals[reg] || 0) + t.total;
  });

  const totalFilteredSales = Object.values(regionTotals).reduce((sum, v) => sum + v, 0);

  // Mapping long name to short names for visual match with donut legend
  const regionMap: { [key: string]: { label: string; color: string } } = {
    'REGION METROPOLITANA': { label: 'RM', color: '#003b6f' },
    'REGION DEL BIO BIO': { label: 'Bio Bio', color: '#1D528D' },
    'REGION DE VALPARAISO': { label: 'Valpo', color: '#A7C9EB' },
    'REGION DE LA ARAUCANIA': { label: 'Arauca', color: '#e2e2e8' }
  };

  const regionData = Object.entries(regionTotals).map(([name, total]) => {
    const config = regionMap[name] || { label: name.replace('REGION DE ', ''), color: '#94a3b8' };
    const pct = totalFilteredSales > 0 ? (total / totalFilteredSales) * 100 : 0;
    return {
      name: config.label,
      total: total,
      percentage: pct,
      color: config.color
    };
  }).sort((a, b) => b.total - a.total);

  // SVG calculations for Donut segments
  let accumulatedPercent = 0;
  const donutRadius = 40;
  const donutCircumference = 2 * Math.PI * donutRadius;

  const donutSegments = regionData.map((d) => {
    const strokeDashArray = `${(d.percentage / 100) * donutCircumference} ${donutCircumference}`;
    const strokeDashOffset = -((accumulatedPercent / 100) * donutCircumference);
    accumulatedPercent += d.percentage;
    return {
      ...d,
      strokeDashArray,
      strokeDashOffset
    };
  });

  // Top region to display inside the donut
  const leadingRegion = regionData[0]?.name || 'RM';

  // ----------------------------------------------------
  // DATA PREPARATION: Top Categories
  // ----------------------------------------------------
  const categoryTotals: { [key: string]: number } = {};
  filteredTransactions.forEach((t) => {
    const cat = t.nombreTipoProducto || 'OTROS';
    categoryTotals[cat] = (categoryTotals[cat] || 0) + t.total;
  });

  const sortedCategories = Object.entries(categoryTotals)
    .map(([name, total]) => ({ name, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const maxCatTotal = sortedCategories[0]?.total || 1;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Line Chart Card (Ingresos Mensuales) */}
        <div className="lg:col-span-8 bento-card p-6 flex flex-col justify-between h-[380px]">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h4 className="text-sm font-bold text-gray-800 uppercase tracking-tight font-sans">
                Ingresos mensuales
              </h4>
              <p className="text-xs text-gray-500 mt-0.5">
                Análisis histórico de facturación bruta por mes
              </p>
            </div>
            <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 relative mt-2 select-none">
            {/* SVG Plot */}
            <svg className="w-full h-full" viewBox={`0 0 ${svgWidth} ${svgHeight}`} preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.00" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                const y = paddingY + ratio * (svgHeight - 2 * paddingY);
                return (
                  <line
                    key={idx}
                    x1={paddingX}
                    y1={y}
                    x2={svgWidth - paddingX}
                    y2={y}
                    stroke="#f1f5f9"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Shaded Area */}
              {areaPath && (
                <path d={areaPath} fill="url(#chartGradient)" />
              )}

              {/* Curve Line */}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Interactive Dots & Touch Hotspots */}
              {points.map((p, idx) => (
                <g key={idx}>
                  {/* Dot */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="4.5"
                    fill={hoveredMonth?.month === p.monthName ? '#3B82F6' : '#ffffff'}
                    stroke="#3B82F6"
                    strokeWidth="2.5"
                    className="transition-all duration-200"
                  />
                  {/* Outer glow ring on hover */}
                  {hoveredMonth?.month === p.monthName && (
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="9"
                      fill="none"
                      stroke="#3B82F6"
                      strokeWidth="1.5"
                      strokeOpacity="0.3"
                    />
                  )}
                  {/* Invisible touch hotspot */}
                  <circle
                    cx={p.x}
                    cy={p.y}
                    r="15"
                    fill="transparent"
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredMonth({ month: p.monthName, val: p.total, x: p.x, y: p.y })}
                    onMouseLeave={() => setHoveredMonth(null)}
                  />
                </g>
              ))}

              {/* Month Axis Labels */}
              {points.map((p, idx) => (
                <text
                  key={idx}
                  x={p.x}
                  y={svgHeight - 4}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="8.5"
                  fontWeight="600"
                  fontFamily="monospace"
                >
                  {p.monthName}
                </text>
              ))}
            </svg>

            {/* Custom Tooltip */}
            {hoveredMonth && (
              <div 
                className="absolute bg-slate-900 text-white px-2.5 py-1.5 rounded-lg text-[10px] font-medium shadow-md flex flex-col items-center pointer-events-none transition-all"
                style={{
                  left: `${(hoveredMonth.x / svgWidth) * 100}%`,
                  top: `${(hoveredMonth.y / svgHeight) * 100 - 35}%`,
                  transform: 'translateX(-50%)'
                }}
              >
                <span className="font-bold text-slate-300 font-mono">{hoveredMonth.month}</span>
                <span className="font-semibold text-white tracking-wide">{formatCLPShort(hoveredMonth.val)}</span>
              </div>
            )}
          </div>

          {/* Line Chart Footer */}
          <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500 mt-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6] inline-block"></span>
              <span className="font-medium text-gray-600">Ingresos Mensuales</span>
            </div>
            <div className="flex items-center gap-1 font-bold text-blue-600 hover:underline cursor-pointer">
              <span>Desglose por sucursal</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Pie/Donut Chart Card (Participación por Región) */}
        <div className="lg:col-span-4 bento-card p-6 flex flex-col justify-between h-[380px]">
          <div className="mb-2">
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-tight font-sans">
              Participación por región
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">
              Distribución geográfica de ingresos
            </p>
          </div>

          {/* Donut Plot */}
          <div className="flex-1 flex flex-col items-center justify-center py-2 select-none">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
                {donutSegments.map((seg, idx) => (
                  <circle
                    key={idx}
                    cx="50"
                    cy="50"
                    r={donutRadius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="14"
                    strokeDasharray={seg.strokeDashArray}
                    strokeDashoffset={seg.strokeDashOffset}
                    className="transition-all duration-300 animate-pulse-slow"
                  />
                ))}
              </svg>
              <div className="flex flex-col items-center bg-white rounded-full p-4 z-10 shadow-sm border border-gray-100 w-22 h-22 justify-center">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">LÍDER</span>
                <span className="text-sm font-extrabold text-blue-600">{leadingRegion}</span>
              </div>
            </div>

            {/* Region Legend Grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 w-full mt-5">
              {regionData.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: d.color }}></span>
                  <div className="flex flex-col leading-none">
                    <span className="text-xs font-bold text-gray-800">{d.name}</span>
                    <span className="text-[10px] text-gray-400 font-mono font-semibold mt-0.5">{d.percentage.toFixed(1)}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Bar Chart: Top Categorías */}
      <div className="bento-card p-6">
        <div className="flex justify-between items-center mb-5">
          <div>
            <h4 className="text-sm font-bold text-gray-800 uppercase tracking-tight font-sans">
              Top categorías por ingresos
            </h4>
            <p className="text-xs text-gray-500 mt-0.5">
              Desglose de ingresos según tipo de producto tecnológico
            </p>
          </div>
          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-1 rounded-md tracking-wider">
            ANÁLISIS CONSOLIDADO
          </span>
        </div>

        <div className="space-y-4 select-none">
          {sortedCategories.map((cat, i) => {
            const pct = (cat.total / maxCatTotal) * 100;
            return (
              <div key={i} className="group cursor-pointer">
                <div className="flex justify-between items-center text-xs font-semibold mb-1.5">
                  <span className="text-gray-700 font-medium group-hover:text-gray-900 transition-colors uppercase tracking-wide">
                    {cat.name}
                  </span>
                  <span className="text-blue-600 font-bold font-mono">
                    {formatCLPShort(cat.total)}
                  </span>
                </div>
                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-500 h-full rounded-full group-hover:bg-blue-600 transition-all duration-500 ease-out" 
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
