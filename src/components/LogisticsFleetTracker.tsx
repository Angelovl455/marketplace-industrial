/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Order, OrderStatus, VehicleType, LogisticsLog } from "../types";
import { Truck, CheckCircle2, Navigation, MapPin, Clock, Calendar, RefreshCw, Layers, ShieldCheck, Gauge } from "lucide-react";

interface FleetSummary {
  totalTonsShipped: number;
  activeVehiclesInTransit: number;
  totalOrders: number;
  activeFleetUsage: {
    [key: string]: number;
  };
}

interface LogisticsFleetTrackerProps {
  orders: Order[];
  onAdvanceOrder: (orderId: string) => Promise<void>;
  onRefresh: () => void;
}

export default function LogisticsFleetTracker({ orders, onAdvanceOrder, onRefresh }: LogisticsFleetTrackerProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [logs, setLogs] = useState<LogisticsLog[]>([]);
  const [fleetSummary, setFleetSummary] = useState<FleetSummary>({
    totalTonsShipped: 8.1,
    activeVehiclesInTransit: 1,
    totalOrders: 1,
    activeFleetUsage: {
      [VehicleType.LIGHT_VAN]: 0,
      [VehicleType.RIGID_TRUCK]: 0,
      [VehicleType.FLATBED_TRUCK]: 1,
      [VehicleType.HEAVY_TRAILER]: 0
    }
  });
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);

  const selectedOrder = orders.find(o => o.id === selectedOrderId) || orders[0];

  // Set default selection to first order if available
  useEffect(() => {
    if (orders.length > 0 && !selectedOrderId) {
      setSelectedOrderId(orders[0].id);
    }
  }, [orders, selectedOrderId]);

  // Fetch metrics and logs
  const fetchLogsAndMetrics = async () => {
    if (!selectedOrder) return;
    setIsLoadingLogs(true);
    try {
      // Fetch logs
      const logRes = await fetch(`/api/orders/${selectedOrder.id}/logs`);
      if (logRes.ok) {
        const logData = await logRes.json();
        setLogs(logData);
      }
      
      // Fetch logistics stats
      const metricsRes = await fetch("/api/logistics/summary");
      if (metricsRes.ok) {
        const metricsData = await metricsRes.json();
        setFleetSummary(metricsData);
      }
    } catch (e) {
      console.error("Error fetching logs or stats in tracker", e);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  useEffect(() => {
    fetchLogsAndMetrics();
    
    // Auto refresh logs every 8 seconds for a lively feel in real-time tracking
    const interval = setInterval(() => {
      fetchLogsAndMetrics();
    }, 8000);
    
    return () => clearInterval(interval);
  }, [selectedOrderId, selectedOrder?.id]);

  const handleAdvanceState = async (orderId: string) => {
    await onAdvanceOrder(orderId);
    // Refresh instantly
    setTimeout(() => {
      fetchLogsAndMetrics();
    }, 400);
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return <span className="bg-sky-400/10 text-sky-450 border border-sky-450/25 px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase">Pendiente Pago</span>;
      case OrderStatus.DISPATCHED:
        return <span className="bg-orange-500/10 text-orange-400 border border-orange-500/25 px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase animate-pulse">Cargando Planta</span>;
      case OrderStatus.IN_TRANSIT:
        return <span className="bg-indigo-400/10 text-indigo-400 border border-indigo-400/25 px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase">Tránsito Nacional</span>;
      case OrderStatus.DELIVERED:
        return <span className="bg-emerald-400/10 text-emerald-450 border border-emerald-450/25 px-2 py-0.5 rounded text-[10px] font-bold font-mono uppercase">En Obra</span>;
    }
  };

  const getVehicleLabel = (v: VehicleType): string => {
    switch (v) {
      case VehicleType.LIGHT_VAN: return "Furgoneta Ligera";
      case VehicleType.RIGID_TRUCK: return "Camión de Carga Rígido";
      case VehicleType.FLATBED_TRUCK: return "Plataforma Pesada (10t)";
      case VehicleType.HEAVY_TRAILER: return "Tractocamión Semirremolque";
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-sm p-5 md:p-6 text-slate-100">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 border-b border-slate-800 pb-4 mb-6">
        <div>
          <h2 className="font-display text-base font-bold tracking-tight text-white flex items-center gap-2">
            <Truck className="text-orange-500 shrink-0" size={18} />
            Coordinador de Flotas &amp; Flete Satelital
          </h2>
          <p className="text-xs text-slate-400 font-mono">
            Ruta satelital en tiempo real para despachos de flete nacional.
          </p>
        </div>
        <button
          onClick={() => {
            onRefresh();
            fetchLogsAndMetrics();
          }}
          className="bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 text-xs px-3 py-1.5 rounded flex items-center justify-center gap-1.5 font-mono font-medium shadow"
        >
          <RefreshCw size={11} className="text-slate-550" />
          <span>Sincronizar Satélite</span>
        </button>
      </div>

      {/* Fleet Overview Telemetry Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-slate-950 border border-slate-800 rounded p-3">
          <span className="text-[9px] font-mono uppercase text-slate-500 block mb-0.5">Tons Totales Despachadas</span>
          <div className="font-mono font-bold text-lg text-white">
            {fleetSummary.totalTonsShipped.toLocaleString('es-ES', { maximumFractionDigits: 2 })} t
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded p-3">
          <span className="text-[9px] font-mono uppercase text-slate-500 block mb-0.5">Unidades Activas en Ruta</span>
          <div className="font-mono font-bold text-lg text-orange-400 flex items-center gap-1.5 ">
            <span>{fleetSummary.activeVehiclesInTransit} camiones</span>
            <span className="h-2 w-2 rounded bg-orange-500 animate-ping"></span>
          </div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded p-3">
          <span className="text-[9px] font-mono uppercase text-slate-500 block mb-0.5">Demanda Recibida ERP</span>
          <div className="font-mono font-bold text-lg text-white">{fleetSummary.totalOrders} Despachos</div>
        </div>

        <div className="bg-slate-950 border border-slate-800 rounded p-3">
          <span className="text-[9px] font-mono uppercase text-slate-500 block mb-0.5">Automotores en Servicio</span>
          <div className="text-[10px] text-slate-400 font-mono mt-1 leading-none">
            Plataforma: {fleetSummary.activeFleetUsage[VehicleType.FLATBED_TRUCK] || 0} • Semirrem: {fleetSummary.activeFleetUsage[VehicleType.HEAVY_TRAILER] || 0}
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="text-center p-12 border border-dashed border-slate-800 bg-slate-950 text-slate-500 rounded text-xs leading-relaxed font-mono">
          No hay fletes despachados actualmente. Realice una orden o simule una transacción con pasarela integrada en la pestaña Tienda Obra.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left panel: Orders list */}
          <div className="lg:col-span-5 space-y-3 max-h-[460px] overflow-y-auto pr-1">
            <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500 mb-1">Guías de Expedición Logística</span>
            {orders.map((o) => {
              const isSelected = o.id === selectedOrderId;
              return (
                <div
                  key={o.id}
                  onClick={() => setSelectedOrderId(o.id)}
                  className={`p-3.5 rounded border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-slate-950 text-white border-slate-750 shadow"
                      : "bg-slate-950/40 text-slate-350 border-slate-800/85 hover:bg-slate-900"
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-mono text-xs font-bold tracking-tight block text-white">
                        ID: #{o.id.slice(0, 8).toUpperCase()}
                      </span>
                      <span className={`text-[9px] font-mono ${isSelected ? 'text-slate-400' : 'text-slate-500'}`}>
                        {o.createdAt}
                      </span>
                    </div>
                    {getStatusBadge(o.status)}
                  </div>

                  <div className="text-xs space-y-1">
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Destino:</span>
                      <span className="font-bold text-white uppercase">{o.address.city}</span>
                    </div>
                    <div className="flex justify-between font-mono">
                      <span className="text-slate-500">Masa neta:</span>
                      <span className="font-bold text-slate-300">{(o.totalWeight / 1000).toFixed(2)} t ({o.totalVolume.toFixed(1)} m³)</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right panel: Active selected shipping details, GPS routing, and Timeline logs */}
          <div className="lg:col-span-7 space-y-5">
            {selectedOrder && (
              <>
                {/* Visual Tracking map flow widget */}
                <div className="bg-slate-950 p-4 rounded border border-slate-800 space-y-4 shadow-xl">
                  <div className="flex justify-between items-center border-b border-slate-850 pb-3 mb-1">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-slate-500">Guía de Tránsito</span>
                      <h4 className="font-bold text-xs text-orange-400 font-mono flex items-center gap-1">
                        {selectedOrder.trackingNumber}
                      </h4>
                    </div>
                    
                    {/* Demo fast-forward trigger */}
                    {selectedOrder.status !== OrderStatus.DELIVERED && (
                      <button
                        onClick={() => handleAdvanceState(selectedOrder.id)}
                        className="bg-orange-600 hover:bg-orange-500 text-white px-3 py-1 rounded text-[11px] font-bold font-mono transition-colors flex items-center gap-1 shadow border border-orange-550/25 cursor-pointer"
                      >
                        <Navigation size={11} className="animate-pulse" />
                        <span>Acelerar Ruta</span>
                      </button>
                    )}
                  </div>

                  {/* Route progress visual path bar */}
                  <div className="relative pt-6 pb-2 px-1">
                    {/* Progress Track Line */}
                    <div className="absolute top-[35px] left-3 right-3 h-1 bg-slate-800 rounded-full">
                      <div
                        className="h-full bg-gradient-to-r from-orange-500 to-emerald-500 rounded-full transition-all duration-500"
                        style={{
                          width:
                            selectedOrder.status === OrderStatus.PENDING
                              ? "10%"
                              : selectedOrder.status === OrderStatus.DISPATCHED
                              ? "40%"
                              : selectedOrder.status === OrderStatus.IN_TRANSIT
                              ? "75%"
                              : "100%"
                        }}
                      ></div>
                    </div>

                    {/* Checkpoints node coordinates */}
                    <div className="relative flex justify-between z-10 text-[10px] font-semibold text-slate-400">
                      
                      {/* Received */}
                      <div className="flex flex-col items-center">
                        <div className={`h-6 w-6 rounded flex items-center justify-center border font-mono font-bold text-[10px] ${
                          selectedOrder.status !== OrderStatus.PENDING ? "bg-emerald-500 text-white border-emerald-500" : "bg-slate-900 text-white border-slate-800"
                        }`}>
                          ✓
                        </div>
                        <span className="mt-2 text-[9px] text-center max-w-[50px] leading-tight font-mono text-slate-500">Inicio</span>
                      </div>

                      {/* Dispatched */}
                      <div className="flex flex-col items-center">
                        <div className={`h-6 w-6 rounded flex items-center justify-center border font-mono font-bold text-[10px] ${
                          (selectedOrder.status === OrderStatus.IN_TRANSIT || selectedOrder.status === OrderStatus.DELIVERED)
                            ? "bg-emerald-500 text-white border-emerald-500"
                            : selectedOrder.status === OrderStatus.DISPATCHED
                            ? "bg-orange-500 text-slate-950 border-orange-500"
                            : "bg-slate-900 text-slate-500 border-slate-800"
                        }`}>
                          {selectedOrder.status === OrderStatus.PENDING ? "2" : "✓"}
                        </div>
                        <span className="mt-2 text-[9px] text-center max-w-[50px] leading-tight font-mono text-slate-505">Carga</span>
                      </div>

                      {/* In Transit */}
                      <div className="flex flex-col items-center">
                        <div className={`h-6 w-6 rounded flex items-center justify-center border font-mono font-bold text-[10px] ${
                          selectedOrder.status === OrderStatus.DELIVERED
                            ? "bg-emerald-500 text-white border-emerald-500"
                            : selectedOrder.status === OrderStatus.IN_TRANSIT
                            ? "bg-orange-500 text-slate-950 border-orange-500 animate-pulse"
                            : "bg-slate-900 text-slate-500 border-slate-800"
                        }`}>
                          {selectedOrder.status === OrderStatus.DELIVERED ? "✓" : "3"}
                        </div>
                        <span className="mt-2 text-[9px] text-center max-w-[50px] leading-tight font-mono text-slate-505">Ruta</span>
                      </div>

                      {/* Delivered */}
                      <div className="flex flex-col items-center">
                        <div className={`h-6 w-6 rounded flex items-center justify-center border font-mono font-bold text-[10px] ${
                          selectedOrder.status === OrderStatus.DELIVERED
                            ? "bg-emerald-500 text-white border-emerald-500"
                            : "bg-slate-900 text-slate-500 border-slate-800"
                        }`}>
                          4
                        </div>
                        <span className="mt-2 text-[9px] text-center max-w-[50px] leading-tight text-emerald-400 font-bold font-mono">En Obra</span>
                      </div>
                    </div>
                  </div>

                  {/* Route data breakdown */}
                  <div className="grid grid-cols-2 gap-4 border-t border-slate-850 pt-3 text-xs leading-relaxed text-slate-305">
                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Camión Registrado:</span>
                      <span className="font-semibold text-white text-[11px] block">{getVehicleLabel(selectedOrder.vehicleAssigned)}</span>
                    </div>

                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Operador Flete / Entrega:</span>
                      <span className="font-semibold text-white text-[11px] block">Envío Nacional Integrado S.A.</span>
                    </div>

                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Compañía de Construcción:</span>
                      <span className="font-semibold text-white text-[11px] block truncate">{selectedOrder.address.companyName || "Contratista Civil Particular"}</span>
                    </div>

                    <div>
                      <span className="text-[9px] font-mono text-slate-500 uppercase block">Fecha Entrega Estimada:</span>
                      <span className="font-semibold text-white text-[11px] font-mono block text-emerald-400">{selectedOrder.estimatedDelivery}</span>
                    </div>
                  </div>
                </div>

                {/* Logistics logs and sensors feed */}
                <div className="bg-slate-950 border border-slate-800 text-slate-200 p-4 rounded font-mono text-[11px] leading-relaxed relative">
                  <div className="flex justify-between items-center text-slate-400 border-b border-slate-850 pb-2 mb-3">
                    <span className="uppercase text-[9px] tracking-widest text-orange-400 font-bold flex items-center gap-1">
                      <Gauge size={12} className="text-orange-400" />
                      Satélite Logístico: GPS y Báscula Hidráulica (Simulada)
                    </span>
                    {isLoadingLogs ? (
                      <span className="text-[9px] animate-pulse">Recibiendo coordenadas...</span>
                    ) : (
                      <span className="text-[9px] text-slate-600">Conexión Segura</span>
                    )}
                  </div>

                  <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                    {logs.length === 0 ? (
                      <div className="text-slate-500 italic text-center py-4">Iniciando enrutamiento satelital...</div>
                    ) : (
                      logs.map((log) => {
                        let dotColor = "bg-sky-500";
                        if (log.type === "success") dotColor = "bg-emerald-500";
                        if (log.type === "warning") dotColor = "bg-orange-500";
                        if (log.type === "location") dotColor = "bg-indigo-400";

                        return (
                          <div key={log.id} className="flex gap-2.5 items-start">
                            <span className="text-slate-550 shrink-0 select-none">[{log.timestamp}]</span>
                            <span className={`h-1.5 w-1.5 rounded ${dotColor} mt-1.5 shrink-0`}></span>
                            <span className="text-slate-350 font-normal">{log.message}</span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
