import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { MessageSquareWarning, Plus, Clock } from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
}

const categories = [
  { value: "maintenance", label: "Maintenance" },
  { value: "security", label: "Security" },
  { value: "cleanliness", label: "Cleanliness" },
  { value: "noise", label: "Noise" },
  { value: "parking", label: "Parking" },
  { value: "general", label: "General" },
];

export default function Complaints() {
  const { user, flatId } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    subject: "",
    description: "",
    category: "general",
  });

  useEffect(() => {
    fetchComplaints();
  }, []);

  async function fetchComplaints() {
    try {
      const { data, error } = await supabase
        .from("complaints")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setComplaints(data || []);
    } catch (error) {
      console.error("Error fetching complaints:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !flatId) {
      toast.error("You need a flat assigned to raise complaints");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase.from("complaints").insert({
        user_id: user.id,
        flat_id: flatId,
        subject: formData.subject,
        description: formData.description,
        category: formData.category,
      });

      if (error) throw error;
      
      toast.success("Complaint submitted successfully");
      setDialogOpen(false);
      setFormData({ subject: "", description: "", category: "general" });
      fetchComplaints();
    } catch (error) {
      console.error("Error submitting complaint:", error);
      toast.error("Failed to submit complaint");
    } finally {
      setSubmitting(false);
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "pending";
      case "in_progress": return "in_progress";
      case "resolved": return "resolved";
      case "closed": return "closed";
      default: return "default";
    }
  };

  return (
    <DashboardLayout title="Complaints">
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground">Track and manage your complaints</p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={!flatId}>
                <Plus className="h-4 w-4 mr-2" />
                Raise Complaint
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Raise a New Complaint</DialogTitle>
                <DialogDescription>Submit your complaint and we'll address it promptly</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Brief description of the issue"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Provide detailed information about your complaint"
                    rows={4}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit Complaint"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {!flatId && (
          <Card className="border-warning bg-warning/5">
            <CardContent className="flex items-center gap-4 py-4">
              <Clock className="h-6 w-6 text-warning" />
              <p className="text-sm text-muted-foreground">
                Contact your admin to get a flat assigned before raising complaints.
              </p>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : complaints.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <MessageSquareWarning className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No complaints yet</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {complaints.map((complaint) => (
              <Card key={complaint.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{complaint.subject}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        {format(new Date(complaint.created_at), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge variant="secondary">{complaint.category}</Badge>
                      <Badge variant={getStatusColor(complaint.status) as any}>
                        {complaint.status.replace("_", " ")}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-foreground">{complaint.description}</p>
                  {complaint.admin_response && (
                    <div className="mt-4 p-3 rounded-lg bg-muted">
                      <p className="text-xs font-medium text-muted-foreground mb-1">Admin Response:</p>
                      <p className="text-sm">{complaint.admin_response}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
