import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Receipt, CreditCard, Clock, CheckCircle, Download, History, FileText } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateReceiptPDF } from "@/lib/generateReceipt";
import { MonthlySpendingChart } from "@/components/MonthlySpendingChart";

interface Bill {
  id: string;
  amount: number;
  due_date: string;
  billing_month: string;
  description: string | null;
  status: string;
  paid_at: string | null;
  payment_reference: string | null;
}

interface Transaction {
  id: string;
  amount: number;
  transaction_type: string;
  description: string | null;
  payment_method: string | null;
  payment_reference: string | null;
  status: string;
  created_at: string;
  bill_id: string | null;
}

export default function Bills() {
  const { flatId, user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [bills, setBills] = useState<Bill[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const fetchBills = useCallback(async () => {
    if (!flatId) { setLoading(false); return; }
    try {
      const { data, error } = await supabase
        .from("bills").select("*").eq("flat_id", flatId)
        .order("due_date", { ascending: false });
      if (error) throw error;
      setBills(data || []);
    } catch { toast.error("Failed to load bills"); }
    finally { setLoading(false); }
  }, [flatId]);

  const fetchTransactions = useCallback(async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from("ledger").select("*").eq("user_id", user.id)
        .order("created_at", { ascending: false }).limit(100);
      if (error) throw error;
      setTransactions(data || []);
    } catch { /* silent */ }
  }, [user]);

  useEffect(() => { fetchBills(); fetchTransactions(); }, [fetchBills, fetchTransactions]);

  useEffect(() => {
    if (searchParams.get("paymentSuccess") === "true") {
      setTimeout(() => {
        fetchBills(); fetchTransactions();
        setSearchParams({}, { replace: true });
      }, 500);
    }
  }, [searchParams, setSearchParams, fetchBills, fetchTransactions]);

  useEffect(() => {
    if (!flatId) return;
    const handleVisibility = () => {
      if (document.visibilityState === "visible") { fetchBills(); fetchTransactions(); }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [flatId, fetchBills, fetchTransactions]);

  function handlePayBill(bill: Bill) {
    const desc = `${bill.billing_month} - ${bill.description || "Maintenance Bill"}`;
    window.location.href = `/pay?billId=${bill.id}&amount=${bill.amount}&description=${encodeURIComponent(desc)}`;
  }

  async function downloadBillReceipt(bill: Bill) {
    if (!bill.payment_reference || bill.status !== "paid") return;
    setDownloadingId(bill.id);
    try {
      await generateReceiptPDF({
        paymentReference: bill.payment_reference,
        paidAt: bill.paid_at || new Date().toISOString(),
        amount: bill.amount,
        description: bill.description || "Maintenance Bill",
        billingMonth: bill.billing_month,
      });
      toast.success("Receipt downloaded!");
    } catch {
      toast.error("Failed to generate receipt");
    } finally {
      setDownloadingId(null);
    }
  }

  async function downloadTransactionReceipt(tx: Transaction) {
    if (!tx.payment_reference) return;
    const matchingBill = bills.find((b) => b.id === tx.bill_id);
    setDownloadingId(tx.id);
    try {
      await generateReceiptPDF({
        paymentReference: tx.payment_reference,
        paidAt: tx.created_at,
        amount: tx.amount,
        description: tx.description || "Payment",
        billingMonth: matchingBill?.billing_month || format(new Date(tx.created_at), "MMMM yyyy"),
      });
      toast.success("Receipt downloaded!");
    } catch {
      toast.error("Failed to generate receipt");
    } finally {
      setDownloadingId(null);
    }
  }

  const totalDue = bills.filter((b) => b.status !== "paid").reduce((sum, b) => sum + Number(b.amount), 0);
  const paidCount = bills.filter((b) => b.status === "paid").length;
  const pendingCount = bills.filter((b) => b.status !== "paid").length;

  return (
    <DashboardLayout title="Bills & Payments">
      <div className="space-y-6 animate-fade-in">
        {!flatId ? (
          <Card className="border-warning bg-warning/5">
            <CardContent className="flex items-center gap-4 py-6">
              <Clock className="h-8 w-8 text-warning" />
              <div>
                <p className="font-medium text-foreground">No flat assigned</p>
                <p className="text-sm text-muted-foreground">Contact your society admin to view your bills.</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="bills" className="space-y-6">
            <TabsList>
              <TabsTrigger value="bills">Bills</TabsTrigger>
              <TabsTrigger value="transactions" className="flex items-center gap-2">
                <History className="h-4 w-4" /> Transaction History
              </TabsTrigger>
            </TabsList>

            {/* ── BILLS TAB ── */}
            <TabsContent value="bills" className="space-y-6">
              <div className="grid gap-4 md:grid-cols-3">
                <Card variant="metric">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Total Due</p>
                        <p className="text-3xl font-display font-bold text-foreground">₹{totalDue.toLocaleString()}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-destructive/10"><Receipt className="h-6 w-6 text-destructive" /></div>
                    </div>
                  </CardContent>
                </Card>
                <Card variant="metric">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Pending Bills</p>
                        <p className="text-3xl font-display font-bold text-foreground">{pendingCount}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-warning/10"><Clock className="h-6 w-6 text-warning" /></div>
                    </div>
                  </CardContent>
                </Card>
                <Card variant="metric">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Paid Bills</p>
                        <p className="text-3xl font-display font-bold text-foreground">{paidCount}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-success/10"><CheckCircle className="h-6 w-6 text-success" /></div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader><CardTitle>Payment History</CardTitle></CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    </div>
                  ) : bills.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No bills found</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Month</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Due Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {bills.map((bill) => (
                          <TableRow key={bill.id}>
                            <TableCell className="font-medium">{bill.billing_month}</TableCell>
                            <TableCell>{bill.description || "Maintenance"}</TableCell>
                            <TableCell>₹{Number(bill.amount).toLocaleString()}</TableCell>
                            <TableCell>{format(new Date(bill.due_date), "MMM d, yyyy")}</TableCell>
                            <TableCell>
                              <Badge variant={bill.status as "paid" | "unpaid" | "overdue"}>{bill.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-2">
                                {bill.status !== "paid" ? (
                                  <Button size="sm" onClick={() => handlePayBill(bill)} disabled={paying === bill.id}>
                                    {paying === bill.id ? (
                                      <span className="flex items-center gap-2">
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                        Processing...
                                      </span>
                                    ) : (
                                      <><CreditCard className="h-4 w-4 mr-1" />Pay Now</>
                                    )}
                                  </Button>
                                ) : (
                                  <>
                                    <span className="text-sm text-muted-foreground mr-1">
                                      {bill.paid_at ? format(new Date(bill.paid_at), "MMM d") : ""}
                                    </span>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => downloadBillReceipt(bill)}
                                      disabled={downloadingId === bill.id}
                                    >
                                      {downloadingId === bill.id ? (
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                      ) : (
                                        <><FileText className="h-4 w-4 mr-1" />Receipt PDF</>
                                      )}
                                    </Button>
                                  </>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* ── TRANSACTION HISTORY TAB ── */}
            <TabsContent value="transactions" className="space-y-6">
              {/* Monthly Spending Chart */}
              <MonthlySpendingChart transactions={transactions} />

              {/* Summary stats */}
              <div className="grid gap-4 md:grid-cols-3">
                <Card variant="metric">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Paid</p>
                        <p className="text-3xl font-display font-bold text-success">
                          ₹{transactions
                            .filter((t) => t.transaction_type === "credit" && t.status === "completed")
                            .reduce((s, t) => s + Number(t.amount), 0)
                            .toLocaleString()}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-success/10"><CheckCircle className="h-6 w-6 text-success" /></div>
                    </div>
                  </CardContent>
                </Card>
                <Card variant="metric">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Transactions</p>
                        <p className="text-3xl font-display font-bold text-foreground">{transactions.length}</p>
                      </div>
                      <div className="p-3 rounded-xl bg-primary/10"><History className="h-6 w-6 text-primary" /></div>
                    </div>
                  </CardContent>
                </Card>
                <Card variant="metric">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Last Payment</p>
                        <p className="text-lg font-display font-bold text-foreground">
                          {transactions.length > 0
                            ? format(new Date(transactions[0].created_at), "MMM d, yyyy")
                            : "—"}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-accent/10"><Receipt className="h-6 w-6 text-accent-foreground" /></div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5" /> All Transactions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {transactions.length === 0 ? (
                    <div className="text-center py-12">
                      <History className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
                      <p className="text-muted-foreground">No transactions yet</p>
                      <p className="text-sm text-muted-foreground/60 mt-1">Your payment history will appear here</p>
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date & Time</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Reference</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Receipt</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions.map((tx) => (
                          <TableRow key={tx.id}>
                            <TableCell className="text-sm whitespace-nowrap">
                              <div className="font-medium">{format(new Date(tx.created_at), "MMM d, yyyy")}</div>
                              <div className="text-xs text-muted-foreground">{format(new Date(tx.created_at), "hh:mm a")}</div>
                            </TableCell>
                            <TableCell className="max-w-[180px] truncate">{tx.description || "Payment"}</TableCell>
                            <TableCell className="text-xs font-mono text-muted-foreground">
                              {tx.payment_reference || "—"}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">
                                {tx.payment_method?.replace(/_/g, " ") || "N/A"}
                              </Badge>
                            </TableCell>
                            <TableCell className={`text-right font-bold tabular-nums ${
                              tx.transaction_type === "credit" ? "text-success" : "text-destructive"
                            }`}>
                              {tx.transaction_type === "credit" ? "+" : "−"}₹{Number(tx.amount).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <Badge variant={tx.status === "completed" ? "default" : "secondary"}>
                                {tx.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              {tx.payment_reference && tx.status === "completed" ? (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-8 w-8 p-0"
                                  onClick={() => downloadTransactionReceipt(tx)}
                                  disabled={downloadingId === tx.id}
                                  title="Download PDF Receipt"
                                >
                                  {downloadingId === tx.id ? (
                                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                  ) : (
                                    <Download className="h-3.5 w-3.5" />
                                  )}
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
            </TabsContent>
          </Tabs>
        )}
      </div>
    </DashboardLayout>
  );
}
