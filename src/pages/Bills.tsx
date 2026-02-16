import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Receipt, CreditCard, Clock, CheckCircle, Download, History } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
  const [paymentDialog, setPaymentDialog] = useState(false);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  const fetchBills = useCallback(async () => {
    if (!flatId) {
      setLoading(false);
      return;
    }
    
    try {
      const { data, error } = await supabase
        .from("bills")
        .select("*")
        .eq("flat_id", flatId)
        .order("due_date", { ascending: false });

      if (error) throw error;
      setBills(data || []);
    } catch (error) {
      console.error("Error fetching bills:", error);
      toast.error("Failed to load bills");
    } finally {
      setLoading(false);
    }
  }, [flatId]);

  const fetchTransactions = useCallback(async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("ledger")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  }, [user]);

  useEffect(() => {
    fetchBills();
    fetchTransactions();
  }, [fetchBills, fetchTransactions]);

  // Check for payment success and refetch
  useEffect(() => {
    if (searchParams.get("paymentSuccess") === "true") {
      // Refetch data to show updated payment status
      setTimeout(() => {
        fetchBills();
        fetchTransactions();
        // Remove the query param
        setSearchParams({}, { replace: true });
      }, 500);
    }
  }, [searchParams, setSearchParams, fetchBills, fetchTransactions]);

  // Also refetch when page becomes visible (user switches back to tab)
  useEffect(() => {
    if (!flatId) return;
    
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchBills();
        fetchTransactions();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [flatId, fetchBills, fetchTransactions]);

  function handlePayBill(bill: Bill) {
    const desc = `${bill.billing_month} - ${bill.description || "Maintenance Bill"}`;
    window.location.href = `/pay?billId=${bill.id}&amount=${bill.amount}&description=${encodeURIComponent(desc)}`;
  }

  function downloadReceipt(bill: Bill) {
    if (!bill.payment_reference || bill.status !== "paid") return;
    
    const receiptWindow = window.open("", "_blank");
    if (receiptWindow) {
      receiptWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Payment Receipt - ${bill.payment_reference}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto; }
              h1 { color: #1e40af; margin-bottom: 10px; }
              h2 { color: #333; margin-top: 30px; margin-bottom: 20px; }
              hr { border: none; border-top: 2px solid #e5e7eb; margin: 20px 0; }
              .receipt-info { margin: 15px 0; }
              .receipt-info strong { display: inline-block; width: 150px; }
              .status-paid { color: #059669; font-weight: bold; }
              .footer { color: #666; font-size: 12px; margin-top: 40px; text-align: center; }
            </style>
          </head>
          <body>
            <h1>SBM-Phi Society</h1>
            <h2>Payment Receipt</h2>
            <hr>
            <div class="receipt-info"><strong>Payment Reference:</strong> ${bill.payment_reference}</div>
            <div class="receipt-info"><strong>Date:</strong> ${bill.paid_at ? format(new Date(bill.paid_at), "MMMM d, yyyy 'at' h:mm a") : "N/A"}</div>
            <div class="receipt-info"><strong>Amount:</strong> ₹${Number(bill.amount).toLocaleString()}</div>
            <div class="receipt-info"><strong>Description:</strong> ${bill.description || "Maintenance Bill"}</div>
            <div class="receipt-info"><strong>Billing Month:</strong> ${bill.billing_month}</div>
            <div class="receipt-info"><strong>Status:</strong> <span class="status-paid">Paid</span></div>
            <hr>
            <div class="footer">This is a computer-generated receipt. No signature required.</div>
          </body>
        </html>
      `);
      receiptWindow.document.close();
      setTimeout(() => receiptWindow.print(), 250);
    }
  }

  const totalDue = bills
    .filter((b) => b.status !== "paid")
    .reduce((sum, b) => sum + Number(b.amount), 0);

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
                <p className="text-sm text-muted-foreground">
                  Contact your society admin to view your bills.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="bills" className="space-y-6">
            <TabsList>
              <TabsTrigger value="bills">Bills</TabsTrigger>
              <TabsTrigger value="transactions">Transaction History</TabsTrigger>
            </TabsList>
            
            <TabsContent value="bills" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Card variant="metric">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Due</p>
                      <p className="text-3xl font-display font-bold text-foreground">
                        ₹{totalDue.toLocaleString()}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-destructive/10">
                      <Receipt className="h-6 w-6 text-destructive" />
                    </div>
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
                    <div className="p-3 rounded-xl bg-warning/10">
                      <Clock className="h-6 w-6 text-warning" />
                    </div>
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
                    <div className="p-3 rounded-xl bg-success/10">
                      <CheckCircle className="h-6 w-6 text-success" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
              </CardHeader>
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
                            <Badge variant={bill.status as "paid" | "unpaid" | "overdue"}>
                              {bill.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              {bill.status !== "paid" ? (
                                <Button
                                  size="sm"
                                  onClick={() => handlePayBill(bill)}
                                  disabled={paying === bill.id}
                                >
                                  {paying === bill.id ? (
                                    <span className="flex items-center gap-2">
                                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                      Processing...
                                    </span>
                                  ) : (
                                    <>
                                      <CreditCard className="h-4 w-4 mr-1" />
                                      Pay Now
                                    </>
                                  )}
                                </Button>
                              ) : (
                                <>
                                  <span className="text-sm text-muted-foreground mr-2">
                                    Paid on {bill.paid_at ? format(new Date(bill.paid_at), "MMM d") : "-"}
                                  </span>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => downloadReceipt(bill)}
                                  >
                                    <Download className="h-4 w-4 mr-1" />
                                    Receipt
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

            <TabsContent value="transactions" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <History className="h-5 w-5" />
                    Payment History
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {transactions.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">No transactions yet</p>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Description</TableHead>
                          <TableHead>Reference</TableHead>
                          <TableHead>Method</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions.map((tx) => (
                          <TableRow key={tx.id}>
                            <TableCell className="text-sm">
                              {format(new Date(tx.created_at), "MMM d, yyyy HH:mm")}
                            </TableCell>
                            <TableCell>{tx.description || "Payment"}</TableCell>
                            <TableCell className="text-xs font-mono text-muted-foreground">
                              {tx.payment_reference || "-"}
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{tx.payment_method || "N/A"}</Badge>
                            </TableCell>
                            <TableCell className={`text-right font-bold ${
                              tx.transaction_type === "credit" ? "text-success" : "text-destructive"
                            }`}>
                              {tx.transaction_type === "credit" ? "+" : "-"}₹
                              {Number(tx.amount).toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <Badge variant={tx.status === "completed" ? "default" : "secondary"}>
                                {tx.status}
                              </Badge>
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
