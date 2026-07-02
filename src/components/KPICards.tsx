import React from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Receipt, 
  Percent, 
  CheckCircle, 
  Layers
} from 'lucide-react';

interface KPICardProps {
  title: string;
  value: string;
  subValue: string;
  isPositive: boolean;
  percentageText: string;
  icon: React.ReactNode;
}

export default function KPICards({
  totalSales,
  totalTransactions,
  avgTicket,
  activeProducts
}: {
  totalSales: number;
  totalTransactions: number;
  avgTicket: number;
  activeProducts: number;
}) {
  // Format helpers
  const formatCLP = (val: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0
    }).format(val);
  };

  const formatSalesShort = (val: number) => {
    if (val >= 1000000000) {
      return `$${(val / 1000000000).toFixed(1)}B`;
    }
    if (val >= 1000000) {
      return `$${(val / 1000000).toFixed(1)}M`;
    }
    return formatCLP(val);
  };

  const formatTicketShort = (val: number) => {
    if (val >= 1000000) {
      return `$${(val / 1000000).toFixed(1)}M`;
    }
    return formatCLP(val);
  };

  const cards = [
    {
      title: 'INGRESO TOTAL',
      value: formatSalesShort(totalSales),
      percentageText: '+12.4%',
      isPositive: true,
      subValue: 'vs periodo anterior',
      icon: <DollarSign className="w-5 h-5" />,
      colorClass: 'bg-emerald-500/10 text-emerald-600',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-100'
    },
    {
      title: 'TRANSACCIONES',
      value: new Intl.NumberFormat('es-CL').format(Math.round(totalTransactions)),
      percentageText: '+8.2%',
      isPositive: true,
      subValue: 'vs periodo anterior',
      icon: <Receipt className="w-5 h-5" />,
      colorClass: 'bg-blue-500/10 text-[#003b6f]',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-100'
    },
    {
      title: 'TICKET PROMEDIO',
      value: formatTicketShort(avgTicket),
      percentageText: '-1.5%',
      isPositive: false,
      subValue: 'estacionalidad',
      icon: <Layers className="w-5 h-5" />,
      colorClass: 'bg-amber-500/10 text-amber-600',
      badgeClass: 'bg-red-50 text-red-700 border-red-100'
    },
    {
      title: 'PRODUCTOS ACTIVOS',
      value: activeProducts.toString(),
      percentageText: '100%',
      isPositive: true,
      subValue: 'Stock verificado hoy',
      icon: <CheckCircle className="w-5 h-5" />,
      colorClass: 'bg-purple-500/10 text-purple-600',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      showVerifyIcon: true
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <div 
          key={i} 
          className="bento-card p-5 flex flex-col justify-between h-32 group relative overflow-hidden"
        >
          {/* Subtle Accent Stripe on the Left for the Active Visual Rhythm */}
          <div className={`absolute left-0 top-0 bottom-0 w-1 ${
            card.title.includes('INGRESO') ? 'bg-blue-500' : 
            card.title.includes('TRANSACCIONES') ? 'bg-emerald-500' :
            card.title.includes('TICKET') ? 'bg-amber-500' : 'bg-purple-500'
          }`} />

          <div className="flex justify-between items-start pl-1">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block font-mono">
                {card.title}
              </span>
              <h3 className="kpi-val font-extrabold text-gray-900 group-hover:text-blue-600 transition-colors leading-none tracking-tight">
                {card.value}
              </h3>
            </div>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${card.colorClass} shadow-sm group-hover:scale-105 transition-transform shrink-0`}>
              {card.icon}
            </div>
          </div>

          <div className="flex items-center gap-1.5 mt-2 pl-1">
            {!card.showVerifyIcon ? (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 border ${
                card.isPositive 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                  : 'bg-rose-50 text-rose-700 border-rose-100'
              }`}>
                {card.isPositive ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                {card.percentageText}
              </span>
            ) : (
              <span className="text-emerald-600 flex items-center gap-0.5 text-[10px] font-bold">
                <CheckCircle className="w-3.5 h-3.5 fill-emerald-50 shrink-0" />
              </span>
            )}
            <span className="text-[10px] text-gray-500 font-medium font-sans">
              {card.subValue}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
