/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Product, CartItem, ShippingAddress, PaymentMethod, Order, OrderStatus } from "./types";
import ProductCard from "./components/ProductCard";
import InventoryBoard from "./components/InventoryBoard";
import CheckoutForm from "./components/CheckoutForm";
import LogisticsFleetTracker from "./components/LogisticsFleetTracker";
import { 
  Building2, 
  ShoppingCart, 
  Package, 
  Truck, 
  Settings, 
  AlertCircle, 
  TrendingUp, 
  CheckCircle,
  HelpCircle,
  Coins,
  ArrowRight,
  Sparkles,
  Layers,
  BarChart4
} from "lucide-react";

export default function App() {
  // Navigation: "marketplace" | "inventory" | "logistics"
  const [activeTab, setActiveTab] = useState<"marketplace" | "inventory" | "logistics">("marketplace");
  
  // App state
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // Loaders
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);
  const [isUpdatingStockId, setIsUpdatingStockId] = useState<string | null>(null);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [isDemoNotificationOpen, setIsDemoNotificationOpen] = useState(true);
  const [errorText, setErrorText] = useState("");

  // Real-time stock alerts banner toggle
  const lowStockAlert = products.some(p => p.stock < 50);

  // Initial Fetches
  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error("Error fetching products", e);
      setErrorText("No se pudo conectar al servidor de inventario central.");
    } finally {
      setIsLoadingProducts(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (e) {
      console.error("Error fetching orders", e);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOrders();

    // Polling stocks every 6 seconds to show dynamic "real-time inventory management"
    const interval = setInterval(() => {
      fetchProducts();
      fetchOrders();
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  // Cart operations
  const handleAddToCart = (product: Product) => {
    if (product.stock === 0) return;
    
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      const currentQtyInCart = existing ? existing.quantity : 0;
      
      if (currentQtyInCart >= product.stock) {
        alert(`No hay suficiente stock. Límite transaccional actual: ${product.stock} ${product.unit}.`);
        return prev;
      }

      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (productId: string, qty: number) => {
    const prod = products.find(p => p.id === productId);
    if (!prod) return;

    if (qty > prod.stock) {
      alert(`No hay suficiente stock disponible. Límite máximo: ${prod.stock} ${prod.unit}.`);
      return;
    }

    if (qty <= 0) {
      setCart(prev => prev.filter(item => item.product.id !== productId));
      return;
    }

    setCart(prev =>
      prev.map(item =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  // Restocking action (Admin console)
  const handleRestock = async (productId: string, amount: number) => {
    setIsUpdatingStockId(productId);
    try {
      const res = await fetch("/api/products/restock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: productId, amount })
      });
      if (res.ok) {
        await fetchProducts(); // instantly reload stocks
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsUpdatingStockId(null);
    }
  };

  // Submit secure B2B Checkout Order
  const handleCheckoutSubmit = async (
    address: ShippingAddress, 
    payment: { 
      method: PaymentMethod; 
      cardHolder?: string; 
      cardNumber?: string; 
      lineOfCreditId?: string;
      pagoMovilPhone?: string;
      pagoMovilRif?: string;
      pagoMovilBank?: string;
      pagoMovilReference?: string;
    }
  ) => {
    setIsSubmittingOrder(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart, address, payment })
      });

      if (res.ok) {
        const data = await res.json();
        setCart([]); // Reset Cart
        setIsCheckoutOpen(false); // Close Modal
        await fetchProducts(); // Reload stocks
        await fetchOrders(); // Reload orders
        
        // Auto-redirect to Fleet Tracking tab to see the shipment progress!
        setActiveTab("logistics");
        
        // Direct confirmation
        alert(`¡Orden Procesada! Guía nacional #${data.order.id} asignada y despachándose.`);
      } else {
        const err = await res.json();
        alert(`Error al procesar el despacho: ${err.error}`);
      }
    } catch (e) {
      console.error(e);
      alert("Error crítico de red al procesar pasarela logístca.");
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Manual fast-forward of order state in GPS demo
  const handleAdvanceOrder = async (orderId: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/advance`, {
        method: "POST"
      });
      if (res.ok) {
        await fetchOrders(); // refresh
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Cart Metrics
  let cartSubtotal = 0;
  let cartWeight = 0;
  let cartVolume = 0;
  cart.forEach(item => {
    cartSubtotal += item.product.price * item.quantity;
    cartWeight += item.product.weightPerUnit * item.quantity;
    cartVolume += item.product.volumePerUnit * item.quantity;
  });

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 selection:bg-orange-500 selection:text-white">
      
      {/* Top Warning Banner for low stock simulation */}
      {lowStockAlert && (
        <div className="bg-orange-600/90 backdrop-blur text-white px-4 py-2 text-center text-xs font-mono font-bold flex items-center justify-center gap-2 relative border-b border-orange-700/50">
          <AlertCircle size={14} className="shrink-0 animate-pulse" />
          <span>SISTEMA DE ALERTA IND: Suministro estructural en límites mínimos. Use el panel de inventario para forzar reabastecimiento.</span>
        </div>
      )}

      {/* Primary header bar holding commercial brand and tools tabs */}
      <header className="sticky top-0 z-45 bg-slate-900 text-slate-100 border-b border-slate-800/80 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand Logo & Portal tag */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded bg-orange-600 flex items-center justify-center text-white font-display font-black text-lg shadow-md border border-orange-500/30">
              C
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-display font-bold text-base tracking-tight text-white leading-none">
                  ConstruSuministros Venezuela
                </h1>
                <span className="bg-slate-950 text-orange-400 text-[9px] font-mono px-2 py-0.5 rounded border border-slate-800 font-bold uppercase tracking-wider">
                  Industrial B2B
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 font-medium">
                Suministro directo, inventarios en tiempo real y despacho de fletes pesados
              </p>
            </div>
          </div>

          {/* Core Navigation Tabs */}
          <nav className="flex bg-slate-950 border border-slate-800 p-0.5 rounded">
            <button
              onClick={() => setActiveTab("marketplace")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold font-mono tracking-tight transition-all uppercase ${
                activeTab === "marketplace"
                  ? "bg-orange-600 text-white shadow-sm border border-orange-500/25"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Package size={13} />
              <span>Tienda Obra</span>
            </button>

            <button
              onClick={() => setActiveTab("inventory")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold font-mono tracking-tight transition-all uppercase ${
                activeTab === "inventory"
                  ? "bg-orange-600 text-white shadow-sm border border-orange-500/25"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BarChart4 size={13} />
              <span>Inventario</span>
            </button>

            <button
              onClick={() => setActiveTab("logistics")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold font-mono tracking-tight transition-all uppercase ${
                activeTab === "logistics"
                  ? "bg-orange-600 text-white shadow-sm border border-orange-500/25"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Truck size={13} />
              <span>Flotas &amp; Flete</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Demo Helper Guide Box */}
        {isDemoNotificationOpen && (
          <div className="bg-slate-900 border-l-4 border-orange-500 rounded p-4 mb-6 relative shadow-md flex gap-3 text-xs leading-relaxed text-slate-300 border border-slate-800">
            <div className="shrink-0 bg-slate-950 border border-slate-800 h-8 w-8 rounded flex items-center justify-center text-orange-500 font-mono font-bold">
              SYS
            </div>
            <div>
              <div className="flex justify-between items-center pr-4">
                <span className="font-bold text-white font-display">SYS: SISTEMA INTEGRADO DE SUMINISTRO INDUSTRIAL (B2B)</span>
                <button 
                  onClick={() => setIsDemoNotificationOpen(false)}
                  className="absolute right-3 top-3 text-slate-500 hover:text-white font-mono text-xs"
                >
                  ✕
                </button>
              </div>
              <p className="mt-1 text-slate-450 text-[11px] leading-relaxed">
                Flujo de integración en tiempo real: 
                <strong> 1) Panel de Pedidos:</strong> Sume materiales viendo el arqueo volumétrico e hidráulico.
                <strong> 2) Pasarela Integrada:</strong> Al confirmar, se calcula el flete con base a toneladas asignando el automotor correspondiente.  
                <strong> 3) Rastreador Satelital:</strong> Avance los estados para probar la simulación dinámica de despacho de fletes pesados nacionales.
              </p>
            </div>
          </div>
        )}

        {/* Tab Layout selectors rendering */}
        {activeTab === "marketplace" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Products catalog list - grid spanning 8 units */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-display font-bold text-lg text-white">Catálogo de Suministros Homologados</h3>
                  <p className="text-xs text-slate-400">Materiales estructurales certificados para edificación pesada y vial.</p>
                </div>
                
                <span className="text-[10px] font-mono text-slate-400 uppercase bg-slate-900 border border-slate-800 rounded px-2.5 py-1">
                  Estándar de Calidad ISO 9001
                </span>
              </div>

              {isLoadingProducts ? (
                <div className="h-60 flex items-center justify-center text-xs font-mono text-slate-500">
                  <span className="animate-pulse">Consultando sensores de stock central...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onAddToCart={handleAddToCart}
                      cartQuantity={cart.find(item => item.product.id === product.id)?.quantity || 0}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Live construction order cart - Sidebar 4 units */}
            <div className="lg:col-span-4">
              <div className="sticky top-24 bg-slate-900 text-slate-200 border border-slate-800 rounded-lg shadow-xl overflow-hidden flex flex-col">
                <div className="p-4 border-b border-slate-800 bg-slate-950 flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="text-orange-500" size={16} />
                    <span className="font-display font-semibold text-xs tracking-wide uppercase text-slate-200">Cubicación de Despacho</span>
                  </div>
                  <span className="bg-orange-500/10 text-orange-400 border border-orange-500/20 text-[10px] font-bold font-mono px-2 py-0.5 rounded">
                    {cart.reduce((count, item) => count + item.quantity, 0)} Insumos
                  </span>
                </div>

                {cart.length === 0 ? (
                  <div className="p-20 text-center text-xs text-slate-500 space-y-4">
                    <div className="h-12 w-12 rounded border border-dashed border-slate-800 mx-auto flex items-center justify-center text-slate-655 text-lg font-mono">
                      Ø
                    </div>
                    <p className="leading-relaxed text-[11px]">
                      El configurador de flete hidráulico está desocupado. Añada materiales estructurales del catálogo para calcular el arqueo.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="p-4 divide-y divide-slate-800 max-h-[290px] overflow-y-auto">
                      {cart.map((item) => (
                        <div key={item.product.id} className="py-3 flex justify-between items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-xs text-white truncate">{item.product.name}</h4>
                            <span className="text-[10px] font-mono text-slate-400 mt-0.5 block">
                              Vol: {item.product.volumePerUnit} m³ | Peso: {item.product.weightPerUnit} kg x {item.product.unit.slice(0, -1)}
                            </span>
                          </div>

                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            {/* Qty control incrementers */}
                            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 select-none text-[11px] font-mono font-bold">
                              <button
                                onClick={() => handleUpdateCartQty(item.product.id, item.quantity - 1)}
                                className="hover:text-orange-500 px-1 font-bold text-xs"
                              >
                                -
                              </button>
                              <span className="text-slate-300">{item.quantity}</span>
                              <button
                                onClick={() => handleAddToCart(item.product)}
                                className="hover:text-orange-500 px-1 font-bold text-xs"
                              >
                                +
                              </button>
                            </div>
                            
                            <span className="font-mono text-[11px] font-bold text-orange-400">
                              ${(item.product.price * item.quantity).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Technical Load summary indicators */}
                    <div className="p-4 bg-slate-950/40 border-t border-slate-800 font-mono text-xs leading-relaxed space-y-2 text-slate-450">
                      <div className="flex justify-between items-baseline">
                        <span>Peso bruto acumulado:</span>
                        <span className="text-slate-300 font-bold font-mono">
                          {cartWeight >= 1000 ? `${(cartWeight / 1000).toFixed(2)} t` : `${cartWeight} kg`}
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline">
                        <span>Cubicaje volumétrico:</span>
                        <span className="text-slate-300 font-bold font-mono">{cartVolume.toFixed(2)} m³</span>
                      </div>
                      <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                        <span>Línea base materiales:</span>
                        <span className="text-white font-bold text-sm">${cartSubtotal.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
                      </div>
                    </div>

                    {/* Proceed to checkout trigger */}
                    <div className="p-4 bg-slate-950">
                      <button
                        onClick={() => setIsCheckoutOpen(true)}
                        className="w-full bg-orange-600 hover:bg-orange-500 text-white font-bold font-mono tracking-wider text-xs uppercase py-3 rounded flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                      >
                        <span>Emitir Orden &amp; Logística</span>
                        <ArrowRight size={13} strokeWidth={2.5} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Inventory manager - accessible to suppliers */}
        {activeTab === "inventory" && (
          <div className="max-w-4xl mx-auto space-y-6">
            <InventoryBoard
              products={products}
              onRestock={handleRestock}
              isUpdating={isUpdatingStockId}
            />
          </div>
        )}

        {/* Tab 3: Logistics dispatch manager, tracking details and order advance triggers */}
        {activeTab === "logistics" && (
          <div className="max-w-5xl mx-auto space-y-6">
            <LogisticsFleetTracker
              orders={orders}
              onAdvanceOrder={handleAdvanceOrder}
              onRefresh={fetchOrders}
            />
          </div>
        )}

        {/* Floating Checkout overlay */}
        {isCheckoutOpen && (
          <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-4xl my-auto animate-in fade-in zoom-in-95 duration-200">
              <CheckoutForm
                cart={cart}
                onSubmit={handleCheckoutSubmit}
                isSubmitting={isSubmittingOrder}
                onClose={() => setIsCheckoutOpen(false)}
              />
            </div>
          </div>
        )}
      </main>

      {/* Humble Footer containing licensing */}
      <footer className="bg-slate-900 border-t border-slate-800/80 text-slate-500 text-xs py-8 mt-12 font-mono">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <p className="text-slate-400">
            © 2026 CONSTRUSUMINISTROS VENEZUELA • PLANIFICACIÓN DE RECURSOS EMPRESARIALES (ERP/SIMS)
          </p>
          <p className="text-slate-600">
            Sensores de peso hidráulico: <strong className="text-emerald-400">EN LINEA</strong> • Algoritmo de flete nacional: <strong className="text-orange-400">V1.5.0-SIMULATED</strong>
          </p>
        </div>
      </footer>
    </div>
  );
}
