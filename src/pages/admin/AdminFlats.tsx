import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { Building2, Plus, Edit, Trash2 } from "lucide-react";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface Wing {
  id: string;
  name: string;
}

interface Flat {
  id: string;
  flat_number: string;
  floor_number: number;
  user_id: string | null;
  square_footage: number;
  bedrooms: number;
  wing_id: string;
  wings?: { name: string };
  resident_name?: string;
  resident_email?: string;
  profiles?: { full_name: string; email: string };
}

export default function AdminFlats() {
  const [flats, setFlats] = useState<Flat[]>([]);
  const [wings, setWings] = useState<Wing[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editFlat, setEditFlat] = useState<Flat | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    flat_number: "",
    floor_number: 1,
    square_footage: 1000,
    bedrooms: 2,
    wing_id: "",
  });

  useEffect(() => {
    Promise.all([fetchFlats(), fetchWings()]);
  }, []);

  async function fetchFlats() {
    try {
      const { data: flatsData, error } = await supabase
        .from("flats")
        .select("*, wings(name)")
        .order("flat_number");

      if (error) throw error;
      
      // Get profiles for assigned flats
      const userIds = (flatsData || []).filter(f => f.user_id).map(f => f.user_id);
      let profilesMap: Record<string, any> = {};
      
      if (userIds.length > 0) {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, full_name, email")
          .in("id", userIds);
        
        profiles?.forEach(p => { profilesMap[p.id] = p; });
      }
      
      const enrichedFlats = (flatsData || []).map(flat => ({
        ...flat,
        resident_name: flat.user_id ? profilesMap[flat.user_id]?.full_name : null,
        resident_email: flat.user_id ? profilesMap[flat.user_id]?.email : null,
      }));
      
      setFlats(enrichedFlats);
    } catch (error) {
      console.error("Error fetching flats:", error);
      toast.error("Failed to load flats");
    } finally {
      setLoading(false);
    }
  }

  async function fetchWings() {
    try {
      const { data, error } = await supabase.from("wings").select("*").order("name");
      if (error) throw error;
      setWings(data || []);
    } catch (error) {
      console.error("Error fetching wings:", error);
    }
  }

  function openCreateDialog() {
    setEditFlat(null);
    setFormData({
      flat_number: "",
      floor_number: 1,
      square_footage: 1000,
      bedrooms: 2,
      wing_id: wings[0]?.id || "",
    });
    setDialogOpen(true);
  }

  function openEditDialog(flat: Flat) {
    setEditFlat(flat);
    setFormData({
      flat_number: flat.flat_number,
      floor_number: flat.floor_number,
      square_footage: flat.square_footage,
      bedrooms: flat.bedrooms,
      wing_id: flat.wing_id,
    });
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    try {
      if (editFlat) {
        const { error } = await supabase
          .from("flats")
          .update({
            flat_number: formData.flat_number,
            floor_number: formData.floor_number,
            square_footage: formData.square_footage,
            bedrooms: formData.bedrooms,
            wing_id: formData.wing_id,
          })
          .eq("id", editFlat.id);

        if (error) throw error;
        toast.success("Flat updated successfully");
      } else {
        const { error } = await supabase.from("flats").insert({
          flat_number: formData.flat_number,
          floor_number: formData.floor_number,
          square_footage: formData.square_footage,
          bedrooms: formData.bedrooms,
          wing_id: formData.wing_id,
        });

        if (error) throw error;
        toast.success("Flat created successfully");
      }

      setDialogOpen(false);
      fetchFlats();
    } catch (error) {
      console.error("Error saving flat:", error);
      toast.error("Failed to save flat");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteId) return;

    try {
      const { error } = await supabase.from("flats").delete().eq("id", deleteId);
      if (error) throw error;
      toast.success("Flat deleted successfully");
      fetchFlats();
    } catch (error) {
      console.error("Error deleting flat:", error);
      toast.error("Failed to delete flat. It may have associated records.");
    } finally {
      setDeleteId(null);
    }
  }

  return (
    <DashboardLayout title="Manage Flats">
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <Badge variant="secondary" className="text-sm">
            {flats.length} flats
          </Badge>
          <Button onClick={openCreateDialog}>
            <Plus className="h-4 w-4 mr-2" />
            Add Flat
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              All Flats
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Flat No.</TableHead>
                    <TableHead>Wing</TableHead>
                    <TableHead>Floor</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Bedrooms</TableHead>
                    <TableHead>Resident</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {flats.map((flat) => (
                    <TableRow key={flat.id}>
                      <TableCell className="font-medium">{flat.flat_number}</TableCell>
                      <TableCell>{flat.wings?.name || "-"}</TableCell>
                      <TableCell>{flat.floor_number}</TableCell>
                      <TableCell>{flat.square_footage} sq.ft</TableCell>
                      <TableCell>{flat.bedrooms} BHK</TableCell>
                      <TableCell>
                        {flat.resident_name ? (
                          <div>
                            <p className="font-medium">{flat.resident_name}</p>
                            <p className="text-xs text-muted-foreground">{flat.resident_email}</p>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Vacant</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(flat)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteId(flat.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editFlat ? "Edit Flat" : "Add New Flat"}</DialogTitle>
              <DialogDescription>
                {editFlat ? "Update flat details below" : "Enter the details for the new flat"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Flat Number</Label>
                  <Input
                    value={formData.flat_number}
                    onChange={(e) => setFormData({ ...formData, flat_number: e.target.value })}
                    placeholder="e.g., 101"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Wing</Label>
                  <Select
                    value={formData.wing_id}
                    onValueChange={(value) => setFormData({ ...formData, wing_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select wing" />
                    </SelectTrigger>
                    <SelectContent>
                      {wings.map((wing) => (
                        <SelectItem key={wing.id} value={wing.id}>
                          {wing.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Floor</Label>
                  <Input
                    type="number"
                    value={formData.floor_number}
                    onChange={(e) => setFormData({ ...formData, floor_number: parseInt(e.target.value) })}
                    min={0}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Size (sq.ft)</Label>
                  <Input
                    type="number"
                    value={formData.square_footage}
                    onChange={(e) => setFormData({ ...formData, square_footage: parseInt(e.target.value) })}
                    min={100}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Bedrooms</Label>
                  <Input
                    type="number"
                    value={formData.bedrooms}
                    onChange={(e) => setFormData({ ...formData, bedrooms: parseInt(e.target.value) })}
                    min={1}
                    max={10}
                    required
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? "Saving..." : editFlat ? "Update Flat" : "Create Flat"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Flat?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the flat and remove all associated data.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </DashboardLayout>
  );
}
