import React, { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Search, Users, MapPin, Tag } from 'lucide-react';
import { Transaccion, ActiveTab } from '../types';

interface SalesTableProps {
  filteredTransactions: Transaccion[];
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedVendor: string;
  setSelectedVendor: (vendor: string) => void;
  allVendors: string[];
}

export default function SalesTable({
  filteredTransactions,
  activeTab,
  setActiveTab,
  selectedVendor,
  setSelectedVendor,
  allVendors
}: SalesTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // CLP formatting helper
  const formatCLP = (val: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(val).replace('CLP', '').trim();
  };

  // 1. DIMENSION 1: DIM_PRODUCTS (Grouped aggregate from transactions)
  const dimProductos = useMemo(() => {
    const productsMap: { [key: string]: { proveedor: string; precioSum: number; count: number; totalSales: number } } = {};
    filteredTransactions.forEach((t) => {
      const p = t.nombreTipoProducto;
      if (!productsMap[p]) {
        productsMap[p] = { proveedor: t.nombreProveedor, precioSum: 0, count: 0, totalSales: 0 };
      }
      productsMap[p].precioSum += t.precio;
      productsMap[p].count += 1;
      productsMap[p].totalSales += t.total;
    });

    return Object.entries(productsMap).map(([p, data]) => ({
      categoria: p,
      proveedor: data.proveedor,
      precioPromedio: data.precioSum / data.count,
      totalVendido: data.totalSales,
      transacciones: data.count
    })).sort((a, b) => b.totalVendido - a.totalVendido);
  }, [filteredTransactions]);

  // 2. DIMENSION 2: DIM_SUCURSALES (Grouped aggregate from transactions)
  const dimSucursales = useMemo(() => {
    const branchMap: { [key: string]: { ciudad: string; region: string; totalSales: number; count: number } } = {};
    filteredTransactions.forEach((t) => {
      const s = t.nombreSucursal;
      if (!branchMap[s]) {
        branchMap[s] = { ciudad: t.nombreCiudad, region: t.nombreRegion, totalSales: 0, count: 0 };
      }
      branchMap[s].totalSales += t.total;
      branchMap[s].count += 1;
    });

    return Object.entries(branchMap).map(([s, data]) => ({
      sucursal: s,
      ciudad: data.ciudad,
      region: data.region,
      totalFacturado: data.totalSales,
      transacciones: data.count
    })).sort((a, b) => b.totalFacturado - a.totalFacturado);
  }, [filteredTransactions]);

  // 3. DIMENSION 3: DIM_CLIENTES (Representing Employees / Vendors aggregate for client stats)
  const dimClientes = useMemo(() => {
    const vendorMap: { [key: string]: { totalSales: number; count: number; uVendidas: number } } = {};
    filteredTransactions.forEach((t) => {
      const v = t.vendedor;
      if (!vendorMap[v]) {
        vendorMap[v] = { totalSales: 0, count: 0, uVendidas: 0 };
      }
      vendorMap[v].totalSales += t.total;
      vendorMap[v].count += 1;
      vendorMap[v].uVendidas += t.cantidad;
    });

    return Object.entries(vendorMap).map(([v, data]) => ({
      vendedor: v,
      totalVendido: data.totalSales,
      cantidadVentas: data.count,
      unidadesMovidas: data.uVendidas
    })).sort((a, b) => b.totalVendido - a.totalVendido);
  }, [filteredTransactions]);

  // Active items list based on current active tab
  const activeItems = useMemo(() => {
    switch (activeTab) {
      case 'Fact_Ventas':
        return filteredTransactions;
      case 'Dim_Productos':
        return dimProductos;
      case 'Dim_Sucursales':
        return dimSucursales;
      case 'Dim_Clientes':
        return dimClientes;
    }
  }, [activeTab, filteredTransactions, dimProductos, dimSucursales, dimClientes]);

  // Pagination bounds
  const totalItems = activeItems.length;
  const totalPages = Math.max(Math.ceil(totalItems / itemsPerPage), 1);
  const paginatedItems = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return activeItems.slice(startIdx, startIdx + itemsPerPage);
  }, [activeItems, currentPage, itemsPerPage]);

  // Reset page to 1 when changing tabs
  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    setCurrentPage(1);
  };

  return (
    <div className="bento-card overflow-hidden select-none flex flex-col justify-between">
      {/* Table Action Header */}
      <div className="bg-white px-6 py-2 border-b border-gray-100 flex flex-wrap justify-between items-center gap-4">
        {/* Schema tabs */}
        <div className="flex gap-6">
          {[
            { id: 'Fact_Ventas', label: 'Fact_Ventas' },
            { id: 'Dim_Productos', label: 'Dim_Productos' },
            { id: 'Dim_Sucursales', label: 'Dim_Sucursales' },
            { id: 'Dim_Clientes', label: 'Dim_Vendedores' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id as ActiveTab)}
              className={`py-3 text-xs font-bold uppercase tracking-wider transition-all border-b-2 -mb-[9px] ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Vendor Dropdown */}
        <div className="flex gap-2 items-center text-xs py-2">
          <span className="text-gray-500 font-semibold">Filtrar por vendedor:</span>
          <select
            value={selectedVendor}
            onChange={(e) => {
              setSelectedVendor(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-200 bg-white py-1.5 px-3 font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
          >
            <option value="Todos">Todos los vendedores</option>
            {allVendors.map((vendor, idx) => (
              <option key={idx} value={vendor}>{vendor}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Responsive Table Body */}
      <div className="overflow-x-auto min-h-[360px]">
        {totalItems === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-gray-400">
            <Search className="w-10 h-10 stroke-[1.5] mb-2" />
            <p className="text-sm font-medium">No se encontraron registros con los filtros actuales.</p>
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                {activeTab === 'Fact_Ventas' && (
                  <>
                    <th className="px-6 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">FECHA</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">CATEGORÍA</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">SUCURSAL</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">PRECIO UNIT.</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">CANT.</th>
                    <th className="px-6 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono text-right">TOTAL ($)</th>
                  </>
                )}
                {activeTab === 'Dim_Productos' && (
                  <>
                    <th className="px-6 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">CATEGORÍA</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">PROVEEDOR LÍDER</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono text-right font-sans">P. PROM. ($)</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono text-center">VENTAS COUNT</th>
                    <th className="px-6 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono text-right">FACTURADO ($)</th>
                  </>
                )}
                {activeTab === 'Dim_Sucursales' && (
                  <>
                    <th className="px-6 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">SUCURSAL</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">CIUDAD</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">REGIIÓN</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono text-center">OPERACIONES</th>
                    <th className="px-6 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono text-right">F. TOTAL ($)</th>
                  </>
                )}
                {activeTab === 'Dim_Clientes' && (
                  <>
                    <th className="px-6 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">VENDEDOR / OPERADOR</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono text-center">N° TRANSACCIONES</th>
                    <th className="px-4 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono text-center">UNIDADES VENDIDAS</th>
                    <th className="px-6 py-3.5 text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono text-right">FACTURADO TOTAL ($)</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs text-gray-700 font-sans font-medium">
              {activeTab === 'Fact_Ventas' && (paginatedItems as Transaccion[]).map((item, idx) => (
                <tr key={idx} className="hover:bg-blue-50/30 transition-colors h-12">
                  <td className="px-6 py-3.5 text-gray-800 font-mono font-semibold">{item.fechaVenta}</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-gray-100 text-[10px] font-bold text-gray-700">
                      <Tag className="w-2.5 h-2.5 text-gray-400" />
                      {item.nombreTipoProducto}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-gray-500 font-semibold">{item.nombreSucursal}</td>
                  <td className="px-4 py-3.5 text-gray-600 font-mono font-semibold">{formatCLP(item.precio)}</td>
                  <td className="px-4 py-3.5 text-gray-600 font-mono font-semibold">{item.cantidad.toFixed(1)}</td>
                  <td className="px-6 py-3.5 text-right font-bold text-gray-900 font-mono">{formatCLP(item.total)}</td>
                </tr>
              ))}

              {activeTab === 'Dim_Productos' && (paginatedItems as any[]).map((item, idx) => (
                <tr key={idx} className="hover:bg-blue-50/30 transition-colors h-12">
                  <td className="px-6 py-3.5 font-bold text-gray-800 uppercase">{item.categoria}</td>
                  <td className="px-4 py-3.5 text-gray-500 font-semibold">{item.proveedor}</td>
                  <td className="px-4 py-3.5 text-right font-mono font-semibold">{formatCLP(item.precioPromedio)}</td>
                  <td className="px-4 py-3.5 text-center font-mono font-semibold">{item.transacciones}</td>
                  <td className="px-6 py-3.5 text-right font-bold text-blue-600 font-mono">{formatCLP(item.totalVendido)}</td>
                </tr>
              ))}

              {activeTab === 'Dim_Sucursales' && (paginatedItems as any[]).map((item, idx) => (
                <tr key={idx} className="hover:bg-blue-50/30 transition-colors h-12">
                  <td className="px-6 py-3.5 font-bold text-gray-800 flex items-center gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-blue-500" />
                    {item.sucursal}
                  </td>
                  <td className="px-4 py-3.5 text-gray-500 font-semibold">{item.ciudad}</td>
                  <td className="px-4 py-3.5 text-gray-400 text-[10px] font-bold uppercase tracking-wider">{item.region}</td>
                  <td className="px-4 py-3.5 text-center font-mono font-semibold">{item.transacciones}</td>
                  <td className="px-6 py-3.5 text-right font-bold text-blue-600 font-mono">{formatCLP(item.totalFacturado)}</td>
                </tr>
              ))}

              {activeTab === 'Dim_Clientes' && (paginatedItems as any[]).map((item, idx) => (
                <tr key={idx} className="hover:bg-blue-50/30 transition-colors h-12">
                  <td className="px-6 py-3.5 font-bold text-gray-800 flex items-center gap-1.5 mt-1">
                    <Users className="w-3.5 h-3.5 text-emerald-500" />
                    {item.vendedor}
                  </td>
                  <td className="px-4 py-3.5 text-center font-mono font-semibold">{item.cantidadVentas}</td>
                  <td className="px-4 py-3.5 text-center font-mono font-semibold">{item.unidadesMovidas}</td>
                  <td className="px-6 py-3.5 text-right font-bold text-blue-600 font-mono">{formatCLP(item.totalVendido)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Table Pagination Footer */}
      <div className="bg-gray-50/70 px-6 py-4 flex flex-wrap justify-between items-center text-xs text-gray-500 border-t border-gray-100 gap-4">
        <span className="font-semibold text-gray-500 font-sans">
          Mostrando {totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} a {Math.min(currentPage * itemsPerPage, totalItems)} de {totalItems} registros
        </span>

        {totalPages > 1 && (
          <div className="flex gap-1.5 items-center">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:bg-gray-50 hover:text-gray-900 transition-colors disabled:opacity-50 disabled:hover:bg-white"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => {
              const pNum = i + 1;
              return (
                <button
                  key={pNum}
                  onClick={() => setCurrentPage(pNum)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold transition-all ${
                    currentPage === pNum
                      ? 'bg-[#003b6f] text-white shadow-sm'
                      : 'border border-gray-200 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {pNum}
                </button>
              );
            })}

            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="w-8 h-8 flex items-center justify-center rounded-lg border border-gray-200 bg-white hover:bg-gray-50 hover:text-gray-900 transition-colors disabled:opacity-50 disabled:hover:bg-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
