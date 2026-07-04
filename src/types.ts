/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  maxStock: number;
  weightPerUnit: number; // in kg
  volumePerUnit: number; // in cubic meters (m³)
  category: string;
  description: string;
  sku: string;
  unit: string; // e.g., "Saco", "Pieza", "Tarima", "Rollo"
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface ShippingAddress {
  fullName: string;
  companyName?: string;
  taxId?: string; // RFC/NIF
  street: string;
  city: string;
  state: string; // e.g. Carabobo, Zulia, etc.
  zipCode: string;
  phone: string;
}

export enum PaymentMethod {
  CREDIT_CARD = "CREDIT_CARD",
  BANK_TRANSFER = "BANK_TRANSFER",
  LINE_OF_CREDIT = "LINE_OF_CREDIT", // Very common in B2B / industrial construction
  PAGO_MOVIL = "PAGO_MOVIL"
}

export interface PaymentDetails {
  method: PaymentMethod;
  cardHolder?: string;
  cardNumber?: string;
  bankAccountRef?: string;
  lineOfCreditId?: string;
  pagoMovilPhone?: string;
  pagoMovilRif?: string;
  pagoMovilBank?: string;
  pagoMovilReference?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  totalWeight: number; // in kg
  totalVolume: number; // in m³
  address: ShippingAddress;
  payment: PaymentDetails;
  status: OrderStatus;
  trackingNumber: string;
  estimatedDelivery: string;
  createdAt: string;
  vehicleAssigned: VehicleType;
  routeDistanceKm: number;
}

export enum OrderStatus {
  PENDING = "PENDING",       // Recibido y validando pago
  DISPATCHED = "DISPATCHED", // Cargando en Planta / Despachado
  IN_TRANSIT = "IN_TRANSIT", // En ruta nacional
  DELIVERED = "DELIVERED"    // Entregado en faena / sitio de obra
}

export enum VehicleType {
  LIGHT_VAN = "LIGHT_VAN",         // Furgoneta de Reparto (<150 kg)
  RIGID_TRUCK = "RIGID_TRUCK",     // Camión de Carga Rígido (150-1500 kg)
  FLATBED_TRUCK = "FLATBED_TRUCK", // Camión con Plataforma de 10 Toneladas
  HEAVY_TRAILER = "HEAVY_TRAILER"  // Tractocamión de Doble Semi-remolque (>10 Toneladas)
}

export interface LogisticsLog {
  id: string;
  orderId: string;
  message: string;
  timestamp: string;
  type: "info" | "warning" | "success" | "location";
}
