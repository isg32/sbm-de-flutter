import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Users, Building2, Receipt, MessageSquareWarning, Calendar, Car, Wallet } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ users: 0, flats: 0, bills: 0, complaints: 0, bookings: 0, parking: 0, balance: 0 });

  useEffect(() => {
    async function fetchStats() {
      const [users, flats, bills, complaints, bookings, parking, account] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("flats").select("id", { count: "exact", head: true }),
        supabase.from("bills").select("id", { count: "exact", head: true }).eq("status", "unpaid"),
        supabase.from("complaints").select("id", { count: "exact", head: true }).in("status", ["pending", "in_progress"]),
        supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("parking_requests").select("id", { count: "exact", head: true }).eq("status", "pending"),
        supabase.from("society_account").select("balance").limit(1).maybeSingle(),
      ]);
      setStats({
        users: users.count || 0, flats: flats.count || 0, bills: bills.count || 0,
        complaints: complaints.count || 0, bookings: bookings.count || 0, parking: parking.count || 0,
        balance: account.data ? Number(account.data.balance) : 0,
      });
    }
    fetchStats();
  }, []);

  const metrics = [
    { title: "Society Balance", value: `₹${stats.balance.toLocaleString()}`, icon: Wallet, color: "bg-primary/10 text-primary" },
    { title: "Total Users", value: stats.users, icon: Users, color: "bg-secondary/10 text-secondary" },
    { title: "Total Flats", value: stats.flats, icon: Building2, color: "bg-accent/10 text-accent-foreground" },
    { title: "Unpaid Bills", value: stats.bills, icon: Receipt, color: "bg-destructive/10 text-destructive" },
    { title: "Open Complaints", value: stats.complaints, icon: MessageSquareWarning, color: "bg-warning/10 text-warning" },
    { title: "Pending Bookings", value: stats.bookings, icon: Calendar, color: "bg-muted text-muted-foreground" },
    { title: "Parking Requests", value: stats.parking, icon: Car, color: "bg-muted text-muted-foreground" },
  ];

  return (
    <DashboardLayout title="Admin Dashboard">
      <div className="space-y-6 animate-fade-in">
        <p className="text-muted-foreground">Overview of society management</p>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {metrics.map((m, i) => (
            <Card key={i} variant="metric">
              <CardContent className="p-6 flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{m.title}</p>
                  <p className="text-3xl font-display font-bold">{m.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${m.color}`}><m.icon className="h-6 w-6" /></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
