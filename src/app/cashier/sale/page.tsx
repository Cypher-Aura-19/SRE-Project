"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";
import { Search, Plus, Minus, Trash2, CreditCard, Banknote, Tag, ShoppingCart, Check, ArrowLeft, Sparkles, Package } from "lucide-react";

interface Item {
  id: number;
  name: string;
  price: number;
  quantity: number;
}

interface CartItem extends Item {
  cartQty: number;
}

export default function SalePage() {
  const router = useRouter();
  const { user, loading, logout, authFetch } = useAuth("Cashier");
  const [items, setItems] = useState<Item[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentType, setPaymentType] = useState<"CASH" | "CARD">("CASH");
  const [cashAmount, setCashAmount] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!loading && user) fetchItems();
  }, [loading, user]);

  const fetchItems = async () => {
    const res = await authFetch("/api/items?rental=false");
    if (res.ok) setItems(await res.json());
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.cartQty, 0);
  const discountAmount = subtotal * discount;
  const tax = (subtotal - discountAmount) * 0.06;
  const total = subtotal - discountAmount + tax;

  const addToCart = (item: Item) => {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      if (existing.cartQty >= item.quantity) {
        setError("Not enough stock");
        setTimeout(() => setError(""), 2000);
        return;
      }
      setCart(cart.map((c) => (c.id === item.id ? { ...c, cartQty: c.cartQty + 1 } : c)));
    } else {
      setCart([...cart, { ...item, cartQty: 1 }]);
    }
  };

  const updateQty = (id: number, delta: number) => {
    const item = cart.find((c) => c.id === id);
    if (!item) return;
    const newQty = item.cartQty + delta;
    if (newQty < 1) {
      setCart(cart.filter((c) => c.id !== id));
    } else if (newQty <= items.find((i) => i.id === id)!.quantity) {
      setCart(cart.map((c) => (c.id === id ? { ...c, cartQty: newQty } : c)));
    }
  };

  const applyCoupon = async () => {
    if (!couponCode) return;
    const res = await authFetch("/api/coupons/validate", {
      method: "POST",
      body: JSON.stringify({ code: couponCode }),
    });
    const data = await res.json();
    if (data.valid) {
      setDiscount(data.discount);
      setError("");
    } else {
      setError("Invalid coupon code");
      setDiscount(0);
    }
  };

  const processPayment = async () => {
    if (cart.length === 0) return;
    setProcessing(true);
    setError("");

    const payload: Record<string, unknown> = {
      items: cart.map((c) => ({ itemId: c.id, quantity: c.cartQty })),
      paymentType,
      couponCode: discount > 0 ? couponCode : undefined,
    };

    if (paymentType === "CASH") {
      const cash = parseFloat(cashAmount);
      if (isNaN(cash) || cash < total) {
        setError("Insufficient cash amount");
        setProcessing(false);
        return;
      }
      payload.cashAmount = cash;
    } else {
      if (cardNumber.length !== 16) {
        setError("Card number must be 16 digits");
        setProcessing(false);
        return;
      }
      payload.cardNumber = cardNumber;
    }

    const res = await authFetch("/api/sales", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = await res.json();
      alert(
        `Sale Complete!\n\nTotal: ${formatCurrency(data.sale.total)}${
          paymentType === "CASH" ? `\nChange: ${formatCurrency(data.change)}` : ""
        }`
      );
      router.push("/cashier");
    } else {
      const data = await res.json();
      setError(data.error);
    }
    setProcessing(false);
  };

  const filteredItems = items.filter(
    (i) => i.quantity > 0 && (i.name.toLowerCase().includes(search.toLowerCase()) || i.id.toString().includes(search))
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-cream">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-olive border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream">
      <Sidebar user={user} onLogout={logout} />

      <main className="pl-64">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" size="icon" onClick={() => router.push("/cashier")} className="hover:bg-olive-50">
              <ArrowLeft className="h-5 w-5 text-olive" />
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-olive">New Sale</h1>
              <p className="text-olive-400 text-sm">Add items and process payment</p>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-sm">{error}</div>
          )}

          <div className="grid grid-cols-5 gap-4">
            {/* Items List */}
            <div className="col-span-3">
              <Card className="border-olive-100">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <CardTitle className="text-base font-medium text-olive flex items-center gap-2">
                      <Package className="h-4 w-4 text-olive-400" />
                      Products
                    </CardTitle>
                    <Badge variant="secondary">{filteredItems.length} available</Badge>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-olive-300" />
                    <Input
                      placeholder="Search by name or ID..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9 bg-cream border-olive-200"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-2">
                    {filteredItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => addToCart(item)}
                        className="p-4 rounded-lg border border-olive-100 bg-white hover:border-olive hover:shadow-sm cursor-pointer transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-olive">{item.name}</p>
                            <p className="text-lg font-semibold text-olive mt-1">{formatCurrency(item.price)}</p>
                          </div>
                          <Badge variant={item.quantity > 10 ? "secondary" : "warning"} className="text-xs">
                            {item.quantity} left
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Cart */}
            <div className="col-span-2">
              <Card className="border-olive-100 sticky top-6">
                <CardHeader className="pb-4 border-b border-olive-100">
                  <CardTitle className="flex items-center justify-between text-base font-medium text-olive">
                    <span className="flex items-center gap-2">
                      <ShoppingCart className="h-4 w-4 text-olive-400" />
                      Cart
                    </span>
                    <Badge variant="secondary">{cart.length} items</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 space-y-4">
                  {cart.length === 0 ? (
                    <div className="text-center py-8">
                      <ShoppingCart className="h-8 w-8 text-olive-200 mx-auto mb-2" />
                      <p className="text-olive-400 text-sm">Cart is empty</p>
                      <p className="text-xs text-olive-300 mt-1">Click on products to add them</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2 max-h-[200px] overflow-y-auto">
                        {cart.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-olive-50">
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-olive text-sm truncate">{item.name}</p>
                              <p className="text-xs text-olive-400">{formatCurrency(item.price)} × {item.cartQty}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="icon" className="h-7 w-7 border-olive-200 hover:bg-olive-100" onClick={() => updateQty(item.id, -1)}>
                                <Minus className="h-3 w-3 text-olive" />
                              </Button>
                              <span className="w-7 text-center font-medium text-olive text-sm">{item.cartQty}</span>
                              <Button variant="outline" size="icon" className="h-7 w-7 border-olive-200 hover:bg-olive-100" onClick={() => updateQty(item.id, 1)}>
                                <Plus className="h-3 w-3 text-olive" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-red-50" onClick={() => setCart(cart.filter((c) => c.id !== item.id))}>
                                <Trash2 className="h-4 w-4 text-red-500" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Coupon */}
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-olive-300" />
                          <Input
                            placeholder="Coupon code"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                            className="pl-9 bg-cream border-olive-200"
                          />
                        </div>
                        <Button variant="outline" onClick={applyCoupon} className="border-olive-200 text-olive hover:bg-olive-50">
                          Apply
                        </Button>
                      </div>
                      {discount > 0 && (
                        <div className="flex items-center justify-between text-emerald-600 text-sm bg-emerald-50 p-2 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4" />
                            <span>{(discount * 100).toFixed(0)}% off applied!</span>
                          </div>
                          <button 
                            onClick={() => { setDiscount(0); setCouponCode(""); }}
                            className="text-xs text-olive-400 hover:text-red-500"
                          >
                            Remove
                          </button>
                        </div>
                      )}

                      {/* Totals */}
                      <div className="space-y-2 pt-4 border-t border-olive-100">
                        <div className="flex justify-between text-sm">
                          <span className="text-olive-400">Subtotal</span>
                          <span className="text-olive">{formatCurrency(subtotal)}</span>
                        </div>
                        {discount > 0 && (
                          <div className="flex justify-between text-sm text-emerald-600">
                            <span>Discount ({(discount * 100).toFixed(0)}%)</span>
                            <span>-{formatCurrency(discountAmount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-sm">
                          <span className="text-olive-400">Tax (6%)</span>
                          <span className="text-olive">{formatCurrency(tax)}</span>
                        </div>
                        <div className="flex justify-between text-lg font-semibold pt-3 border-t border-olive-100">
                          <span className="text-olive">Total</span>
                          <span className="text-olive">{formatCurrency(total)}</span>
                        </div>
                      </div>

                      <Button className="w-full h-11 bg-olive hover:bg-olive-dark text-cream" onClick={() => setShowPayment(true)}>
                        Proceed to Payment
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Payment Modal */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-lg text-olive">Payment - {formatCurrency(total)}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setPaymentType("CASH")}
                className={`p-5 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  paymentType === "CASH" ? "border-olive bg-olive-50" : "border-olive-200 hover:border-olive-300"
                }`}
              >
                <Banknote className={`h-6 w-6 ${paymentType === "CASH" ? "text-olive" : "text-olive-300"}`} />
                <span className={`font-medium text-sm ${paymentType === "CASH" ? "text-olive" : "text-olive-400"}`}>Cash</span>
              </button>
              <button
                onClick={() => setPaymentType("CARD")}
                className={`p-5 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  paymentType === "CARD" ? "border-olive bg-olive-50" : "border-olive-200 hover:border-olive-300"
                }`}
              >
                <CreditCard className={`h-6 w-6 ${paymentType === "CARD" ? "text-olive" : "text-olive-300"}`} />
                <span className={`font-medium text-sm ${paymentType === "CARD" ? "text-olive" : "text-olive-400"}`}>Card</span>
              </button>
            </div>

            {paymentType === "CASH" ? (
              <div className="space-y-2">
                <label className="text-sm font-medium text-olive">Cash Amount</label>
                <Input
                  type="number"
                  step="0.01"
                  value={cashAmount}
                  onChange={(e) => setCashAmount(e.target.value)}
                  placeholder="Enter cash amount"
                  className="bg-cream border-olive-200"
                />
                {parseFloat(cashAmount) >= total && (
                  <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 p-3 rounded-lg">
                    <Check className="h-5 w-5" />
                    <span className="font-medium">Change: {formatCurrency(parseFloat(cashAmount) - total)}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-sm font-medium text-olive">Card Number</label>
                <Input
                  maxLength={16}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ""))}
                  placeholder="16-digit card number"
                  className="bg-cream border-olive-200 tracking-wider"
                />
              </div>
            )}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setShowPayment(false)} className="flex-1 border-olive-200 text-olive hover:bg-olive-50">
              Cancel
            </Button>
            <Button onClick={processPayment} disabled={processing} className="flex-1 bg-olive hover:bg-olive-dark text-cream">
              {processing ? "Processing..." : "Confirm Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
