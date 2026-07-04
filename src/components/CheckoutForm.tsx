/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ShippingAddress, PaymentMethod, CartItem, VehicleType } from "../types";
import { CreditCard, Landmark, FileText, Smartphone, CheckCircle2, Truck, Ruler, ArrowRight, ShieldCheck, HeartHandshake } from "lucide-react";

interface CheckoutFormProps {
  cart: CartItem[];
  onSubmit: (address: ShippingAddress, payment: { 
    method: PaymentMethod; 
    cardHolder?: string; 
    cardNumber?: string; 
    lineOfCreditId?: string;
    pagoMovilPhone?: string;
    pagoMovilRif?: string;
    pagoMovilBank?: string;
    pagoMovilReference?: string;
  }) => Promise<void>;
  isSubmitting: boolean;
  onClose: () => void;
}

// Fixed Destination cities and distances from Hub (Caracas)
const DESTINATIONS = [
  { city: "Caracas", state: "Distrito Capital", distanceKm: 15, multiplier: 0.8 },
  { city: "Maracay", state: "Aragua", distanceKm: 120, multiplier: 0.9 },
  { city: "Valencia", state: "Carabobo", distanceKm: 170, multiplier: 1.0 },
  { city: "Puerto La Cruz", state: "Anzoátegui", distanceKm: 320, multiplier: 1.2 },
  { city: "Barquisimeto", state: "Lara", distanceKm: 360, multiplier: 1.1 },
  { city: "Maracaibo", state: "Zulia", distanceKm: 700, multiplier: 1.4 },
  { city: "Puerto Ordaz", state: "Bolívar", distanceKm: 700, multiplier: 1.4 },
  { city: "San Cristóbal", state: "Táchira", distanceKm: 820, multiplier: 1.6 }
];

export default function CheckoutForm({ cart, onSubmit, isSubmitting, onClose }: CheckoutFormProps) {
  // Address form states
  const [fullName, setFullName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [taxId, setTaxId] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("Caracas");
  const [state, setState] = useState("Distrito Capital");
  const [zipCode, setZipCode] = useState("");
  const [phone, setPhone] = useState("");

  // Payment method state
  const [payMethod, setPayMethod] = useState<PaymentMethod>(PaymentMethod.CREDIT_CARD);
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [creditId, setCreditId] = useState("");

  // Pago móvil client inputs (Phone, RIF, Bank, Reference)
  const [pagoPhone, setPagoPhone] = useState("");
  const [pagoRif, setPagoRif] = useState("");
  const [pagoBank, setPagoBank] = useState("0102 - Banco de Venezuela");
  const [pagoReference, setPagoReference] = useState("");

  // B2B credit prevalidation state
  const [creditRatingMessage, setCreditRatingMessage] = useState("");
  const [isEvaluatingCredit, setIsEvaluatingCredit] = useState(false);

  // Cart totals calculation
  let subtotal = 0;
  let totalWeight = 0;
  let totalVolume = 0;

  cart.forEach(item => {
    subtotal += item.product.price * item.quantity;
    totalWeight += item.product.weightPerUnit * item.quantity;
    totalVolume += item.product.volumePerUnit * item.quantity;
  });

  // Dynamic logistics calculation
  const selectedDest = DESTINATIONS.find(d => d.city === city) || DESTINATIONS[0];
  
  useEffect(() => {
    if (selectedDest) {
      setState(selectedDest.state);
    }
  }, [city]);

  // Determine logistics freight type depending on cargo metrics (weight)
  let vehicleAssigned = VehicleType.LIGHT_VAN;
  let baseFreightCost = 15.00;
  let perKmCost = 0.20;

  if (totalWeight > 10000) {
    vehicleAssigned = VehicleType.HEAVY_TRAILER;
    baseFreightCost = 420.00;
    perKmCost = 2.40;
  } else if (totalWeight > 1500) {
    vehicleAssigned = VehicleType.FLATBED_TRUCK;
    baseFreightCost = 160.00;
    perKmCost = 1.10;
  } else if (totalWeight > 150) {
    vehicleAssigned = VehicleType.RIGID_TRUCK;
    baseFreightCost = 55.00;
    perKmCost = 0.55;
  }

  const shippingCost = Math.round((baseFreightCost + (selectedDest.distanceKm * perKmCost)) * selectedDest.multiplier * 100) / 100;
  const tax = Math.round((subtotal + shippingCost) * 0.21 * 100) / 100; // IVA 21%
  const total = Math.round((subtotal + shippingCost + tax) * 100) / 100;

  const getVehicleLabel = (v: VehicleType): string => {
    switch (v) {
      case VehicleType.LIGHT_VAN: return "Furgoneta Ligera de Courier (<150 kg)";
      case VehicleType.RIGID_TRUCK: return "Camión Escarabajo Rígido de Un Eje (150 - 1,500 kg)";
      case VehicleType.FLATBED_TRUCK: return "Camión Plataforma Reforzada (1.5t - 10t)";
      case VehicleType.HEAVY_TRAILER: return "Tractocamión Semirremolque Heavy-Duty (>10t)";
    }
  };

  const getVehicleCapacityNote = (v: VehicleType): string => {
    switch (v) {
      case VehicleType.LIGHT_VAN: return "Ideal para guías ligeras urgentes e instalaciones eléctricas.";
      case VehicleType.RIGID_TRUCK: return "Excelente maniobrabilidad urbana en obras residenciales cerradas.";
      case VehicleType.FLATBED_TRUCK: return "Exige grúa de descarga o pluma en la zona de destino de obra.";
      case VehicleType.HEAVY_TRAILER: return "Requiere accesos amplios pavimentados y rampa para camión de gran calado.";
    }
  };

  const checkCreditRating = () => {
    if (!companyName || !taxId) {
      setCreditRatingMessage("Por favor, ingrese el Nombre de su constructora y NIF para evaluar la línea crediticia.");
      return;
    }
    setIsEvaluatingCredit(true);
    setCreditRatingMessage("");

    setTimeout(() => {
      setIsEvaluatingCredit(false);
      // Simple hash to simulate variety
      const isValid = taxId.length > 5;
      if (isValid) {
        setCreditRatingMessage("✓ Línea de Crédito Autorizada. Cuenta corporativa aprobada para pago a 60 días.");
      } else {
        setCreditRatingMessage("✗ Línea crediticia no encontrada para este NIF. Pruebe otro método o contacte a soporte.");
      }
    }, 1500);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !street || !zipCode || !phone) {
      alert("Por favor, complete los datos obligatorios del despacho nacional.");
      return;
    }

    if (payMethod === PaymentMethod.PAGO_MOVIL) {
      if (!pagoPhone || !pagoRif || !pagoReference) {
        alert("Por favor, ingrese el teléfono, RIF/Cédula y número de referencia para la confirmación de su Pago Móvil.");
        return;
      }
    }

    const addr: ShippingAddress = {
      fullName,
      companyName: companyName || undefined,
      taxId: taxId || undefined,
      street,
      city,
      state,
      zipCode,
      phone
    };

    const paymentInfo = {
      method: payMethod,
      cardHolder: payMethod === PaymentMethod.CREDIT_CARD ? cardHolder : undefined,
      cardNumber: payMethod === PaymentMethod.CREDIT_CARD ? cardNumber : undefined,
      lineOfCreditId: payMethod === PaymentMethod.LINE_OF_CREDIT ? (creditId || "CRED-AUTO") : undefined,
      pagoMovilPhone: payMethod === PaymentMethod.PAGO_MOVIL ? pagoPhone : undefined,
      pagoMovilRif: payMethod === PaymentMethod.PAGO_MOVIL ? pagoRif : undefined,
      pagoMovilBank: payMethod === PaymentMethod.PAGO_MOVIL ? pagoBank : undefined,
      pagoMovilReference: payMethod === PaymentMethod.PAGO_MOVIL ? pagoReference : undefined
    };

    onSubmit(addr, paymentInfo);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-lg shadow-2xl p-6 md:p-8 max-w-4xl mx-auto my-4 text-slate-200">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-6">
        <div>
          <h2 className="font-display text-base font-bold tracking-tight text-white flex items-center gap-2">
            <ShieldCheck size={18} className="text-orange-500" />
            Integración Logística &amp; Pasarela B2B
          </h2>
          <p className="text-[11px] text-slate-405 font-mono">
            Cálculo instantáneo de flete hidráulico para suministros nacionales.
          </p>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white font-mono text-xs border border-slate-800 px-3 py-1 bg-slate-950 rounded cursor-pointer transition-colors"
        >
          Cerrar [X]
        </button>
      </div>

      <form onSubmit={handleFormSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Address and Payment */}
        <div className="lg:col-span-12 xl:col-span-7 space-y-6">
          
          {/* Section 1: Construction Entity Profile */}
          <div className="bg-slate-950 p-5 rounded border border-slate-800 shadow-sm">
            <h3 className="text-xs font-semibold tracking-tight text-white mb-4 flex items-center gap-2 font-display uppercase tracking-wider">
              <span className="h-5 w-5 bg-orange-600 text-white rounded flex items-center justify-center text-[10px] font-mono">01</span>
              Ubicación y Datos de la Obra (Venezuela)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-[9px] font-mono tracking-wider text-slate-500 uppercase mb-1">Ingeniero / Responsable de Recepción *</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Ing. Carlos Pérez • Celular de Contacto de Obra"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors placeholder-slate-650"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono tracking-wider text-slate-500 uppercase mb-1">Empresa Constructora (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ej. Desarrollos e Infraestructuras S.A."
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors placeholder-slate-650"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono tracking-wider text-slate-500 uppercase mb-1">RIF Fiscal de Empresa (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ej. J-31245678-9"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors placeholder-slate-650"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-[9px] font-mono tracking-wider text-slate-500 uppercase mb-1">Dirección de Despacho Obra *</label>
                <input
                  type="text"
                  required
                  placeholder="Avenida Industrial, Parcela o Coordenadas GPS de Descarga"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors placeholder-slate-650"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono tracking-wider text-slate-500 uppercase mb-1">Ciudad de Despacho (Logística)*</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors font-mono uppercase font-semibold text-orange-400"
                >
                  {DESTINATIONS.map((dest) => (
                    <option key={dest.city} value={dest.city}>
                      {dest.city} ({dest.distanceKm} km desde CENTRAL Caracas)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] font-mono tracking-wider text-slate-500 uppercase mb-1">Estado / Entidad Federal</label>
                <input
                  type="text"
                  readOnly
                  value={state}
                  className="w-full text-xs p-2.5 bg-slate-900/40 border border-slate-800/80 text-slate-400 rounded cursor-not-allowed font-medium"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono tracking-wider text-slate-500 uppercase mb-1">Código Postal *</label>
                <input
                  type="text"
                  required
                  placeholder="28001"
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors placeholder-slate-650"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono tracking-wider text-slate-500 uppercase mb-1">Teléfono Contacto Destino *</label>
                <input
                  type="text"
                  required
                  placeholder="+34 600 000 000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors placeholder-slate-650"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Pay Channel Integration */}
          <div className="bg-slate-950 p-5 rounded border border-slate-800 shadow-sm">
            <h3 className="text-xs font-semibold tracking-tight text-white mb-4 flex items-center gap-2 font-display uppercase tracking-wider">
              <span className="h-5 w-5 bg-orange-600 text-white rounded flex items-center justify-center text-[10px] font-mono">02</span>
              Medio de Transacción Estructurada
            </h3>

            {/* Methods Selectors Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-4">
              <button
                type="button"
                onClick={() => setPayMethod(PaymentMethod.CREDIT_CARD)}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded text-xs font-bold tracking-tight transition-all uppercase cursor-pointer ${
                  payMethod === PaymentMethod.CREDIT_CARD
                    ? "bg-orange-600 text-white border border-orange-500/20 shadow-sm"
                    : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                <CreditCard size={14} />
                <span className="text-[10px] font-mono">Tarjeta</span>
              </button>

              <button
                type="button"
                onClick={() => setPayMethod(PaymentMethod.BANK_TRANSFER)}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded text-xs font-bold tracking-tight transition-all uppercase cursor-pointer ${
                  payMethod === PaymentMethod.BANK_TRANSFER
                    ? "bg-orange-600 text-white border border-orange-500/20 shadow-sm"
                    : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                <Landmark size={14} />
                <span className="text-[10px] font-mono">Transferencia</span>
              </button>

              <button
                type="button"
                onClick={() => setPayMethod(PaymentMethod.PAGO_MOVIL)}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded text-xs font-bold tracking-tight transition-all uppercase cursor-pointer ${
                  payMethod === PaymentMethod.PAGO_MOVIL
                    ? "bg-orange-600 text-white border border-orange-500/20 shadow-sm"
                    : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                <Smartphone size={14} />
                <span className="text-[10px] font-mono">Pago Móvil</span>
              </button>

              <button
                type="button"
                onClick={() => setPayMethod(PaymentMethod.LINE_OF_CREDIT)}
                className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded text-xs font-bold tracking-tight transition-all uppercase cursor-pointer ${
                  payMethod === PaymentMethod.LINE_OF_CREDIT
                    ? "bg-orange-600 text-white border border-orange-500/20 shadow-sm"
                    : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
                }`}
              >
                <FileText size={14} />
                <span className="text-[10px] font-mono">Crédito B2B</span>
              </button>
            </div>

            {/* Form Panels based on choice */}
            {payMethod === PaymentMethod.CREDIT_CARD && (
              <div className="space-y-3 pt-2">
                <div>
                  <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1">Nombre Impreso en Tarjeta</label>
                  <input
                    type="text"
                    placeholder="Ej. Roberto Martínez García"
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    className="w-full text-xs p-2 bg-slate-900 border border-slate-805 rounded text-white focus:outline-none focus:border-orange-500 placeholder-slate-700 font-mono"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1">Número de Tarjeta</label>
                    <input
                      type="text"
                      maxLength={16}
                      placeholder="4000 1234 5678 9010"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full text-xs p-2 bg-slate-900 border border-slate-805 rounded text-white focus:outline-none focus:border-orange-500 placeholder-slate-700 font-mono text-center tracking-widest"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1 text-center">CVV</label>
                    <input
                      type="password"
                      maxLength={3}
                      placeholder="***"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full text-xs p-2 bg-slate-900 border border-slate-805 rounded text-white focus:outline-none focus:border-orange-500 text-center font-mono placeholder-slate-700"
                    />
                  </div>
                </div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1 font-mono pt-1">
                  <span className="text-emerald-500 font-bold">✔</span> Conexión Cifrada SSL industrial grado militar AES-256.
                </div>
              </div>
            )}

            {payMethod === PaymentMethod.BANK_TRANSFER && (
              <div className="p-4 bg-slate-900 border border-slate-800 rounded text-xs space-y-2 text-slate-300">
                <div className="font-semibold text-white">Intrucciones de Depósito Interbancario:</div>
                <p className="leading-relaxed text-[10px] text-slate-400">
                  Realice la transferencia por el total contractual de la obra a la cuenta oficial del Marketplace centralizado:
                </p>
                <div className="bg-slate-950 p-2.5 rounded border border-slate-800 font-mono text-[10px] space-y-1">
                  <div><span className="text-slate-500">Banco:</span> Banco de Venezuela (Banco Central Homologado)</div>
                  <div><span className="text-slate-500">Cuenta de Fletes:</span> 0102 0144 22 0001044320</div>
                  <div><span className="text-slate-500">Titular:</span> Corporación de Suministros Venezuela S.A.</div>
                </div>
                <p className="text-[10px] text-orange-400 font-semibold font-mono">
                  * El despacho nacional de flete comenzará en cuanto el Clearing de Banco lo valide.
                </p>
              </div>
            )}

            {payMethod === PaymentMethod.PAGO_MOVIL && (
              <div className="space-y-3 pt-2">
                <div className="p-4 bg-slate-900 border border-slate-800 rounded text-xs space-y-2 text-slate-300">
                  <div className="font-semibold text-white">Datos oficiales de Pago Móvil de la Empresa:</div>
                  <p className="leading-relaxed text-[10px] text-slate-400">
                    Realice el Pago Móvil desde su aplicación bancaria con los siguientes datos del destinatario:
                  </p>
                  <div className="bg-slate-950 p-2.5 rounded border border-slate-800 font-mono text-[10px] space-y-1">
                    <div><span className="text-slate-500">Banco Destino:</span> Banco de Venezuela (0102)</div>
                    <div><span className="text-slate-500">Celular Receptor:</span> +58 412 555-0199</div>
                    <div><span className="text-slate-500">RIF Jurídico:</span> J-31245678-9</div>
                  </div>
                </div>

                <div className="border-t border-slate-800/60 pt-3 space-y-3">
                  <div className="font-semibold text-white text-[11px] font-mono uppercase tracking-wider text-orange-400">
                    Soporte de la Transacción (Emisor):
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1">Su Celular Emisor *</label>
                      <input
                        type="tel"
                        required
                        placeholder="Ej. +58 412 1234567"
                        value={pagoPhone}
                        onChange={(e) => setPagoPhone(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors placeholder-slate-650"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1">Su RIF / Cédula del Pago *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. V-12345678 o J-31245678-9"
                        value={pagoRif}
                        onChange={(e) => setPagoRif(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors placeholder-slate-650"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1">Su Banco Emisor *</label>
                      <select
                        value={pagoBank}
                        onChange={(e) => setPagoBank(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 focus:bg-slate-950 transition-colors"
                      >
                        <option value="0102 - Banco de Venezuela">0102 - Banco de Venezuela</option>
                        <option value="0134 - Banesco">0134 - Banesco</option>
                        <option value="0108 - Banco Provincial">0108 - Banco Provincial</option>
                        <option value="0105 - Banco Mercantil">0105 - Banco Mercantil</option>
                        <option value="0172 - Bancamiga">0172 - Bancamiga</option>
                        <option value="0114 - Banco del Caribe">0114 - Banco del Caribe</option>
                        <option value="0128 - Banco Caroní">0128 - Banco Caroní</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono uppercase text-slate-500 mb-1">Referencia Bancaria del Pago *</label>
                      <input
                        type="text"
                        required
                        placeholder="Ej. 182749"
                        value={pagoReference}
                        onChange={(e) => setPagoReference(e.target.value)}
                        className="w-full text-xs p-2.5 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-400 focus:bg-slate-950 transition-colors placeholder-slate-650"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {payMethod === PaymentMethod.LINE_OF_CREDIT && (
              <div className="space-y-3 pt-2">
                <div className="p-3 bg-slate-900/50 border border-slate-800 rounded text-slate-300 text-xs flex gap-2">
                  <HeartHandshake className="text-orange-500 shrink-0" size={14} />
                  <div className="text-[11px] leading-relaxed">
                    <span className="font-semibold block text-orange-400 mb-0.5 font-mono">Línea de Crédito Rotativa Corporativa</span>
                    Habilita financiamientos a 30, 60 o 90 días naturales para constructoras homologadas en el Ministerio de Fomento.
                  </div>
                </div>

                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-[9px] font-mono uppercase text-slate-505 mb-1">Código de Cupo Aprobado</label>
                    <input
                      type="text"
                      placeholder="Ej. CRED-CON-9922"
                      value={creditId}
                      onChange={(e) => setCreditId(e.target.value)}
                      className="w-full text-xs p-2 bg-slate-900 border border-slate-800 rounded text-white focus:outline-none focus:border-orange-500 placeholder-slate-700"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={checkCreditRating}
                      disabled={isEvaluatingCredit}
                      className="text-xs bg-orange-600 text-white font-mono font-bold px-4 py-2 rounded shrink-0 cursor-pointer hover:bg-orange-550 disabled:bg-slate-800 disabled:text-slate-600 transition-colors border border-orange-500/20"
                    >
                      {isEvaluatingCredit ? "Evaluando..." : "Consultar Cupo"}
                    </button>
                  </div>
                </div>

                {creditRatingMessage && (
                  <div className={`text-[11px] font-mono font-bold ${creditRatingMessage.startsWith('✓') ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {creditRatingMessage}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Cargo Summary, Automatic Logistics Diagnostics and Totals */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-4">
          
          {/* Section 3: Automatic Logistics Engine */}
          <div className="bg-slate-950 text-white p-5 rounded border border-slate-800/80 shadow-lg">
            <h3 className="text-xs font-mono uppercase tracking-wider text-orange-500 font-semibold mb-4 flex items-center gap-1.5">
              <Truck size={14} />
              Cubicación Hidráulica de Carga
            </h3>

            {/* Cubic metrics */}
            <div className="grid grid-cols-2 gap-3 mb-4 border-b border-slate-850 pb-4">
              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded text-center">
                <span className="block text-[8px] text-slate-500 font-mono uppercase">Masa del Convoy</span>
                <span className="text-xs font-bold font-mono text-white">
                  {totalWeight >= 1000 ? `${(totalWeight / 1000).toFixed(2)} Tons` : `${totalWeight.toLocaleString('es-ES')} kg`}
                </span>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-2.5 rounded text-center">
                <span className="block text-[8px] text-slate-500 font-mono uppercase">Volumen Máximo</span>
                <span className="text-xs font-bold font-mono text-white">
                  {totalVolume.toFixed(2)} m³
                </span>
              </div>
            </div>

            {/* Vehicle allocated */}
            <div className="mb-4 bg-slate-900/60 border border-slate-855 p-3 rounded">
              <span className="block text-[8px] text-slate-500 font-mono uppercase tracking-wider mb-1">Automotor de Carga Homologado:</span>
              <div className="font-semibold text-[11px] text-orange-400 flex items-center gap-1 mb-1 font-mono uppercase">
                <CheckCircle2 size={11} className="text-emerald-400 inline shrink-0" />
                {getVehicleLabel(vehicleAssigned)}
              </div>
              <p className="text-[10px] text-slate-400 leading-normal">
                {getVehicleCapacityNote(vehicleAssigned)}
              </p>
            </div>

            {/* Distance Info */}
            <div className="space-y-1.5 text-[10px] font-mono text-slate-405 border-t border-slate-850 pt-3">
              <div className="flex justify-between">
                <span>Trayecto de Ruta:</span>
                <span className="text-white font-semibold">CARACAS &rarr; {city.toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span>Distancia Estimada Km:</span>
                <span className="text-white font-semibold">{selectedDest.distanceKm} km</span>
              </div>
              <div className="flex justify-between text-orange-400 font-semibold">
                <span>Tarifa Plana Base:</span>
                <span>${baseFreightCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-orange-405">
                <span>Multiplicador d'Origen:</span>
                <span>x {selectedDest.multiplier}</span>
              </div>
            </div>
          </div>

          {/* Section 4: Commercial Quotation Totals */}
          <div className="bg-slate-950 p-5 rounded border border-slate-800">
            <h3 className="text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold mb-3">
              Cotización y Contratación
            </h3>

            {/* List of items being quoted */}
            <div className="space-y-2 max-h-[120px] overflow-y-auto mb-4 border-b border-slate-850 pb-3 pr-1 text-[11px]">
              {cart.map((item) => (
                <div key={item.product.id} className="flex justify-between items-center text-slate-350">
                  <div className="truncate font-semibold pr-2 max-w-[170px] text-slate-300">
                    {item.product.name}
                  </div>
                  <div className="font-mono text-slate-500 shrink-0 text-right">
                    {item.quantity} u x ${item.product.price.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            {/* Totals computation */}
            <div className="space-y-2 text-[10px] border-b border-slate-850 pb-3 mb-3 font-mono text-slate-400">
              <div className="flex justify-between">
                <span>Subtotal Neto Materiales:</span>
                <span className="font-semibold text-slate-205">${subtotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span>Flete Integrado por Distancia:</span>
                <span className="font-semibold text-slate-200">${shippingCost.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between">
                <span>IVA Asegurado de Obra (21%):</span>
                <span className="font-semibold text-slate-200">${tax.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline mb-4">
              <span className="text-xs font-bold text-slate-400 font-mono uppercase">Total con Flete:</span>
              <div className="text-right">
                <div className="text-lg font-black font-mono text-white">${total.toLocaleString("en-US", { minimumFractionDigits: 2 })}</div>
                <span className="text-[9px] text-slate-500 font-mono uppercase">Dólares Americanos USD</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs uppercase tracking-wider py-3 px-4 rounded transition-all duration-200 cursor-pointer border border-orange-500/20 shadow-md flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <span className="font-mono animate-pulse">Registrando Bascula Satelital...</span>
              ) : (
                <>
                  <span className="font-mono font-bold">Autorizar Despacho y Pagos</span>
                  <ArrowRight size={13} strokeWidth={3} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
