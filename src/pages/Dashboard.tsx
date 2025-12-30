import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Receipt, MessageSquareWarning, Bell, Calendar, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { format } from "date-fns";

interface DashboardData {
  pendingBills: number;
  totalDue: number;
  activeComplaints: number;
  upcomingBookings: number;
  recentNotices: Array<{ id: string; title: string; priority: string; created_at: string }>;
}

export default function Dashboard() {
  const { profile, flatId } = useAuth();
  const [data, setData] = useState<DashboardData>({
    pendingBills: 0,
    totalDue: 0,
    activeComplaints: 0,
    upcomingBookings: 0,
    recentNotices: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const [billsRes, complaintsRes, bookingsRes, noticesRes] = await Promise.all([
          flatId ? supabase.from("bills").select("amount, status").eq("flat_id", flatId).neq("status", "paid") : Promise.resolve({ data: [] }),
          supabase.from("complaints").select("id").in("status", ["pending", "in_progress"]),
          supabase.from("bookings").select("id").eq("status", "approved").gte("booking_date", new Date().toISOString().split("T")[0]),
          supabase.from("notices").select("id, title, priority, created_at").order("created_at", { ascending: false }).limit(5),
        ]);

        const bills = billsRes.data || [];
        setData({
          pendingBills: bills.length,
          totalDue: bills.reduce((sum, b) => sum + Number(b.amount), 0),
          activeComplaints: complaintsRes.data?.length || 0,
          upcomingBookings: bookingsRes.data?.length || 0,
          recentNotices: noticesRes.data || [],
        });
      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, [flatId]);

  const metrics = [
    { title: "Pending Bills", value: data.pendingBills, subtitle: `₹${data.totalDue.toLocaleString()} due`, icon: Receipt, color: "text-destructive", bg: "bg-destructive/10" },
    { title: "Active Complaints", value: data.activeComplaints, subtitle: "In progress", icon: MessageSquareWarning, color: "text-warning", bg: "bg-warning/10" },
    { title: "Upcoming Bookings", value: data.upcomingBookings, subtitle: "Approved", icon: Calendar, color: "text-secondary", bg: "bg-secondary/10" },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-foreground">
              Welcome back, {profile?.full_name?.split(" ")[0] || "User"}!
            </h2>
            <p className="text-muted-foreground">Here's what's happening in your society</p>
          </div>
        </div>

        {!flatId && (
          <Card className="border-warning bg-warning/5">
            <CardContent className="flex items-center gap-4 py-4">
              <Clock className="h-8 w-8 text-warning" />
              <div>
                <p className="font-medium text-foreground">No flat assigned</p>
                <p className="text-sm text-muted-foreground">Contact your society admin to get your flat assigned.</p>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {metrics.map((metric, i) => (
            <Card key={i} variant="metric" className="animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">{metric.title}</p>
                    <p className="text-3xl font-display font-bold text-foreground mt-1">{metric.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{metric.subtitle}</p>
                  </div>
                  <div className={`p-3 rounded-xl ${metric.bg}`}>
                    <metric.icon className={`h-6 w-6 ${metric.color}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Recent Notices</CardTitle>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/notices">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {data.recentNotices.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No notices yet</p>
              ) : (
                <div className="space-y-3">
                  {data.recentNotices.map((notice) => (
                    <div key={notice.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <Bell className="h-4 w-4 text-primary mt-0.5" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{notice.title}</p>
                        <p className="text-xs text-muted-foreground">{format(new Date(notice.created_at), "MMM d, yyyy")}</p>
                      </div>
                      <Badge variant={notice.priority as "low" | "normal" | "high" | "urgent"}>{notice.priority}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/bills"><Receipt className="h-5 w-5" />Pay Bills</Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/complaints"><MessageSquareWarning className="h-5 w-5" />Raise Complaint</Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/bookings"><Calendar className="h-5 w-5" />Book Amenity</Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/parking"><TrendingUp className="h-5 w-5" />Parking Request</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
