"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate, formatPhone } from "@/lib/utils";
import { Search, Phone, Package, RotateCcw, AlertTriangle, CheckCircle, ArrowLeft, Trash2, Hash } from "lucide-react";

interface Item {
  id: number;
  name: string;
  price: number;
}

interface RentalItem {
  id: number;
  quantity: number;
  price: number;
  item: Item;
}

interface Rental {
  id: number;
  dueDate: string;
  status: string;
  total: number;
  items: RentalItem[];
  customer: { phone: string };
}

interface CartItem extends Item {
  cartQty: number;
}

export default function ReturnPage() {
  const router = useRouter();
  const { user, loading, logout, authFetch } = useAuth("Cashier");
  const [returnType, setReturnType] = useState<"RENTAL_RETURN" | "UNSATISFACTORY" | null>(null);

  // Rental return state
  const [activeRentals, setActiveRentals] = useState<Rental[]>([]);
  const [filteredRentals, setFilteredRentals] = useState<Rental[]>([]);
  const [rentalSearch, setRentalSearch] = useState("");
  const [selectedRental, setSelectedRental] = useState<Rental | null>(null);
  const [loadingRentals, setLoadingRentals] = useState(false);

  // Unsatisfactory return state
  const [items, setItems] = useState<Item[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");

  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (!loading && user && returnType === "UNSATISFACTORY") {
      fetchItems();
    }
    if (!loading && user && returnType === "RENTAL_RETURN") {
      fetchActiveRentals();
    }
  }, [loading, user, returnType]);

  useEffect(() => {
    if (rentalSearch) {
      const searchLower = rentalSearch.toLowerCase();
      setFilteredRentals(
        activeRentals.filter(
          (r) =>
            r.id.toString().includes(searchLower) ||
            r.customer.phone.includes(searchLower) ||
            r.items.some((ri) => ri.item.name.toLowerCase().includes(searchLower))
        )
      );
    } else {
      setFilteredRentals(activeRentals);
    }
  }, [rentalSearch, activeRentals]);

  const fetchActiveRentals = async () => {
    setLoadingRentals(true);
    const res = await authFetch("/api/rentals?status=ACTIVE");
    if (res.ok) {
      const data = await res.json();
      setActiveRentals(data);
      setFilteredRentals(data);
    }
    setLoadingRentals(false);
  };

  const fetchItems = async () => {
    const res = await authFetch("/api/items?rental=false");
    if (res.ok) {
      const data = await res.json();
      setItems(data);
    }
  };

  const processRentalReturn = async () => {
    if (!selectedRental) return;
    setProcessing(true);
    setError("");

    const res = await authFetch("/api/returns", {
      method: "POST",
      body: JSON.stringify({
        rentalId: selectedRental.id,
        reason: "RENTAL_RETURN",
      }),
    });

    if (res.ok) {
      const data = await res.json();
      let message = "Rental returned successfully!";
      if (data.daysLate > 0) {
        message += `\n\nDays Late: ${data.daysLate}\nLate Fee: ${formatCurrency(data.lateFee)}`;
      }
      alert(message);
      router.push("/cashier");
    } else {
      const data = await res.json();
      setError(data.error);
    }
    setProcessing(false);
  };

  const addToCart = (item: Item) => {
    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      setCart(cart.map((c) => (c.id === item.id ? { ...c, cartQty: c.cartQty + 1 } : c)));
    } else {
      setCart([...cart, { ...item, cartQty: 1 }]);
    }
  };

  const refundTotal = cart.reduce((sum, item) => sum + item.price * item.cartQty, 0);

  const processUnsatisfactoryReturn = async () => {
    if (cart.length === 0) return;
    setProcessing(true);
    setError("");

    const res = await authFetch("/api/returns", {
      method: "POST",
      body: JSON.stringify({
        items: cart.map((c) => ({ itemId: c.id, quantity: c.cartQty })),
        reason: "UNSATISFACTORY",
      }),
    });

    if (res.ok) {
      const data = await res.json();
      alert(`Return processed!\n\nRefund Amount: ${formatCurrency(data.refund)}`);
      router.push("/cashier");
    } else {
      const data = await res.json();
      setError(data.error);
    }
    setProcessing(false);
  };

  const resetState = () => {
    setReturnType(null);
    setSelectedRental(null);
    setRentalSearch("");
    setError("");
    setCart([]);
    setSearch("");
  };

  const filteredItems = items.filter(
    (i) => i.name.toLowerCase().includes(search.toLowerCase()) || i.id.toString().includes(search)
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-cream">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-olive border-t-transparent"></div>
      </div>
    );
  }

  // Return type selection
  if (!returnType) {
    return (
      <div className="min-h-screen bg-cream">
        <Sidebar user={user} onLogout={logout} />
        <main className="pl-64">
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <Button variant="ghost" size="icon" onClick={() => router.push("/cashier")} className="hover:bg-olive-50">
                <ArrowLeft className="h-5 w-5 text-olive" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-olive">Process Return</h1>
                <p className="text-olive-400 text-sm">Select the type of return</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-2xl">
              <Card
                className="border-2 border-olive-100 cursor-pointer hover:border-olive hover:shadow-sm transition-all"
                onClick={() => setReturnType("RENTAL_RETURN")}
              >
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 rounded-xl bg-olive-50 flex items-center justify-center mx-auto mb-4">
                    <Package className="h-6 w-6 text-olive" />
                  </div>
                  <h3 className="text-base font-semibold text-olive">Rental Return</h3>
                  <p className="text-sm text-olive-400 mt-1">Return rented equipment</p>
                </CardContent>
              </Card>

              <Card
                className="border-2 border-olive-100 cursor-pointer hover:border-olive hover:shadow-sm transition-all"
                onClick={() => setReturnType("UNSATISFACTORY")}
              >
                <CardContent className="p-6 text-center">
                  <div className="w-14 h-14 rounded-xl bg-olive-50 flex items-center justify-center mx-auto mb-4">
                    <RotateCcw className="h-6 w-6 text-olive" />
                  </div>
                  <h3 className="text-base font-semibold text-olive">Product Return</h3>
                  <p className="text-sm text-olive-400 mt-1">Refund purchased items</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Rental Return Flow
  if (returnType === "RENTAL_RETURN") {
    return (
      <div className="min-h-screen bg-cream">
        <Sidebar user={user} onLogout={logout} />
        <main className="pl-64">
          <div className="p-6">
            <div className="flex items-center gap-4 mb-6">
              <Button variant="ghost" size="icon" onClick={resetState} className="hover:bg-olive-50">
                <ArrowLeft className="h-5 w-5 text-olive" />
              </Button>
              <div>
                <h1 className="text-xl font-semibold text-olive">Rental Return</h1>
                <p className="text-olive-400 text-sm">
                  {selectedRental ? `Rental #${selectedRental.id}` : "Select a rental to return"}
                </p>
              </div>
            </div>

            {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

            {!selectedRental ? (
              <div className="max-w-3xl">
                <Card className="border-olive-100">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between mb-4">
                      <CardTitle className="text-base font-medium text-olive flex items-center gap-2">
                        <Package className="h-4 w-4 text-olive-400" />
                        Active Rentals
                      </CardTitle>
                      <Badge variant="secondary">{filteredRentals.length} rentals</Badge>
                    </div>
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-olive-300" />
                      <Input
                        placeholder="Search by rental ID, phone, or item name..."
                        value={rentalSearch}
                        onChange={(e) => setRentalSearch(e.target.value)}
                        className="pl-9 bg-cream border-olive-200"
                      />
                    </div>
                  </CardHeader>
                  <CardContent>
                    {loadingRentals ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-2 border-olive border-t-transparent mx-auto"></div>
                        <p className="mt-3 text-olive-400 text-sm">Loading rentals...</p>
                      </div>
                    ) : filteredRentals.length === 0 ? (
                      <div className="text-center py-8">
                        <Package className="h-8 w-8 text-olive-200 mx-auto mb-2" />
                        <p className="text-olive-400 text-sm">
                          {rentalSearch ? "No rentals match your search" : "No active rentals"}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-[500px] overflow-y-auto">
                        {filteredRentals.map((rental) => {
                          const isOverdue = new Date(rental.dueDate) < new Date();
                          return (
                            <div
                              key={rental.id}
                              onClick={() => setSelectedRental(rental)}
                              className="p-4 rounded-lg border border-olive-100 bg-white hover:border-olive hover:shadow-sm cursor-pointer transition-all"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="font-semibold text-olive flex items-center gap-1">
                                      <Hash className="h-4 w-4" />
                                      {rental.id}
                                    </span>
                                    {isOverdue ? (
                                      <Badge variant="destructive" className="flex items-center gap-1">
                                        <AlertTriangle className="h-3 w-3" />
                                        Overdue
                                      </Badge>
                                    ) : (
                                      <Badge variant="success">Active</Badge>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-4 text-sm text-olive-400 mb-2">
                                    <span className="flex items-center gap-1">
                                      <Phone className="h-3 w-3" />
                                      {formatPhone(rental.customer.phone)}
                                    </span>
                                    <span>Due: {formatDate(rental.dueDate)}</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    {rental.items.map((ri) => (
                                      <Badge key={ri.id} variant="secondary" className="text-xs">
                                        {ri.item.name} x{ri.quantity}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                                <p className="text-lg font-semibold text-olive ml-4">{formatCurrency(rental.total)}</p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="max-w-2xl">
                <Card className="border-olive-100">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base text-olive">
                      <CheckCircle className="h-5 w-5 text-olive" />
                      Confirm Return - Rental #{selectedRental.id}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-2 text-sm text-olive-400">
                      <Phone className="h-4 w-4" />
                      Customer: {formatPhone(selectedRental.customer.phone)}
                    </div>
                    
                    <div className="space-y-2">
                      {selectedRental.items.map((ri) => (
                        <div key={ri.id} className="flex justify-between p-3 rounded-lg bg-olive-50">
                          <span className="text-olive">{ri.item.name} x{ri.quantity}</span>
                          <span className="font-medium text-olive">{formatCurrency(ri.price * ri.quantity)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="p-4 rounded-lg bg-olive-50 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-olive-400">Due Date</span>
                        <span className="text-olive">{formatDate(selectedRental.dueDate)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-olive-400">Total</span>
                        <span className="font-medium text-olive">{formatCurrency(selectedRental.total)}</span>
                      </div>
                      {new Date(selectedRental.dueDate) < new Date() && (
                        <div className="flex justify-between text-red-600 text-sm pt-2 border-t border-olive-200">
                          <span>Status</span>
                          <span className="font-medium">OVERDUE - Late fees apply (10%/day)</span>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <Button variant="outline" className="flex-1 border-olive-200 text-olive hover:bg-olive-50" onClick={() => setSelectedRental(null)}>
                        Back
                      </Button>
                      <Button className="flex-1 bg-olive hover:bg-olive-dark text-cream" onClick={processRentalReturn} disabled={processing}>
                        {processing ? "Processing..." : "Confirm Return"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // Unsatisfactory Return Flow
  return (
    <div className="min-h-screen bg-cream">
      <Sidebar user={user} onLogout={logout} />
      <main className="pl-64">
        <div className="p-6">
          <div className="flex items-center gap-4 mb-6">
            <Button variant="ghost" size="icon" onClick={resetState} className="hover:bg-olive-50">
              <ArrowLeft className="h-5 w-5 text-olive" />
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-olive">Product Return</h1>
              <p className="text-olive-400 text-sm">Select items to refund</p>
            </div>
          </div>

          {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

          <div className="grid grid-cols-5 gap-4">
            <div className="col-span-3">
              <Card className="border-olive-100">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <CardTitle className="text-base font-medium text-olive flex items-center gap-2">
                      <Package className="h-4 w-4 text-olive-400" />
                      Products
                    </CardTitle>
                    <Badge variant="secondary">{filteredItems.length} items</Badge>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-olive-300" />
                    <Input
                      placeholder="Search items..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-9 bg-cream border-olive-200"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3 max-h-[500px] overflow-y-auto">
                    {filteredItems.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => addToCart(item)}
                        className="p-4 rounded-lg border border-olive-100 bg-white hover:border-olive hover:shadow-sm cursor-pointer transition-all"
                      >
                        <p className="font-medium text-olive">{item.name}</p>
                        <p className="text-lg font-semibold text-olive mt-1">{formatCurrency(item.price)}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="col-span-2">
              <Card className="border-olive-100 sticky top-6">
                <CardHeader className="pb-4 border-b border-olive-100">
                  <CardTitle className="flex items-center justify-between text-base font-medium text-olive">
                    <span className="flex items-center gap-2">
                      <RotateCcw className="h-4 w-4 text-olive-400" />
                      Return Items
                    </span>
                    <Badge variant="secondary">{cart.length} items</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 space-y-4">
                  {cart.length === 0 ? (
                    <div className="text-center py-8">
                      <RotateCcw className="h-8 w-8 text-olive-200 mx-auto mb-2" />
                      <p className="text-olive-400 text-sm">No items selected</p>
                      <p className="text-xs text-olive-300 mt-1">Click on products to add them</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2 max-h-[200px] overflow-y-auto">
                        {cart.map((item) => (
                          <div key={item.id} className="flex items-center justify-between p-3 rounded-lg bg-olive-50">
                            <div>
                              <p className="font-medium text-olive text-sm">{item.name}</p>
                              <p className="text-xs text-olive-400">{formatCurrency(item.price)} x {item.cartQty}</p>
                            </div>
                            <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-red-50" onClick={() => setCart(cart.filter((c) => c.id !== item.id))}>
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        ))}
                      </div>

                      <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200">
                        <div className="flex justify-between text-lg font-semibold text-emerald-700">
                          <span>Refund Amount</span>
                          <span>{formatCurrency(refundTotal)}</span>
                        </div>
                      </div>

                      <Button className="w-full h-11 bg-olive hover:bg-olive-dark text-cream" onClick={processUnsatisfactoryReturn} disabled={processing}>
                        {processing ? "Processing..." : "Process Refund"}
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
