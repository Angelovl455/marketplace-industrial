/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Product } from "../types";
import { Scale, Package, Layers, Info, Plus, ChevronRight } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  cartQuantity: number;
  key?: string | number;
}

export default function ProductCard({ product, onAddToCart, cartQuantity }: ProductCardProps) {
  const stockPercentage = (product.stock / product.maxStock) * 100;
  
  // Custom badges/alarms based on real-time stocks
  let stockBadgeColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  let stockLabel = "En Stock Altamente Disponible";
  
  if (product.stock === 0) {
    stockBadgeColor = "bg-rose-550/10 text-rose-400 border-rose-500/20 animate-pulse";
    stockLabel = "Agotado Temporalmente";
  } else if (product.stock < 50) {
    stockBadgeColor = "bg-orange-550/10 text-orange-400 border-orange-500/20 animate-pulse";
    stockLabel = "Stock Crítico / Carga Limitada";
  } else if (product.stock < 200) {
    stockBadgeColor = "bg-blue-500/10 text-blue-400 border-blue-500/20";
    stockLabel = "Stock Moderado";
  }

  return (
    <div className="group relative border border-slate-800 rounded-lg bg-slate-900 shadow-sm hover:border-orange-500 transition-all duration-300 flex flex-col h-full overflow-hidden text-slate-200">
      {/* Category Ribbon */}
      <div className="px-4 py-2 flex justify-between items-center bg-slate-950/60 border-b border-slate-800/80">
        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-semibold text-xs">
          {product.category}
        </span>
        <span className="text-[9px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
          SKU: {product.sku}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Title */}
          <h3 className="font-display font-semibold text-white text-sm leading-snug mb-2 group-hover:text-orange-500 transition-colors">
            {product.name}
          </h3>
          
          {/* Description */}
          <p className="text-[11px] text-slate-400 line-clamp-2 mb-4 leading-relaxed">
            {product.description}
          </p>

          {/* Metric Badges Grid */}
          <div className="grid grid-cols-2 gap-2 mb-4 border-t border-b border-slate-800 py-2.5 bg-slate-950/30 rounded px-2">
            <div className="flex items-center gap-1.5 text-slate-300">
              <Scale size={12} className="text-slate-500 shrink-0" />
              <div className="text-[11px] leading-tight">
                <span className="block text-[8px] font-mono uppercase text-slate-500">Peso Unitario</span>
                <span className="font-semibold font-mono text-slate-200">{product.weightPerUnit >= 1000 ? `${(product.weightPerUnit / 1000).toFixed(1)} t` : `${product.weightPerUnit} kg`}</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-slate-300">
              <Layers size={12} className="text-slate-500 shrink-0" />
              <div className="text-[11px] leading-tight">
                <span className="block text-[8px] font-mono uppercase text-slate-500">Volumen</span>
                <span className="font-semibold font-mono text-slate-200">{product.volumePerUnit} m³</span>
              </div>
            </div>
          </div>
        </div>

        <div>
          {/* Price & Unit Block */}
          <div className="flex items-baseline justify-between mb-3">
            <div>
              <span className="text-[10px] text-slate-500 font-mono">Precio x {product.unit.slice(0, -1)}</span>
              <div className="flex items-baseline gap-1 text-white">
                <span className="text-base font-bold font-mono text-white">${product.price.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                <span className="text-[10px] font-medium text-slate-400">USD</span>
              </div>
            </div>
            
            {/* Added count indicator */}
            {cartQuantity > 0 && (
              <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 text-[10px] font-bold font-mono px-2 py-0.5 rounded animate-pulse">
                {cartQuantity} en obra
              </span>
            )}
          </div>

          {/* Real-Time Stock Bar */}
          <div className="mb-4">
            <div className="flex justify-between items-center text-[10px] font-mono mb-1">
              <span className={`inline-flex items-center gap-1 font-semibold px-2 py-0.5 border rounded text-[9px] ${stockBadgeColor}`}>
                <span className="h-1 w-1 rounded-full bg-current"></span>
                {stockLabel}
              </span>
              <span className="text-slate-400 font-semibold font-mono">{product.stock} / {product.maxStock} {product.unit}</span>
            </div>
            <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  product.stock === 0
                    ? "bg-rose-500"
                    : product.stock < 50
                    ? "bg-orange-500 animate-pulse"
                    : stockPercentage > 75
                    ? "bg-emerald-500"
                    : "bg-blue-500"
                }`}
                style={{ width: `${Math.max(2, Math.min(100, stockPercentage))}%` }}
              ></div>
            </div>
          </div>

          {/* Add Action Button */}
          <button
            onClick={() => onAddToCart(product)}
            disabled={product.stock === 0}
            className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded font-bold uppercase tracking-wider text-[10px] border transition-all duration-200 ${
              product.stock === 0
                ? "bg-slate-900 text-slate-600 border-slate-800 cursor-not-allowed"
                : "bg-orange-600 text-white border-orange-600 hover:bg-orange-500 hover:scale-[1.01] active:scale-98 shadow-sm cursor-pointer"
            }`}
          >
            {product.stock === 0 ? (
              <span>Temporalmente Agotado</span>
            ) : (
              <>
                <Plus size={12} strokeWidth={3} />
                <span>Planificar En Obra</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
