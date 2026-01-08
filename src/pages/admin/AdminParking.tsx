import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { Car, Check, X, Eye } from "lucide-react";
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

interface ParkingRequest {
  id: string;
  vehicle_type: string;
  vehicle_number: string;
  request_type: string;
  status: string;
  valid_from: string | null;
  valid_until: string | null;
  admin_notes: string | null;
  created_at: string;
  user_id: string;
  flats?: { flat_number: string; wings?: { name: string } };
  resident_name?: string;
}

export default function AdminParking() {
  const [requests, setRequests] = useState<ParkingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<ParkingRequest | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("pending");

  useEffect(() => {
    fetchRequests();
  }, []);

  async function fetchRequests() {
    try {
      const { data: requestsData, error } = await supabase
        .from("parking_requests")
        .select("*, flats(flat_number, wings(name))")
        .order("created_at", { ascending: false });

      if (error) throw error;
      
      const userIds = (requestsData || []).map(r => r.user_id);
      const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", userIds);
      const profilesMap: Record<string, any> = {};
      profiles?.forEach(p => { profilesMap[p.id] = p; });
      
      const enriched = (requestsData || []).map(r => ({
        ...r,
        resident_name: profilesMap[r.user_id]?.full_name,
      }));
      
      setRequests(enriched);
    } catch (error) {
      console.error("Error fetching requests:", error);
      toast.error("Failed to load parking requests");
    } finally {
      setLoading(false);
    }
  }

  function openRequest(request: ParkingRequest) {
    setSelectedRequest(request);
    setAdminNotes(request.admin_notes || "");
  }

  async function handleUpdateStatus(newStatus: string) {
    if (!selectedRequest) return;

    setSaving(true);
    try {
      const { error } = await supabase
        .from("parking_requests")
        .update({
          status: newStatus,
          admin_notes: adminNotes || null,
        })
        .eq("id", selectedRequest.id);

      if (error) throw error;
      toast.success(`Request ${newStatus}`);
      setSelectedRequest(null);
      fetchRequests();
    } catch (error) {
      console.error("Error updating request:", error);
      toast.error("Failed to update request");
    } finally {
      setSaving(false);
    }
  }

  const filteredRequests = requests.filter((r) => {
    if (filter === "all") return true;
    return r.status === filter;
  });

  const stats = {
    total: requests.length,
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    rejected: requests.filter((r) => r.status === "rejected").length,
  };

  return (
    <DashboardLayout title="Parking Approvals">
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
            className={`cursor-pointer ${filter === "approved" ? "ring-2 ring-primary" : ""}`}
            onClick={() => setFilter("approved")}
          >
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Approved</p>
              <p className="text-2xl font-bold text-success">{stats.approved}</p>
            </CardContent>
          </Card>
          <Card
            variant="metric"
            className={`cursor-pointer ${filter === "rejected" ? "ring-2 ring-primary" : ""}`}
            onClick={() => setFilter("rejected")}
          >
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Rejected</p>
              <p className="text-2xl font-bold text-destructive">{stats.rejected}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="h-5 w-5" />
              Parking Requests
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : filteredRequests.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No parking requests found</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Vehicle</TableHead>
                    <TableHead>Resident</TableHead>
                    <TableHead>Flat</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Requested</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{request.vehicle_number}</p>
                          <p className="text-xs text-muted-foreground capitalize">
                            {request.vehicle_type}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>{request.resident_name || "-"}</TableCell>
                      <TableCell>
                        {request.flats?.wings?.name}-{request.flats?.flat_number}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {request.request_type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={request.status as any}>{request.status}</Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(request.created_at), "MMM d, yyyy")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openRequest(request)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {request.status === "pending" && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedRequest(request);
                                  setAdminNotes("");
                                  handleUpdateStatus("approved");
                                }}
                              >
                                <Check className="h-4 w-4 text-success" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setSelectedRequest(request);
                                  setAdminNotes("");
                                  handleUpdateStatus("rejected");
                                }}
                              >
                                <X className="h-4 w-4 text-destructive" />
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

        <Dialog open={!!selectedRequest} onOpenChange={(open) => !open && setSelectedRequest(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Parking Request Details</DialogTitle>
              <DialogDescription>Review and manage the parking request</DialogDescription>
            </DialogHeader>
            {selectedRequest && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Vehicle</p>
                    <p className="font-medium">{selectedRequest.vehicle_number}</p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {selectedRequest.vehicle_type}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Resident</p>
                    <p className="font-medium">{selectedRequest.resident_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedRequest.flats?.wings?.name}-{selectedRequest.flats?.flat_number}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Request Type</p>
                    <p className="font-medium capitalize">{selectedRequest.request_type}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <Badge variant={selectedRequest.status as any} className="mt-1">
                      {selectedRequest.status}
                    </Badge>
                  </div>
                </div>
                {(selectedRequest.valid_from || selectedRequest.valid_until) && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Valid From</p>
                      <p className="text-sm">
                        {selectedRequest.valid_from
                          ? format(new Date(selectedRequest.valid_from), "MMM d, yyyy")
                          : "-"}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Valid Until</p>
                      <p className="text-sm">
                        {selectedRequest.valid_until
                          ? format(new Date(selectedRequest.valid_until), "MMM d, yyyy")
                          : "-"}
                      </p>
                    </div>
                  </div>
                )}
                {selectedRequest.status === "pending" && (
                  <>
                    <div className="space-y-2">
                      <Label>Admin Notes (Optional)</Label>
                      <Textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="Add notes for the resident..."
                        rows={2}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        onClick={() => handleUpdateStatus("approved")}
                        disabled={saving}
                      >
                        <Check className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={() => handleUpdateStatus("rejected")}
                        disabled={saving}
                      >
                        <X className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
