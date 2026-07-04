/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Product, Order, OrderStatus, VehicleType, ShippingAddress, CartItem, LogisticsLog } from "./src/types";

const app = express();
const PORT = 3000;

// Enable JSON parsing
app.use(express.json());

// In-memory Database state
let products: Product[] = [
  {
    id: "prod-1",
    sku: "CEM-GP-050",
    name: "Cemento Gris Portland Clase 40 (Saco 50kg)",
    category: "Cementos y Aditivos",
    price: 13.90,
    stock: 850,
    maxStock: 1200,
    weightPerUnit: 50,
    volumePerUnit: 0.035,
    unit: "Sacos",
    description: "Cemento Portland de alta resistencia estructural, ideal para firmes, vigas, columnas y prefabricados de alto desempeño."
  },
  {
    id: "prod-2",
    sku: "VAR-COR-386",
    name: "Varilla Corrugada de Acero Estructural 3/8\" (A-42, Longitud 12m)",
    category: "Aceros y Varillas",
    price: 9.75,
    stock: 1400,
    maxStock: 2500,
    weightPerUnit: 6.74,
    volumePerUnit: 0.008,
    unit: "Varillas",
    description: "Varilla corrugada de acero para refuerzo de concreto, con ductilidad controlada para zonas de alta actividad sísmica."
  },
  {
    id: "prod-3",
    sku: "BLO-HOR-120",
    name: "Bloque de Hormigón Macizo 20x20x40 (Tarima de 100 Piezas)",
    category: "Mampostería",
    price: 185.00,
    stock: 45,
    maxStock: 80,
    weightPerUnit: 1250,
    volumePerUnit: 1.6,
    unit: "Tarimas",
    description: "Mampuesto de concreto vibrocomprimido de excelente resistencia a la compresión y aislamiento acústico/térmico."
  },
  {
    id: "prod-4",
    sku: "ALR-REC-C18",
    name: "Alambre Recocido Calibre 18 para Amarre (Rollo 50kg)",
    category: "Aceros y Varillas",
    price: 89.90,
    stock: 110,
    maxStock: 200,
    weightPerUnit: 50,
    volumePerUnit: 0.04,
    unit: "Rollos",
    description: "Alambre de acero trefilado con tratamiento térmico de recocido para máxima flexibilidad y amarre de fierro estructural."
  },
  {
    id: "prod-5",
    sku: "YES-STD-122",
    name: "Placa de Yeso Drywall Estándar 1/2\" (Placa 1.20m x 2.40m)",
    category: "Yeso y Drywall",
    price: 12.45,
    stock: 620,
    maxStock: 1000,
    weightPerUnit: 22,
    volumePerUnit: 0.02,
    unit: "Placas",
    description: "Panel de yeso con núcleo reforzado, idóneo para tabiquerías divisorias y cielorrasos residenciales o de oficinas."
  },
  {
    id: "prod-6",
    sku: "LAD-RED-COR",
    name: "Ladrillo Macizo Rojo Cocido Rústico (Palet de 400 Piezas)",
    category: "Mampostería",
    price: 240.00,
    stock: 35,
    maxStock: 60,
    weightPerUnit: 960,
    volumePerUnit: 1.1,
    unit: "Palets",
    description: "Ladrillo rojo tradicional fabricado en hornos de cocción controlada, ideal para fachadas vistas o muros cargueros portantes."
  },
  {
    id: "prod-7",
    sku: "IMP-LIQ-C19",
    name: "Impermeabilizante Acrílico Fibratado 5 Años (Cubeta 19L)",
    category: "Cementos y Aditivos",
    price: 74.50,
    stock: 130,
    maxStock: 250,
    weightPerUnit: 21,
    volumePerUnit: 0.045,
    unit: "Cubetas",
    description: "Protección elastomérica contra filtraciones, formulada con microfibras de alta tenacidad que eliminan la necesidad de malla."
  },
  {
    id: "prod-8",
    sku: "CAB-COP-A08",
    name: "Cable Eléctrico de Cobre Thw-LS Calibre 8 AWG (Rollo 100m)",
    category: "Instalaciones",
    price: 198.00,
    stock: 75,
    maxStock: 150,
    weightPerUnit: 12,
    volumePerUnit: 0.025,
    unit: "Rollos",
    description: "Conductor de cobre suave de alta conductividad eléctrica con aislamiento termoplástico retardante a la propagación de incendios."
  }
];

let orders: Order[] = [];
let logisticsLogs: LogisticsLog[] = [];

// Helper to add logs
function addLog(orderId: string, message: string, type: "info" | "warning" | "success" | "location") {
  const log: LogisticsLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    orderId,
    message,
    timestamp: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    type
  };
  logisticsLogs.unshift(log); // newest first
}

// Simulate initial orders so the logs and admin looks populated
const initialAddress: ShippingAddress = {
  fullName: "Ing. Alejandro Ruiz / Alfa S.A.",
  companyName: "Alfa Constructora S.A.",
  taxId: "J-31245678-9",
  street: "Zona Industrial de Valencia, Av. Henry Ford",
  city: "Valencia",
  state: "Carabobo",
  zipCode: "2001",
  phone: "+58 412 3456789"
};

const initialOrder: Order = {
  id: "ORD-7582",
  items: [
    { product: products[0], quantity: 150 }, // 7.5 tons
    { product: products[1], quantity: 100 }  // 674 kg
  ],
  subtotal: 3060,
  shippingCost: 380,
  tax: 550.40,
  total: 3990.40,
  totalWeight: 8174,
  totalVolume: 6.05,
  address: initialAddress,
  payment: {
    method: "LINE_OF_CREDIT" as any,
    lineOfCreditId: "CRED-ALFA-940"
  },
  status: "IN_TRANSIT" as any,
  trackingNumber: "TRK-VE-93820-VEN",
  estimatedDelivery: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString('es-ES'),
  createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toLocaleString('es-ES'),
  vehicleAssigned: "FLATBED_TRUCK" as any,
  routeDistanceKm: 170
};

orders.push(initialOrder);

// Deduct initial stock for the mock order
products[0].stock -= 150;
products[1].stock -= 100;

addLog("ORD-7582", "Orden recibida y validada por Departamento de Préstamos Industriales para construcción civil.", "success");
addLog("ORD-7582", "Cargamento coordinado: Camión de Plataforma Pesada (10 Toneladas) asignado a la bahía de carga N° 3.", "info");
addLog("ORD-7582", "Pesaje completado en báscula de patio central. Peso bruto registrado: 8,174.00 kg.", "info");
addLog("ORD-7582", "Despacho automatizado concretado. Camión de plataforma en ruta nacional por autopista regional.", "location");


// Destination Cities Logistics Rates & Distances Table (Hub center is Caracas)
interface DestinationHub {
  city: string;
  state: string;
  distanceKm: number;
  multiplier: number; // Regional rate multiplier
}

const destinations: DestinationHub[] = [
  { city: "Caracas", state: "Distrito Capital", distanceKm: 15, multiplier: 0.8 },
  { city: "Maracay", state: "Aragua", distanceKm: 120, multiplier: 0.9 },
  { city: "Valencia", state: "Carabobo", distanceKm: 170, multiplier: 1.0 },
  { city: "Puerto La Cruz", state: "Anzoátegui", distanceKm: 320, multiplier: 1.2 },
  { city: "Barquisimeto", state: "Lara", distanceKm: 360, multiplier: 1.1 },
  { city: "Maracaibo", state: "Zulia", distanceKm: 700, multiplier: 1.4 },
  { city: "Puerto Ordaz", state: "Bolívar", distanceKm: 700, multiplier: 1.4 },
  { city: "San Cristóbal", state: "Táchira", distanceKm: 820, multiplier: 1.6 }
];

// Background automatic Order simulation steps
setInterval(() => {
  orders.forEach(order => {
    if (order.status === OrderStatus.PENDING) {
      order.status = OrderStatus.DISPATCHED;
      addLog(order.id, `Validación de pago exitosa (${order.payment.method}). Despachando insumos en el almacén logístico central.`, "success");
      addLog(order.id, `Asignando vehículo: ${getVehicleLabel(order.vehicleAssigned)} para transportar ${order.totalWeight.toLocaleString('es-ES')} kg.`, "info");
    } else if (order.status === OrderStatus.DISPATCHED) {
      order.status = OrderStatus.IN_TRANSIT;
      addLog(order.id, `Carga firmada y precinto de seguridad colocado en plataforma de salida. El camión inició tránsito nacional hacia ${order.address.city}.`, "location");
    } else if (order.status === OrderStatus.IN_TRANSIT) {
      // 30% chance to finish for simulation variety
      if (Math.random() < 0.4) {
        order.status = OrderStatus.DELIVERED;
        addLog(order.id, `Arribo a punto de destino: Obra de construcción civil en ${order.address.street}, ${order.address.city}. Insumos entregados y descargados conforme.`, "success");
      } else {
        addLog(order.id, `Actualización GPS en ruta: Vehículo en tránsito pasante a velocidad de crucero constante (Autovía nacional).`, "location");
      }
    }
  });
}, 25000); // Check and advance states moderately

function getVehicleLabel(v: VehicleType): string {
  switch (v) {
    case VehicleType.LIGHT_VAN: return "Furgoneta Ligera";
    case VehicleType.RIGID_TRUCK: return "Camión de Carga Rígido de Eje Único";
    case VehicleType.FLATBED_TRUCK: return "Camión con Plataforma Reforzada (10 Ton)";
    case VehicleType.HEAVY_TRAILER: return "Tractocamión Heavy-Duty Doble Eje (Góndola)";
  }
}

// REST API ROUTES
app.get("/api/products", (req, res) => {
  res.json(products);
});

app.post("/api/products/restock", (req, res) => {
  const { id, amount } = req.body;
  const product = products.find(p => p.id === id);
  if (!product) {
    return res.status(404).json({ error: "Producto no encontrado." });
  }
  const qty = parseInt(amount);
  if (isNaN(qty) || qty <= 0) {
    return res.status(400).json({ error: "Cantidad inválida." });
  }
  product.stock = Math.min(product.stock + qty, product.maxStock);
  res.json({ success: true, product });
});

app.get("/api/orders", (req, res) => {
  res.json(orders);
});

app.get("/api/orders/:id/logs", (req, res) => {
  const logs = logisticsLogs.filter(l => l.orderId === req.params.id);
  res.json(logs);
});

app.post("/api/orders/:id/advance", (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: "Orden no encontrada." });
  }
  
  if (order.status === OrderStatus.PENDING) {
    order.status = OrderStatus.DISPATCHED;
    addLog(order.id, "Demo Trigger: Validando stock en bahía principal e iniciando carga pesada.", "success");
  } else if (order.status === OrderStatus.DISPATCHED) {
    order.status = OrderStatus.IN_TRANSIT;
    addLog(order.id, `Demo Trigger: Unidad despachada en ruta de reparto a nivel nacional vía Autopista Interprovincial.`, "location");
  } else if (order.status === OrderStatus.IN_TRANSIT) {
    order.status = OrderStatus.DELIVERED;
    addLog(order.id, `Demo Trigger: Descarga mecánica concluida en obra civil. Albarán y guía logística firmados de recibido.`, "success");
  }
  res.json({ success: true, order });
});

// Calculate weight, volume, cargo-type assignment and national transit tariff
app.post("/api/checkout", (req, res) => {
  const { cart, address, payment } = req.body as { 
    cart: CartItem[], 
    address: ShippingAddress, 
    payment: { 
      method: string, 
      cardHolder?: string, 
      cardNumber?: string, 
      lineOfCreditId?: string,
      pagoMovilPhone?: string,
      pagoMovilRif?: string,
      pagoMovilBank?: string,
      pagoMovilReference?: string
    } 
  };
  
  if (!cart || cart.length === 0) {
    return res.status(400).json({ error: "El carrito de compras está vacío." });
  }
  
  // Validate stock of all products first
  for (const item of cart) {
    const product = products.find(p => p.id === item.product.id);
    if (!product) {
      return res.status(400).json({ error: `Material ${item.product.name} ya no se encuentra en el índice.` });
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({ error: `Stock insuficiente para ${product.name}. Stock real-time actual: ${product.stock} ${product.unit}.` });
    }
  }

  // Calculate totals
  let subtotal = 0;
  let totalWeight = 0;
  let totalVolume = 0;

  cart.forEach(item => {
    subtotal += item.product.price * item.quantity;
    totalWeight += item.product.weightPerUnit * item.quantity;
    totalVolume += item.product.volumePerUnit * item.quantity;
  });

  // Calculate distances
  const destHub = destinations.find(d => d.city.toLowerCase() === address.city.toLowerCase()) || {
    city: address.city,
    state: address.state,
    distanceKm: 300,
    multiplier: 1.2
  };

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

  const shippingCost = Math.round((baseFreightCost + (destHub.distanceKm * perKmCost)) * destHub.multiplier * 100) / 100;
  const tax = Math.round((subtotal + shippingCost) * 0.16 * 100) / 100; // IVA 16% (Venezuela)
  const total = Math.round((subtotal + shippingCost + tax) * 100) / 100;

  // Deduct stocks in real-time
  cart.forEach(item => {
    const p = products.find(prod => prod.id === item.product.id);
    if (p) {
      p.stock -= item.quantity;
    }
  });

  const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
  const trackingNumber = `TRK-VE-${Math.floor(90000 + Math.random() * 9000)}-VEN`;
  
  const estimatedDays = Math.max(1, Math.ceil(destHub.distanceKm / 400));
  const estimatedDelivery = new Date(Date.now() + estimatedDays * 24 * 60 * 60 * 1000).toLocaleDateString('es-ES');

  const newOrder: Order = {
    id: orderId,
    items: cart,
    subtotal,
    shippingCost,
    tax,
    total,
    totalWeight,
    totalVolume,
    address,
    payment: {
      method: payment.method as any,
      cardHolder: payment.cardHolder,
      cardNumber: payment.cardNumber ? "•••• •••• •••• " + payment.cardNumber.slice(-4) : undefined,
      lineOfCreditId: payment.lineOfCreditId,
      pagoMovilPhone: payment.pagoMovilPhone,
      pagoMovilRif: payment.pagoMovilRif,
      pagoMovilBank: payment.pagoMovilBank,
      pagoMovilReference: payment.pagoMovilReference
    },
    status: OrderStatus.PENDING,
    trackingNumber,
    estimatedDelivery,
    createdAt: new Date().toLocaleString('es-ES'),
    vehicleAssigned,
    routeDistanceKm: destHub.distanceKm
  };

  orders.unshift(newOrder); // Add to the top of list
  
  // Push first log entry
  if (payment.method === "PAGO_MOVIL") {
    addLog(orderId, `Pago Móvil validado por Clearing interbancario. Emisor: ${payment.pagoMovilPhone} (RIF/CI: ${payment.pagoMovilRif}) del banco ${payment.pagoMovilBank}. Ref: #${payment.pagoMovilReference}.`, "success");
  } else {
    addLog(orderId, "Orden colocada en pasarela de distribución. Transacción financiera confirmada con éxito.", "success");
  }
  addLog(orderId, `Logística automatizada inicializada: cubicación calculada en ${totalVolume.toFixed(2)} m³ y ${totalWeight.toLocaleString('es-ES')} kg totales (Tons: ${(totalWeight/1000).toFixed(2)}t).`, "info");
  addLog(orderId, `Ruta despachada: Central HUB Caracas -> ${address.city} (${destHub.distanceKm} km). Compañía fletadora asigna ${getVehicleLabel(vehicleAssigned)} en patio central.`, "info");

  res.json({ success: true, order: newOrder });
});

// Logistics metrics summary route
app.get("/api/logistics/summary", (req, res) => {
  let totalTonsShipped = 0;
  let activeVehicles = 0;
  const vehicleCounts = {
    [VehicleType.LIGHT_VAN]: 0,
    [VehicleType.RIGID_TRUCK]: 0,
    [VehicleType.FLATBED_TRUCK]: 0,
    [VehicleType.HEAVY_TRAILER]: 0
  };

  orders.forEach(o => {
    totalTonsShipped += o.totalWeight / 1000;
    if (o.status !== OrderStatus.DELIVERED) {
      activeVehicles++;
      vehicleCounts[o.vehicleAssigned]++;
    }
  });

  res.json({
    totalTonsShipped: Math.round(totalTonsShipped * 100) / 100,
    activeVehiclesInTransit: activeVehicles,
    totalOrders: orders.length,
    activeFleetUsage: vehicleCounts
  });
});

// Vite middleware for dev mode & production routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
