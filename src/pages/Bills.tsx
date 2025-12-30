import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Receipt, CreditCard, Clock, CheckCircle } from "lucide-react";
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

export default function Bills() {
  const { flatId } = useAuth();
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState<string | null>(null);
  const [paymentDialog, setPaymentDialog] = useState(false);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);

  useEffect(() => {
    fetchBills();
  }, [flatId]);

  async function fetchBills() {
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
  }

  async function handlePayBill(bill: Bill) {
    setSelectedBill(bill);
    setPaying(bill.id);
    
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          billId: bill.id,
          amount: bill.amount,
          description: `${bill.billing_month} - ${bill.description || "Maintenance Bill"}`,
        },
      });

      if (error) throw error;
      
      if (data?.url) {
        window.location.href = data.url;
      } else {
        toast.error("Failed to create payment session");
      }
    } catch (error) {
      console.error("Error creating checkout:", error);
      toast.error("Payment service unavailable. Please try again later.");
    } finally {
      setPaying(null);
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
          <>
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
                              <span className="text-sm text-muted-foreground">
                                Paid on {bill.paid_at ? format(new Date(bill.paid_at), "MMM d") : "-"}
                              </span>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
