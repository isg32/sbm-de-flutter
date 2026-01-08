import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquareWarning, Eye, CheckCircle, Clock, AlertTriangle } from "lucide-react";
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

interface Complaint {
  id: string;
  subject: string;
  description: string;
  category: string;
  status: string;
  admin_response: string | null;
  created_at: string;
  user_id: string;
  flats?: { flat_number: string; wings?: { name: string } };
  resident_name?: string;
}

const statuses = [
  { value: "pending", label: "Pending", icon: Clock },
  { value: "in_progress", label: "In Progress", icon: AlertTriangle },
  { value: "resolved", label: "Resolved", icon: CheckCircle },
  { value: "closed", label: "Closed", icon: CheckCircle },
];

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [status, setStatus] = useState("");
  const [response, setResponse] = useState("");
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchComplaints();
  }, []);

  async function fetchComplaints() {
    try {
      const { data: complaintsData, error } = await supabase
        .from("complaints")
        .select("*, flats(flat_number, wings(name))")
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      const userIds = (complaintsData || []).map(c => c.user_id);
      const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", userIds);
      const profilesMap: Record<string, any> = {};
      profiles?.forEach(p => { profilesMap[p.id] = p; });
      
      const enriched = (complaintsData || []).map(c => ({
        ...c,
        resident_name: profilesMap[c.user_id]?.full_name,
      }));
      
      setComplaints(enriched);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      toast.error("Failed to load complaints");
    } finally {
      setLoading(false);
    }
  }

  function openComplaint(complaint: Complaint) {
    setSelectedComplaint(complaint);
    setStatus(complaint.status);
    setResponse(complaint.admin_response || "");
  }

  async function handleUpdate() {
    if (!selectedComplaint) return;

    setSaving(true);
    try {
      const updateData: any = {
        status,
        admin_response: response || null,
      };

      if (status === "resolved" || status === "closed") {
        updateData.resolved_at = new Date().toISOString();
      }

      const { error } = await supabase
        .from("complaints")
        .update(updateData)
        .eq("id", selectedComplaint.id);

      if (error) throw error;
      toast.success("Complaint updated successfully");
      setSelectedComplaint(null);
      fetchComplaints();
    } catch (error) {
      console.error("Error updating complaint:", error);
      toast.error("Failed to update complaint");
    } finally {
      setSaving(false);
    }
  }

  const filteredComplaints = complaints.filter((c) => {
    if (filter === "all") return true;
    return c.status === filter;
  });

  const stats = {
    total: complaints.length,
    pending: complaints.filter((c) => c.status === "pending").length,
    inProgress: complaints.filter((c) => c.status === "in_progress").length,
    resolved: complaints.filter((c) => c.status === "resolved" || c.status === "closed").length,
  };

  return (
    <DashboardLayout title="Manage Complaints">
      <div className="space-y-6 animate-fade-in">
        <div className="grid gap-4 md:grid-cols-4">
          <Card
            variant="metric"
            className={`cursor-pointer ${filter === "all" ? "ring-2 ring-primary" : ""}`}
            onClick={() => setFilter("all")}
          >
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </CardContent>
          </Card>
          <Card
            variant="metric"
            className={`cursor-pointer ${filter === "pending" ? "ring-2 ring-primary" : ""}`}
            onClick={() => setFilter("pending")}
          >
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-warning">{stats.pending}</p>
            </CardContent>
          </Card>
          <Card
            variant="metric"
            className={`cursor-pointer ${filter === "in_progress" ? "ring-2 ring-primary" : ""}`}
            onClick={() => setFilter("in_progress")}
          >
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">In Progress</p>
              <p className="text-2xl font-bold text-secondary">{stats.inProgress}</p>
            </CardContent>
          </Card>
          <Card
            variant="metric"
            className={`cursor-pointer ${filter === "resolved" ? "ring-2 ring-primary" : ""}`}
            onClick={() => setFilter("resolved")}
          >
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Resolved</p>
              <p className="text-2xl font-bold text-success">{stats.resolved}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquareWarning className="h-5 w-5" />
              Complaints
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : filteredComplaints.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No complaints found</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Subject</TableHead>
                    <TableHead>Resident</TableHead>
                    <TableHead>Flat</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredComplaints.map((complaint) => (
                    <TableRow key={complaint.id}>
                      <TableCell>
                        <p className="font-medium line-clamp-1">{complaint.subject}</p>
                      </TableCell>
                      <TableCell>{complaint.resident_name || "-"}</TableCell>
                      <TableCell>
                        {complaint.flats?.wings?.name}-{complaint.flats?.flat_number}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{complaint.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={complaint.status as any}>
                          {complaint.status.replace("_", " ")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(complaint.created_at), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openComplaint(complaint)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={!!selectedComplaint} onOpenChange={(open) => !open && setSelectedComplaint(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Complaint Details</DialogTitle>
              <DialogDescription>Review and respond to the complaint</DialogDescription>
            </DialogHeader>
            {selectedComplaint && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Subject</p>
                  <p className="font-medium">{selectedComplaint.subject}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Description</p>
                  <p className="text-sm">{selectedComplaint.description}</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Resident</p>
                    <p className="text-sm">{selectedComplaint.resident_name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Flat</p>
                    <p className="text-sm">
                      {selectedComplaint.flats?.wings?.name}-{selectedComplaint.flats?.flat_number}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {statuses.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Admin Response</Label>
                  <Textarea
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    placeholder="Add a response to the resident..."
                    rows={3}
                  />
                </div>
                <Button onClick={handleUpdate} className="w-full" disabled={saving}>
                  {saving ? "Saving..." : "Update Complaint"}
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
