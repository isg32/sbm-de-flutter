import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { CreditCard, Shield, CheckCircle, X, Loader2 } from "lucide-react";
import { generateReceiptPDF } from "@/lib/generateReceipt";
import { toast } from "sonner";
import { Separator } from "@/components/ui/separator";

export default function PaymentGateway() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const billId = searchParams.get("billId");
  const amount = searchParams.get("amount");
  const description = searchParams.get("description");

  const [bill, setBill] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [success, setSuccess] = useState(false);
  const [paymentRef, setPaymentRef] = useState<string>("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [cardName, setCardName] = useState("");

  useEffect(() => {
    if (billId) fetchBill();
    else setLoading(false);
  }, [billId]);

  async function fetchBill() {
    try {
      const { data, error } = await supabase
        .from("bills")
        .select("*, flats(flat_number, wings(name))")
        .eq("id", billId)
        .maybeSingle();
      if (error) throw error;
      setBill(data);
    } catch (error) {
      console.error("Error fetching bill:", error);
    } finally {
      setLoading(false);
    }
  }

  function formatCardNumber(value: string) {
    const cleaned = value.replace(/\D/g, "").slice(0, 16);
    return cleaned.replace(/(\d{4})(?=\d)/g, "$1 ");
  }

  function formatExpiry(value: string) {
    const cleaned = value.replace(/\D/g, "").slice(0, 4);
    if (cleaned.length >= 3) return `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    return cleaned;
  }

  async function handlePayment(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !billId) return;

    setProcessing(true);

    // Simulate processing delay
    await new Promise((r) => setTimeout(r, 2000));

    const generatedPaymentRef = `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const payAmount = bill ? Number(bill.amount) : Number(amount);

    try {
      // Ensure we have the bill data with flat_id
      let billData = bill;
      if (!billData || !billData.flat_id) {
        const { data: billFetch, error: billFetchError } = await supabase
          .from("bills")
          .select("*, flats(id)")
          .eq("id", billId)
          .maybeSingle();
        if (billFetchError) throw billFetchError;
        if (!billFetch) throw new Error("Bill not found");
        billData = billFetch;
      }

      // 1. Update bill status
      const { error: billError } = await supabase
        .from("bills")
        .update({ 
          status: "paid", 
          paid_at: new Date().toISOString(), 
          payment_reference: generatedPaymentRef 
        })
        .eq("id", billId);
      if (billError) throw billError;

      // 2. Insert ledger entry
      const { error: ledgerError } = await supabase.from("ledger").insert({
        bill_id: billId,
        flat_id: billData.flat_id,
        user_id: user.id,
        amount: payAmount,
        transaction_type: "credit",
        description: description || `Payment for ${billData?.billing_month || "Maintenance Bill"}`,
        payment_method: "mock_gateway",
        payment_reference: generatedPaymentRef,
        status: "completed",
      });
      if (ledgerError) throw ledgerError;

      // 3. Update society account balance
      const { data: account } = await supabase.from("society_account").select("*").limit(1).maybeSingle();
      if (account) {
        const { error: accountError } = await supabase
          .from("society_account")
          .update({ 
            balance: Number(account.balance) + payAmount, 
            updated_at: new Date().toISOString() 
          })
          .eq("id", account.id);
        if (accountError) throw accountError;
      }

      setPaymentRef(generatedPaymentRef);
      setSuccess(true);
      toast.success("Payment successful!");
    } catch (error: any) {
      console.error("Payment error:", error);
      toast.error(error?.message || "Payment failed. Please try again.");
    } finally {
      setProcessing(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-success/10 flex items-center justify-center">
              <CheckCircle className="h-10 w-10 text-success" />
            </div>
            <h2 className="text-2xl font-display font-bold text-foreground">Payment Successful!</h2>
            <p className="text-muted-foreground">
              ₹{Number(bill?.amount || amount).toLocaleString()} has been credited to the society account.
            </p>
            <Badge variant="outline" className="text-xs">Ref: {paymentRef}</Badge>
            <div className="flex gap-2 mt-4">
              <Button variant="outline" className="flex-1" onClick={() => navigate("/bills?paymentSuccess=true")}>
                Back to Bills
              </Button>
              <Button className="flex-1" onClick={() => {
                // Generate receipt
                const receiptWindow = window.open("", "_blank");
                if (receiptWindow) {
                  receiptWindow.document.write(`
                    <html>
                      <head><title>Payment Receipt</title></head>
                      <body style="font-family: Arial, sans-serif; padding: 40px; max-width: 600px; margin: 0 auto;">
                        <h1 style="color: #1e40af;">SBM-Phi Society</h1>
                        <h2>Payment Receipt</h2>
                        <hr>
                        <p><strong>Payment Reference:</strong> ${paymentRef}</p>
                        <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
                        <p><strong>Amount:</strong> ₹${Number(bill?.amount || amount).toLocaleString()}</p>
                        <p><strong>Description:</strong> ${description || bill?.description || "Maintenance Bill"}</p>
                        ${bill ? `<p><strong>Billing Month:</strong> ${bill.billing_month}</p>` : ""}
                        <p><strong>Status:</strong> <span style="color: green;">Paid</span></p>
                        <hr>
                        <p style="color: #666; font-size: 12px;">This is a computer-generated receipt.</p>
                      </body>
                    </html>
                  `);
                  receiptWindow.document.close();
                  setTimeout(() => receiptWindow.print(), 250);
                }
              }}>
                Download Receipt
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const payAmount = bill ? Number(bill.amount) : Number(amount || 0);

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-4">
        {/* Header */}
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center gap-2 text-primary">
            <Shield className="h-5 w-5" />
            <span className="text-sm font-medium">Secure Payment Gateway</span>
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">SocietyPay™</h1>
        </div>

        {/* Order Summary */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {bill && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Flat</span>
                <span className="font-medium">{bill.flats?.wings?.name}-{bill.flats?.flat_number}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Description</span>
              <span className="font-medium">{description || bill?.description || "Maintenance Bill"}</span>
            </div>
            {bill && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Billing Month</span>
                <span className="font-medium">{bill.billing_month}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-bold text-primary">₹{payAmount.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>

        {/* Payment Form */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <CreditCard className="h-4 w-4" />
              Card Details
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePayment} className="space-y-4">
              <div className="space-y-2">
                <Label>Cardholder Name</Label>
                <Input
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  placeholder="John Doe"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Card Number</Label>
                <Input
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  placeholder="4242 4242 4242 4242"
                  maxLength={19}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Expiry</Label>
                  <Input
                    value={expiry}
                    onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    placeholder="MM/YY"
                    maxLength={5}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>CVV</Label>
                  <Input
                    type="password"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                    placeholder="•••"
                    maxLength={3}
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full h-12 text-base" disabled={processing}>
                {processing ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Processing Payment...
                  </span>
                ) : (
                  `Pay ₹${payAmount.toLocaleString()}`
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Cancel */}
        <div className="text-center">
          <Button variant="ghost" size="sm" onClick={() => navigate("/bills")}>
            <X className="h-4 w-4 mr-1" /> Cancel Payment
          </Button>
        </div>

        <p className="text-center text-xs text-muted-foreground">
          🔒 This is a mock payment gateway. No real charges will be made.
        </p>
      </div>
    </div>
  );
}
