"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Sidebar } from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

interface Employee {
  id: number;
  username: string;
  name: string;
  position: "Admin" | "Cashier";
}

export default function EmployeesPage() {
  const { user, loading, logout, authFetch } = useAuth("Admin");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState<{ name: string; password: string; position: "Admin" | "Cashier" }>({ name: "", password: "", position: "Cashier" });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && user) fetchEmployees();
  }, [loading, user]);

  const fetchEmployees = async () => {
    const res = await authFetch("/api/employees");
    if (res.ok) setEmployees(await res.json());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const url = editingEmployee ? `/api/employees/${editingEmployee.id}` : "/api/employees";
    const method = editingEmployee ? "PUT" : "POST";
    const payload = editingEmployee
      ? { name: formData.name || undefined, password: formData.password || undefined, position: formData.position }
      : formData;

    const res = await authFetch(url, { method, body: JSON.stringify(payload) });

    if (res.ok) {
      const data = await res.json();
      if (!editingEmployee && data.username) {
        alert(`Employee created!\nUsername: ${data.username}\nPassword: ${formData.password}`);
      }
      closeModal();
      fetchEmployees();
    } else {
      const data = await res.json();
      setError(data.error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this employee?")) return;
    const res = await authFetch(`/api/employees/${id}`, { method: "DELETE" });
    if (res.ok) fetchEmployees();
  };

  const openEdit = (emp: Employee) => {
    setEditingEmployee(emp);
    setFormData({ name: emp.name, password: "", position: emp.position });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
    setFormData({ name: "", password: "", position: "Cashier" });
    setError("");
  };

  const filteredEmployees = employees.filter(
    (e) => e.name.toLowerCase().includes(search.toLowerCase()) || e.username.includes(search)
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
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-semibold text-olive">Employees</h1>
              <p className="text-olive-400 text-sm">Manage your team members</p>
            </div>
            <Button onClick={() => setShowModal(true)} className="bg-olive hover:bg-olive-dark text-cream">
              <Plus className="h-4 w-4 mr-2" />
              Add Employee
            </Button>
          </div>

          <Card className="border-olive-100">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base font-medium text-olive">All Employees ({employees.length})</CardTitle>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-olive-300" />
                  <Input
                    placeholder="Search employees..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9 bg-cream border-olive-200"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-olive-400">Employee</TableHead>
                    <TableHead className="text-olive-400">Username</TableHead>
                    <TableHead className="text-olive-400">Role</TableHead>
                    <TableHead className="text-right text-olive-400">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((emp) => (
                    <TableRow key={emp.id} className="hover:bg-olive-50">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarFallback className="bg-olive-50 text-olive">
                              {emp.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-medium text-olive">{emp.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-olive-400">{emp.username}</TableCell>
                      <TableCell>
                        <Badge variant={emp.position === "Admin" ? "default" : "secondary"}>
                          {emp.position}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(emp)} className="hover:bg-olive-50">
                          <Pencil className="h-4 w-4 text-olive-400" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(emp.id)} className="hover:bg-red-50">
                          <Trash2 className="h-4 w-4 text-red-500" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingEmployee ? "Edit Employee" : "Add Employee"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}
            <div className="space-y-2">
              <label className="text-sm font-medium">Full Name</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required={!editingEmployee}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Password {editingEmployee && "(leave blank to keep current)"}
              </label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required={!editingEmployee}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Role</label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant={formData.position === "Cashier" ? "default" : "outline"}
                  onClick={() => setFormData({ ...formData, position: "Cashier" })}
                  className="flex-1"
                >
                  Cashier
                </Button>
                <Button
                  type="button"
                  variant={formData.position === "Admin" ? "default" : "outline"}
                  onClick={() => setFormData({ ...formData, position: "Admin" })}
                  className="flex-1"
                >
                  Admin
                </Button>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeModal}>
                Cancel
              </Button>
              <Button type="submit">{editingEmployee ? "Update" : "Add"} Employee</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
