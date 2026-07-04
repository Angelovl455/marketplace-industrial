/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Product } from "../types";
import { Hammer, RefreshCw, AlertTriangle, BatteryMedium, TrendingUp, Sparkles } from "lucide-react";

interface InventoryBoardProps {
  products: Product[];
  onRestock: (productId: string, amount: number) => Promise<void>;
  isUpdating: string | null;
}

export default function InventoryBoard({ products, onRestock, isUpdating }: InventoryBoardProps) {
  const [restockAmounts, setRestockAmounts] = useState<{ [key: string]: number }>({});

  const handleSliderChange = (productId: string, val: number) => {
    setRestockAmounts(prev => ({ ...prev, [productId]: val }));
  };

  const getRestockVal = (productId: string) => {
    return restockAmounts[productId] !== undefined ? restockAmounts[productId] : 100;
  };

  // Compute key stats for dashboard header
  const totalSku = products.length;
  const lowStockSkus = products.filter(p => p.stock < 50).length;
  const criticalStockSkus = products.filter(p => p.stock === 0).length;
  const averageCapacity = Math.round(products.reduce((acc, p) => acc + (p.stock / p.maxStock), 0) / totalSku * 100);

  return (
    <div className="bg-slate-900 text-slate-200 rounded-lg border border-slate-800 shadow-xl overflow-hidden p-6">
      {/* Header Metric blocks */}
      <h2 className="font-display text-base font-bold text-white mb-1 flex items-center gap-2">
        <Hammer className="text-orange-500 animate-spin-pulse" size={16} />
        Gestión de Inventario Industrial Real-Time
      </h2>
      <p className="text-xs text-slate-400 mb-6 font-mono">
        Monitoreo automatizado de furgones y silos de acopio. Las deducciones de stock de los compradores se registran de inmediato.
      </p>

      {/* Grid summarizing stock metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-950 border border-slate-800 rounded p-3">
          <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block mb-1">SKUs Monitoreados</span>
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-bold font-mono tracking-tight text-white">{totalSku}</span>
            <span className="text-[10px] text-slate-500 font-mono">Suministros</span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded p-3">
          <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block mb-1">Capacidad Promedio</span>
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className={`text-xl font-bold tracking-tight ${averageCapacity < 30 ? 'text-orange-400' : 'text-emerald-450'}`}>{averageCapacity}%</span>
            <BatteryMedium size={14} className={averageCapacity < 30 ? 'text-orange-400' : 'text-emerald-400'} />
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded p-3">
          <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block mb-1">Crítico / Agotado</span>
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className={`text-xl font-bold tracking-tight ${criticalStockSkus > 0 ? "text-rose-500" : "text-slate-400"}`}>{criticalStockSkus} SKUs</span>
            {criticalStockSkus > 0 && <AlertTriangle size={13} className="text-rose-500 animate-bounce" />}
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded p-3">
          <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block mb-1">Stock Bajo (&lt;50)</span>
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className={`text-xl font-bold tracking-tight ${lowStockSkus > 0 ? "text-orange-400" : "text-slate-400"}`}>{lowStockSkus} SKUs</span>
            {lowStockSkus > 0 && <TrendingUp size={13} className="text-orange-400 animate-pulse" />}
          </div>
        </div>
      </div>

      {/* Main product levels list */}
      <div className="space-y-4">
        <div className="text-[10px] font-mono uppercase text-slate-550 border-b border-slate-800 pb-2 grid grid-cols-12 gap-2 font-semibold">
          <div className="col-span-4">Insumo Estructural</div>
          <div className="col-span-4 text-center text-slate-400">Nivel del Patio Central / Capacidad</div>
          <div className="col-span-4 text-right">Reposición Automatizada de Planta</div>
        </div>

        {products.map((product) => {
          const isLow = product.stock < 50;
          const isZero = product.stock === 0;
          const currentAmount = getRestockVal(product.id);
          const capacityRatio = (product.stock / product.maxStock) * 100;

          return (
            <div
              key={product.id}
              className={`grid grid-cols-12 gap-2 items-center p-3 rounded border transition-all duration-200 ${
                isZero
                  ? "bg-rose-950/25 border-rose-900/40"
                  : isLow
                  ? "bg-orange-950/20 border-orange-900/40"
                  : "bg-slate-950/50 border-slate-800/80"
              }`}
            >
              {/* Product SKU and Name */}
              <div className="col-span-4 pr-2">
                <div className="font-semibold text-xs text-white max-w-full truncate">{product.name}</div>
                <div className="text-[9px] font-mono text-slate-500 mt-0.5 flex items-center gap-1.5">
                  <span>SKU: {product.sku}</span>
                  <span>•</span>
                  <span>U: {product.unit}</span>
                </div>
              </div>

              {/* Progress bar visualizer */}
              <div className="col-span-4 px-2">
                <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                  <span className={`font-semibold ${isZero ? "text-rose-400" : isLow ? "text-orange-400" : "text-emerald-400"}`}>
                    {isZero ? "Agotado (0%)" : isLow ? "Alarma Stock Bajo" : `${capacityRatio.toFixed(0)}% Capacidad`}
                  </span>
                  <span className="text-slate-400 font-semibold font-mono">{product.stock} / {product.maxStock}</span>
                </div>
                <div className="w-full bg-slate-900 h-2 rounded overflow-hidden border border-slate-800">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${
                      isZero
                        ? "bg-rose-600"
                        : isLow
                        ? "bg-orange-500"
                        : "bg-gradient-to-r from-emerald-500 to-emerald-400"
                    }`}
                    style={{ width: `${Math.max(2, capacityRatio)}%` }}
                  ></div>
                </div>
              </div>

              {/* Action Slide/Repose area */}
              <div className="col-span-4 flex items-center justify-end gap-3 pl-2">
                <div className="flex-1 max-w-[120px] hidden sm:block">
                  <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 mb-0.5">
                    <span>Insumo a cargar</span>
                    <span className="font-bold text-orange-400">+{currentAmount}</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="500"
                    step="50"
                    value={currentAmount}
                    onChange={(e) => handleSliderChange(product.id, parseInt(e.target.value))}
                    disabled={product.stock >= product.maxStock}
                    className="w-full accent-orange-500 h-1 rounded cursor-pointer bg-slate-800"
                  />
                </div>

                <button
                  onClick={() => onRestock(product.id, currentAmount)}
                  disabled={isUpdating === product.id || product.stock >= product.maxStock}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-semibold font-mono tracking-tight transition-all duration-250 border ${
                    product.stock >= product.maxStock
                      ? "bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed"
                      : "bg-orange-600 text-white border-orange-500/20 hover:bg-orange-550 cursor-pointer shadow-sm active:scale-98"
                  }`}
                >
                  {isUpdating === product.id ? (
                    <RefreshCw size={12} className="animate-spin text-white" />
                  ) : (
                    <Sparkles size={11} className="text-orange-300" />
                  )}
                  <span>Reabastecer</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
