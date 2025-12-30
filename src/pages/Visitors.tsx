import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Users, Clock } from "lucide-react";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface VisitorLog {
  id: string;
  visitor_name: string;
  visitor_phone: string | null;
  purpose: string | null;
  check_in: string;
  check_out: string | null;
}

export default function Visitors() {
  const { flatId } = useAuth();
  const [visitors, setVisitors] = useState<VisitorLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (flatId) {
      fetchVisitors();
    } else {
      setLoading(false);
    }
  }, [flatId]);

  async function fetchVisitors() {
    try {
      const { data, error } = await supabase
        .from("visitor_logs")
        .select("*")
        .eq("flat_id", flatId)
        .order("check_in", { ascending: false });

      if (error) throw error;
      setVisitors(data || []);
    } catch (error) {
      console.error("Error fetching visitors:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardLayout title="Visitor Log">
      <div className="space-y-6 animate-fade-in">
        <p className="text-muted-foreground">Track visitor entries to your flat</p>

        {!flatId ? (
          <Card className="border-warning bg-warning/5">
            <CardContent className="flex items-center gap-4 py-6">
              <Clock className="h-8 w-8 text-warning" />
              <div>
                <p className="font-medium text-foreground">No flat assigned</p>
                <p className="text-sm text-muted-foreground">Contact your admin to view visitor logs.</p>
              </div>
            </CardContent>
          </Card>
        ) : loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : visitors.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No visitor records</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Recent Visitors</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Visitor Name</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Purpose</TableHead>
                    <TableHead>Check In</TableHead>
                    <TableHead>Check Out</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visitors.map((visitor) => (
                    <TableRow key={visitor.id}>
                      <TableCell className="font-medium">{visitor.visitor_name}</TableCell>
                      <TableCell>{visitor.visitor_phone || "-"}</TableCell>
                      <TableCell>{visitor.purpose || "-"}</TableCell>
                      <TableCell>{format(new Date(visitor.check_in), "MMM d, h:mm a")}</TableCell>
                      <TableCell>
                        {visitor.check_out ? format(new Date(visitor.check_out), "MMM d, h:mm a") : "Still here"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
