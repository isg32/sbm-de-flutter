import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { Receipt, Plus, Send, Building2 } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface Bill {
  id: string;
  flat_id: string;
  amount: number;
  billing_month: string;
  due_date: string;
  status: string;
  description: string | null;
  flats?: { flat_number: string; wings?: { name: string } };
}

interface Flat {
  id: string;
  flat_number: string;
  wings?: { name: string };
}

export default function AdminBilling() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    flat_id: "",
    amount: "",
    billing_month: format(new Date(), "MMMM yyyy"),
    due_date: "",
    description: "Monthly Maintenance",
  });
  const [bulkFormData, setBulkFormData] = useState({
    amount: "",
    billing_month: format(new Date(), "MMMM yyyy"),
    due_date: "",
    description: "Monthly Maintenance",
  });
  const [selectedFlats, setSelectedFlats] = useState<string[]>([]);

  useEffect(() => {
    Promise.all([fetchBills(), fetchFlats()]);
  }, []);

  async function fetchBills() {
    try {
      const { data, error } = await supabase
        .from("bills")
        .select("*, flats(flat_number, wings(name))")
        .order("created_at", { ascending: false })
        .limit(100);

      if (error) throw error;
      setBills(data || []);
    } catch (error) {
      console.error("Error fetching bills:", error);
      toast.error("Failed to load bills");
    } finally {
      setLoading(false);
    }
  }

  async function fetchFlats() {
    try {
      const { data, error } = await supabase
        .from("flats")
        .select("*, wings(name)")
        .order("flat_number");

      if (error) throw error;
      setFlats(data || []);
    } catch (error) {
      console.error("Error fetching flats:", error);
    }
  }

  async function handleCreateBill(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      const { error } = await supabase.from("bills").insert({
        flat_id: formData.flat_id,
        amount: parseFloat(formData.amount),
        billing_month: formData.billing_month,
        due_date: formData.due_date,
        description: formData.description,
      });

      if (error) throw error;
      toast.success("Bill created successfully");
      setDialogOpen(false);
      fetchBills();
    } catch (error) {
      console.error("Error creating bill:", error);
      toast.error("Failed to create bill");
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkCreate(e: React.FormEvent) {
    e.preventDefault();
    if (selectedFlats.length === 0) {
      toast.error("Please select at least one flat");
      return;
    }

    setSaving(true);

    try {
      const billsToInsert = selectedFlats.map((flatId) => ({
        flat_id: flatId,
        amount: parseFloat(bulkFormData.amount),
        billing_month: bulkFormData.billing_month,
        due_date: bulkFormData.due_date,
        description: bulkFormData.description,
      }));

      const { error } = await supabase.from("bills").insert(billsToInsert);

      if (error) throw error;
      toast.success(`${selectedFlats.length} bills created successfully`);
      setBulkDialogOpen(false);
      setSelectedFlats([]);
      fetchBills();
    } catch (error) {
      console.error("Error creating bills:", error);
      toast.error("Failed to create bills");
    } finally {
      setSaving(false);
    }
  }

  function toggleFlat(flatId: string) {
    setSelectedFlats((prev) =>
      prev.includes(flatId) ? prev.filter((id) => id !== flatId) : [...prev, flatId]
    );
  }

  function selectAllFlats() {
    if (selectedFlats.length === flats.length) {
      setSelectedFlats([]);
    } else {
      setSelectedFlats(flats.map((f) => f.id));
    }
  }

  const stats = {
    total: bills.length,
    paid: bills.filter((b) => b.status === "paid").length,
    unpaid: bills.filter((b) => b.status === "unpaid").length,
    totalAmount: bills.reduce((sum, b) => sum + Number(b.amount), 0),
    collectedAmount: bills
      .filter((b) => b.status === "paid")
      .reduce((sum, b) => sum + Number(b.amount), 0),
  };

  return (
    <DashboardLayout title="Billing Engine">
      <div className="space-y-6 animate-fade-in">
        <div className="grid gap-4 md:grid-cols-4">
          <Card variant="metric">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Total Bills</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>
          <Card variant="metric">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Collected</p>
              <p className="text-2xl font-bold text-success">₹{stats.collectedAmount.toLocaleString()}</p>
            </CardContent>
          </Card>
          <Card variant="metric">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-warning">
                ₹{(stats.totalAmount - stats.collectedAmount).toLocaleString()}
              </p>
            </CardContent>
          </Card>
          <Card variant="metric">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Unpaid Bills</p>
              <p className="text-2xl font-bold text-destructive">{stats.unpaid}</p>
            </CardContent>
          </Card>
        </div>

        <div className="flex gap-2">
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Single Bill
          </Button>
          <Button variant="outline" onClick={() => setBulkDialogOpen(true)}>
            <Send className="h-4 w-4 mr-2" />
            Bulk Generate
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              Recent Bills
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Flat</TableHead>
                    <TableHead>Month</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {bills.slice(0, 20).map((bill) => (
                    <TableRow key={bill.id}>
                      <TableCell className="font-medium">
                        {bill.flats?.wings?.name}-{bill.flats?.flat_number}
                      </TableCell>
                      <TableCell>{bill.billing_month}</TableCell>
                      <TableCell>₹{Number(bill.amount).toLocaleString()}</TableCell>
                      <TableCell>{format(new Date(bill.due_date), "MMM d, yyyy")}</TableCell>
                      <TableCell>
                        <Badge variant={bill.status as "paid" | "unpaid" | "overdue"}>
                          {bill.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Single Bill Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Single Bill</DialogTitle>
              <DialogDescription>Generate a bill for a single flat</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateBill} className="space-y-4">
              <div className="space-y-2">
                <Label>Flat</Label>
                <Select
                  value={formData.flat_id}
                  onValueChange={(value) => setFormData({ ...formData, flat_id: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select flat" />
                  </SelectTrigger>
                  <SelectContent>
                    {flats.map((flat) => (
                      <SelectItem key={flat.id} value={flat.id}>
                        {flat.wings?.name}-{flat.flat_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Amount (₹)</Label>
                  <Input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="5000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Due Date</Label>
                  <Input
                    type="date"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Billing Month</Label>
                <Input
                  value={formData.billing_month}
                  onChange={(e) => setFormData({ ...formData, billing_month: e.target.value })}
                  placeholder="January 2025"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Monthly Maintenance"
                />
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? "Creating..." : "Create Bill"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Bulk Generate Dialog */}
        <Dialog open={bulkDialogOpen} onOpenChange={setBulkDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Bulk Generate Bills</DialogTitle>
              <DialogDescription>Generate bills for multiple flats at once</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleBulkCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Amount (₹)</Label>
                  <Input
                    type="number"
                    value={bulkFormData.amount}
                    onChange={(e) => setBulkFormData({ ...bulkFormData, amount: e.target.value })}
                    placeholder="5000"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Due Date</Label>
                  <Input
                    type="date"
                    value={bulkFormData.due_date}
                    onChange={(e) => setBulkFormData({ ...bulkFormData, due_date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Billing Month</Label>
                <Input
                  value={bulkFormData.billing_month}
                  onChange={(e) => setBulkFormData({ ...bulkFormData, billing_month: e.target.value })}
                  placeholder="January 2025"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={bulkFormData.description}
                  onChange={(e) => setBulkFormData({ ...bulkFormData, description: e.target.value })}
                  placeholder="Monthly Maintenance"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Select Flats ({selectedFlats.length} selected)</Label>
                  <Button type="button" variant="outline" size="sm" onClick={selectAllFlats}>
                    {selectedFlats.length === flats.length ? "Deselect All" : "Select All"}
                  </Button>
                </div>
                <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto p-2 border rounded-lg">
                  {flats.map((flat) => (
                    <div
                      key={flat.id}
                      className="flex items-center gap-2 p-2 hover:bg-muted rounded cursor-pointer"
                      onClick={() => toggleFlat(flat.id)}
                    >
                      <Checkbox checked={selectedFlats.includes(flat.id)} />
                      <span className="text-sm">
                        {flat.wings?.name}-{flat.flat_number}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={saving || selectedFlats.length === 0}>
                {saving ? "Creating..." : `Generate ${selectedFlats.length} Bills`}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
