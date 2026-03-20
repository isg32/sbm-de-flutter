import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Wallet, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight,
  Plus, IndianRupee, RefreshCcw, FileDown, FileText,
} from "lucide-react";
import { generateReceiptPDF } from "@/lib/generateReceipt";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface LedgerEntry {
  id: string;
  bill_id: string | null;
  flat_id: string | null;
  user_id: string;
  amount: number;
  transaction_type: string;
  description: string | null;
  payment_method: string | null;
  payment_reference: string | null;
  status: string;
  created_at: string;
  resident_name?: string;
  flat_label?: string;
}

export default function AdminFinance() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [adjustDialog, setAdjustDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [adjustForm, setAdjustForm] = useState({
    type: "credit",
    amount: "",
    description: "",
  });
  const [exportMonth, setExportMonth] = useState<string>(
    format(new Date(), "yyyy-MM")
  );
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const [accountRes, ledgerRes, profilesRes, flatsRes] = await Promise.all([
        supabase.from("society_account").select("*").limit(1).maybeSingle(),
        supabase.from("ledger").select("*").order("created_at", { ascending: false }).limit(200),
        supabase.from("profiles").select("id, full_name"),
        supabase.from("flats").select("id, flat_number, wings(name)"),
      ]);

      if (accountRes.data) setBalance(Number(accountRes.data.balance));

      const profiles = profilesRes.data || [];
      const flats = flatsRes.data || [];
      const profileMap = Object.fromEntries(profiles.map((p: any) => [p.id, p.full_name]));
      const flatMap = Object.fromEntries(
        flats.map((f: any) => [f.id, `${f.wings?.name || ""}-${f.flat_number}`])
      );

      const enriched = (ledgerRes.data || []).map((entry: any) => ({
        ...entry,
        resident_name: profileMap[entry.user_id] || "Unknown",
        flat_label: entry.flat_id ? flatMap[entry.flat_id] || "N/A" : "N/A",
      }));

      setLedger(enriched);
    } catch (error) {
      console.error("Error fetching finance data:", error);
      toast.error("Failed to load finance data");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdjustment(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);

    const adjustAmount = parseFloat(adjustForm.amount);

    try {
      // Insert ledger entry
      const { error: ledgerError } = await supabase.from("ledger").insert({
        user_id: user.id,
        amount: adjustAmount,
        transaction_type: adjustForm.type,
        description: adjustForm.description || `Manual ${adjustForm.type}`,
        payment_method: "manual_adjustment",
        payment_reference: `ADJ-${Date.now()}`,
        status: "completed",
      });
      if (ledgerError) throw ledgerError;

      // Update society balance
      const { data: account } = await supabase.from("society_account").select("*").limit(1).maybeSingle();
      if (account) {
        const newBalance =
          adjustForm.type === "credit"
            ? Number(account.balance) + adjustAmount
            : Number(account.balance) - adjustAmount;

        await supabase
          .from("society_account")
          .update({ balance: newBalance, updated_at: new Date().toISOString() })
          .eq("id", account.id);
      }

      toast.success(`${adjustForm.type === "credit" ? "Credit" : "Debit"} of ₹${adjustAmount.toLocaleString()} recorded`);
      setAdjustDialog(false);
      setAdjustForm({ type: "credit", amount: "", description: "" });
      fetchData();
    } catch (error) {
      console.error("Error:", error);
      toast.error("Failed to record adjustment");
    } finally {
      setSaving(false);
    }
  }

  const totalCredits = ledger
    .filter((e) => e.transaction_type === "credit" && e.status === "completed")
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const totalDebits = ledger
    .filter((e) => e.transaction_type === "debit" && e.status === "completed")
    .reduce((sum, e) => sum + Number(e.amount), 0);

  const recentCount = ledger.filter(
    (e) => new Date(e.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  ).length;

  function exportToCSV() {
    setExporting(true);
    try {
      const [year, month] = exportMonth.split("-").map(Number);
      const monthStart = new Date(year, month - 1, 1);
      const monthEnd = new Date(year, month, 0, 23, 59, 59);

      const filteredLedger = ledger.filter((entry) => {
        const entryDate = new Date(entry.created_at);
        return entryDate >= monthStart && entryDate <= monthEnd;
      });

      // Create CSV content
      const headers = ["Date", "Type", "Resident", "Flat", "Description", "Reference", "Amount", "Status"];
      const rows = filteredLedger.map((entry) => [
        format(new Date(entry.created_at), "yyyy-MM-dd HH:mm:ss"),
        entry.transaction_type,
        entry.resident_name || "N/A",
        entry.flat_label || "N/A",
        (entry.description || "").replace(/,/g, ";"), // Replace commas to avoid CSV issues
        entry.payment_reference || "N/A",
        entry.amount.toString(),
        entry.status,
      ]);

      const csvContent = [
        headers.join(","),
        ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
      ].join("\n");

      // Create blob and download
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      const monthName = format(monthStart, "MMMM_yyyy");
      link.setAttribute("download", `payment_history_${monthName}.csv`);
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`Exported ${filteredLedger.length} transactions for ${format(monthStart, "MMMM yyyy")}`);
    } catch (error) {
      console.error("Export error:", error);
      toast.error("Failed to export CSV");
    } finally {
      setExporting(false);
    }
  }

  // Generate month options for the last 12 months
  function getMonthOptions() {
    const options = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const value = format(date, "yyyy-MM");
      const label = format(date, "MMMM yyyy");
      options.push({ value, label });
    }
    return options;
  }

  return (
    <DashboardLayout title="Finance & Ledger">
      <div className="space-y-6 animate-fade-in">
        {/* Metrics */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card variant="metric">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Society Balance</p>
                  <p className="text-3xl font-display font-bold text-foreground">
                    ₹{balance.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-primary/10">
                  <Wallet className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card variant="metric">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Credits</p>
                  <p className="text-3xl font-display font-bold text-success">
                    ₹{totalCredits.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-success/10">
                  <TrendingUp className="h-6 w-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card variant="metric">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Debits</p>
                  <p className="text-3xl font-display font-bold text-destructive">
                    ₹{totalDebits.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-destructive/10">
                  <TrendingDown className="h-6 w-6 text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card variant="metric">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">This Month</p>
                  <p className="text-3xl font-display font-bold text-foreground">{recentCount}</p>
                  <p className="text-xs text-muted-foreground">transactions</p>
                </div>
                <div className="p-3 rounded-xl bg-accent/10">
                  <IndianRupee className="h-6 w-6 text-accent-foreground" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex gap-2 flex-wrap">
          <Button onClick={() => setAdjustDialog(true)}>
            <Plus className="h-4 w-4 mr-2" /> Manual Adjustment
          </Button>
          <Button variant="outline" onClick={fetchData}>
            <RefreshCcw className="h-4 w-4 mr-2" /> Refresh
          </Button>
          <div className="flex gap-2 items-center">
            <Select value={exportMonth} onValueChange={setExportMonth}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select Month" />
              </SelectTrigger>
              <SelectContent>
                {getMonthOptions().map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={exportToCSV}
              disabled={exporting}
            >
              <FileDown className="h-4 w-4 mr-2" />
              {exporting ? "Exporting..." : "Export CSV"}
            </Button>
          </div>
        </div>

        {/* Ledger Table */}
        <Card>
          <CardHeader>
            <CardTitle>Transaction Ledger</CardTitle>
            <CardDescription>{ledger.length} total transactions</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : ledger.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No transactions yet</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Resident</TableHead>
                    <TableHead>Flat</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                    <TableHead className="text-right">Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ledger.map((entry) => (
                    <TableRow key={entry.id}>
                      <TableCell className="text-sm whitespace-nowrap">
                        <div>{format(new Date(entry.created_at), "MMM d, yyyy")}</div>
                        <div className="text-xs text-muted-foreground">{format(new Date(entry.created_at), "HH:mm")}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {entry.transaction_type === "credit" ? (
                            <ArrowUpRight className="h-4 w-4 text-success" />
                          ) : (
                            <ArrowDownRight className="h-4 w-4 text-destructive" />
                          )}
                          <Badge variant={entry.transaction_type === "credit" ? "default" : "destructive"}>
                            {entry.transaction_type}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>{entry.resident_name}</TableCell>
                      <TableCell>{entry.flat_label}</TableCell>
                      <TableCell className="max-w-[180px] truncate">{entry.description}</TableCell>
                      <TableCell className="text-xs font-mono text-muted-foreground">
                        {entry.payment_reference || "—"}
                      </TableCell>
                      <TableCell
                        className={`text-right font-bold tabular-nums ${
                          entry.transaction_type === "credit" ? "text-success" : "text-destructive"
                        }`}
                      >
                        {entry.transaction_type === "credit" ? "+" : "−"}₹
                        {Number(entry.amount).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right">
                        {entry.payment_reference && entry.status === "completed" ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                            title="Download PDF Receipt"
                            onClick={() =>
                              generateReceiptPDF({
                                paymentReference: entry.payment_reference!,
                                paidAt: entry.created_at,
                                amount: entry.amount,
                                description: entry.description || "Payment",
                                billingMonth: format(new Date(entry.created_at), "MMMM yyyy"),
                                residentName: entry.resident_name,
                                flatLabel: entry.flat_label,
                              })
                            }
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </Button>
                        ) : (
                          <span className="text-muted-foreground/40 text-xs">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Manual Adjustment Dialog */}
        <Dialog open={adjustDialog} onOpenChange={setAdjustDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Manual Adjustment</DialogTitle>
              <DialogDescription>Record a manual credit or debit to the society account</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAdjustment} className="space-y-4">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={adjustForm.type} onValueChange={(v) => setAdjustForm({ ...adjustForm, type: v })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="credit">Credit (Money In)</SelectItem>
                    <SelectItem value="debit">Debit (Money Out)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Amount (₹)</Label>
                <Input
                  type="number"
                  value={adjustForm.amount}
                  onChange={(e) => setAdjustForm({ ...adjustForm, amount: e.target.value })}
                  placeholder="10000"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={adjustForm.description}
                  onChange={(e) => setAdjustForm({ ...adjustForm, description: e.target.value })}
                  placeholder="e.g., Generator maintenance expense"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? "Recording..." : "Record Adjustment"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
