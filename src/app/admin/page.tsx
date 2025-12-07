"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCurrency } from "@/lib/utils";
import {
  DollarSign,
  ShoppingBag,
  Users,
  Package,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Clock,
  AlertCircle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

interface Sale {
  id: number;
  total: number;
  createdAt: string;
}

interface Rental {
  id: number;
  total: number;
  status: string;
  createdAt: string;
}

type TimePeriod = "today" | "weekly" | "monthly" | "yearly" | "all";

export default function AdminDashboard() {
  const { user, loading, logout, authFetch } = useAuth("Admin");
  const [timePeriod, setTimePeriod] = useState<TimePeriod>("today");
  const [allSales, setAllSales] = useState<Sale[]>([]);
  const [allRentals, setAllRentals] = useState<Rental[]>([]);
  const [filteredSales, setFilteredSales] = useState<Sale[]>([]);
  const [filteredRentals, setFilteredRentals] = useState<Rental[]>([]);
  const [chartData, setChartData] = useState<Array<{ name: string; sales: number; rentals: number }>>([]);
  const [totalEmployees, setTotalEmployees] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  const [lowStockItems, setLowStockItems] = useState(0);

  useEffect(() => {
    if (!loading && user) fetchStats();
  }, [loading, user]);

  useEffect(() => {
    filterDataByPeriod();
  }, [timePeriod, allSales, allRentals]);

  const fetchStats = async () => {
    try {
      const [salesRes, employeesRes, itemsRes, rentalsRes] = await Promise.all([
        authFetch("/api/sales"),
        authFetch("/api/employees"),
        authFetch("/api/items"),
        authFetch("/api/rentals"),
      ]);

      const sales: Sale[] = salesRes.ok ? await salesRes.json() : [];
      const employees = employeesRes.ok ? await employeesRes.json() : [];
      const items = itemsRes.ok ? await itemsRes.json() : [];
      const rentals: Rental[] = rentalsRes.ok ? await rentalsRes.json() : [];

      setAllSales(sales);
      setAllRentals(rentals);
      setTotalEmployees(employees.length);
      setTotalItems(items.length);
      setLowStockItems(items.filter((i: { quantity: number }) => i.quantity < 10).length);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  };

  const filterDataByPeriod = () => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    let filtered: Sale[] = [];
    let filteredR: Rental[] = [];

    switch (timePeriod) {
      case "today":
        filtered = allSales.filter((s) => new Date(s.createdAt) >= today);
        filteredR = allRentals.filter((r) => new Date(r.createdAt) >= today);
        break;
      case "weekly":
        filtered = allSales.filter((s) => new Date(s.createdAt) >= weekStart);
        filteredR = allRentals.filter((r) => new Date(r.createdAt) >= weekStart);
        break;
      case "monthly":
        filtered = allSales.filter((s) => new Date(s.createdAt) >= monthStart);
        filteredR = allRentals.filter((r) => new Date(r.createdAt) >= monthStart);
        break;
      case "yearly":
        filtered = allSales.filter((s) => new Date(s.createdAt) >= yearStart);
        filteredR = allRentals.filter((r) => new Date(r.createdAt) >= yearStart);
        break;
      case "all":
        filtered = allSales;
        filteredR = allRentals;
        break;
    }

    setFilteredSales(filtered);
    setFilteredRentals(filteredR);
    updateChartData(filtered, filteredR);
  };

  const updateChartData = (sales: Sale[], rentals: Rental[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    if (timePeriod === "today") {
      const hours = ["9AM", "10AM", "11AM", "12PM", "1PM", "2PM", "3PM", "4PM", "5PM"];
      const hourly = hours.map((hour) => {
        let h = parseInt(hour);
        if (hour.includes("PM") && h !== 12) h += 12;
        if (hour === "12PM") h = 12;
        return {
          name: hour,
          sales: sales.filter((s) => new Date(s.createdAt) >= today && new Date(s.createdAt).getHours() === h).reduce((sum, s) => sum + s.total, 0),
          rentals: rentals.filter((r) => new Date(r.createdAt) >= today && new Date(r.createdAt).getHours() === h).reduce((sum, r) => sum + (r.total || 0), 0),
        };
      });
      setChartData(hourly);
    } else if (timePeriod === "weekly") {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      const weekly = days.map((day, i) => {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        const nextD = new Date(d);
        nextD.setDate(d.getDate() + 1);
        return {
          name: day,
          sales: sales.filter((s) => { const sd = new Date(s.createdAt); return sd >= d && sd < nextD; }).reduce((sum, s) => sum + s.total, 0),
          rentals: rentals.filter((r) => { const rd = new Date(r.createdAt); return rd >= d && rd < nextD; }).reduce((sum, r) => sum + (r.total || 0), 0),
        };
      });
      setChartData(weekly);
    } else if (timePeriod === "monthly") {
      const weeks = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5"];
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      const monthly = weeks.map((week, i) => {
        const start = new Date(monthStart);
        start.setDate(1 + i * 7);
        const end = new Date(start);
        end.setDate(start.getDate() + 7);
        return {
          name: week,
          sales: sales.filter((s) => { const sd = new Date(s.createdAt); return sd >= start && sd < end; }).reduce((sum, s) => sum + s.total, 0),
          rentals: rentals.filter((r) => { const rd = new Date(r.createdAt); return rd >= start && rd < end; }).reduce((sum, r) => sum + (r.total || 0), 0),
        };
      });
      setChartData(monthly);
    } else if (timePeriod === "yearly") {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const yearly = months.map((month, i) => {
        const start = new Date(now.getFullYear(), i, 1);
        const end = new Date(now.getFullYear(), i + 1, 1);
        return {
          name: month,
          sales: sales.filter((s) => { const sd = new Date(s.createdAt); return sd >= start && sd < end; }).reduce((sum, s) => sum + s.total, 0),
          rentals: rentals.filter((r) => { const rd = new Date(r.createdAt); return rd >= start && rd < end; }).reduce((sum, r) => sum + (r.total || 0), 0),
        };
      });
      setChartData(yearly);
    } else {
      // All time - group by month for better visualization
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const currentYear = now.getFullYear();
      const allTime = months.map((month, i) => {
        const start = new Date(currentYear, i, 1);
        const end = new Date(currentYear, i + 1, 1);
        return {
          name: month,
          sales: sales.filter((s) => { const sd = new Date(s.createdAt); return sd >= start && sd < end; }).reduce((sum, s) => sum + s.total, 0),
          rentals: rentals.filter((r) => { const rd = new Date(r.createdAt); return rd >= start && rd < end; }).reduce((sum, r) => sum + (r.total || 0), 0),
        };
      });
      setChartData(allTime);
    }
  };

  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);
  const totalTransactions = filteredSales.length;
  const activeRentals = allRentals.filter((r) => r.status === "ACTIVE").length;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-cream">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-olive border-t-transparent mx-auto"></div>
          <p className="mt-3 text-olive-400 text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  const periods: { key: TimePeriod; label: string }[] = [
    { key: "today", label: "Today" },
    { key: "weekly", label: "Weekly" },
    { key: "monthly", label: "Monthly" },
    { key: "yearly", label: "Yearly" },
    { key: "all", label: "All Time" },
  ];

  const statCards = [
    { title: "Total Revenue", value: formatCurrency(totalRevenue), icon: DollarSign },
    { title: "Transactions", value: totalTransactions.toString(), icon: ShoppingBag },
    { title: "Active Rentals", value: activeRentals.toString(), icon: Package },
    { title: "Team Members", value: totalEmployees.toString(), icon: Users },
  ];

  return (
    <div className="min-h-screen bg-cream">
      <Sidebar user={user} onLogout={logout} />
      <main className="pl-64">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-semibold text-olive">Dashboard</h1>
              <p className="text-olive-400 text-sm">Welcome back, {user?.name}</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex bg-white rounded-lg border border-olive-100 p-1">
                {periods.map((p) => (
                  <button
                    key={p.key}
                    onClick={() => setTimePeriod(p.key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      timePeriod === p.key ? "bg-olive text-cream" : "text-olive-400 hover:text-olive"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-sm text-olive-400 bg-white px-3 py-2 rounded-lg border border-olive-100">
                <Clock className="h-4 w-4" />
                {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-4 mb-6">
            {statCards.map((stat) => (
              <Card key={stat.title} className="border-olive-100">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-olive-400">{stat.title}</p>
                      <p className="text-2xl font-semibold text-olive mt-1">{stat.value}</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-olive-50">
                      <stat.icon className="h-5 w-5 text-olive" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <Card className="col-span-2 border-olive-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium text-olive">
                  {timePeriod === "today" ? "Hourly" : timePeriod === "weekly" ? "Daily" : timePeriod === "monthly" ? "Weekly" : timePeriod === "yearly" ? "Monthly" : "Yearly"} Revenue
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4B4D38" stopOpacity={0.15} />
                          <stop offset="95%" stopColor="#4B4D38" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e0" vertical={false} />
                      <XAxis dataKey="name" stroke="#8a8c78" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke="#8a8c78" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{ backgroundColor: "white", border: "1px solid #e8e8e0", borderRadius: "8px", fontSize: "12px" }}
                        formatter={(value: number) => [formatCurrency(value), "Revenue"]}
                      />
                      <Area type="monotone" dataKey="sales" stroke="#4B4D38" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="border-olive-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium text-olive">Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e8e8e0" vertical={false} />
                      <XAxis dataKey="name" stroke="#8a8c78" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#8a8c78" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: "white", border: "1px solid #e8e8e0", borderRadius: "8px", fontSize: "12px" }} />
                      <Bar dataKey="sales" fill="#4B4D38" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <Card className="border-olive-100">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium text-olive">Quick Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-lg bg-olive-50">
                  <div className="flex items-center gap-3">
                    <Package className="h-4 w-4 text-olive" />
                    <span className="text-sm text-olive">Total Products</span>
                  </div>
                  <span className="text-sm font-medium text-olive">{totalItems}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <span className="text-sm text-olive">Low Stock Items</span>
                  </div>
                  <span className="text-sm font-medium text-amber-600">{lowStockItems}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-olive-50">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-4 w-4 text-olive" />
                    <span className="text-sm text-olive">Avg. Order Value</span>
                  </div>
                  <span className="text-sm font-medium text-olive">
                    {totalTransactions > 0 ? formatCurrency(totalRevenue / totalTransactions) : "$0.00"}
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card className="col-span-2 border-olive-100">
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-base font-medium text-olive">Recent Transactions</CardTitle>
                <span className="text-xs text-olive-400">Last 5</span>
              </CardHeader>
              <CardContent>
                {filteredSales.length === 0 ? (
                  <div className="text-center py-8">
                    <ShoppingBag className="h-8 w-8 text-olive-200 mx-auto mb-2" />
                    <p className="text-olive-400 text-sm">No transactions in this period</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {filteredSales.slice(0, 5).map((sale) => (
                      <div key={sale.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-olive-50 transition-colors">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-olive-50">
                            <ShoppingBag className="h-4 w-4 text-olive" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-olive">Sale #{sale.id}</p>
                            <p className="text-xs text-olive-400">
                              {new Date(sale.createdAt).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-olive">{formatCurrency(sale.total)}</p>
                          <div className="flex items-center gap-1 text-emerald-600">
                            <ArrowUpRight className="h-3 w-3" />
                            <span className="text-xs">Completed</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
