import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { Users, Search, Edit, Shield, User } from "lucide-react";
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

interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  created_at: string;
  role?: string;
  flat_number?: string;
}

interface Flat {
  id: string;
  flat_number: string;
  wing_id: string;
  user_id: string | null;
  wings?: { name: string };
}

export default function AdminUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [flats, setFlats] = useState<Flat[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editUser, setEditUser] = useState<UserProfile | null>(null);
  const [selectedFlat, setSelectedFlat] = useState<string>("");
  const [selectedRole, setSelectedRole] = useState<string>("user");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([fetchUsers(), fetchFlats()]);
  }, []);

  async function fetchUsers() {
    try {
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      if (profilesError) throw profilesError;

      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("user_id, role");

      if (rolesError) throw rolesError;

      const { data: flatsData, error: flatsError } = await supabase
        .from("flats")
        .select("user_id, flat_number");

      if (flatsError) throw flatsError;

      const enrichedUsers = (profiles || []).map((profile) => ({
        ...profile,
        role: roles?.find((r) => r.user_id === profile.id)?.role || "user",
        flat_number: flatsData?.find((f) => f.user_id === profile.id)?.flat_number,
      }));

      setUsers(enrichedUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  async function fetchFlats() {
    try {
      const { data, error } = await supabase
        .from("flats")
        .select("*, wings(name)")
        .order("flat_number");

      if (error) throw error;
      setFlats(data || []);
    } catch (error) {
      console.error("Error fetching flats:", error);
    }
  }

  async function handleEditUser(user: UserProfile) {
    setEditUser(user);
    setSelectedRole(user.role || "user");
    
    const userFlat = flats.find((f) => f.flat_number === user.flat_number);
    setSelectedFlat(userFlat?.id || "none");
  }

  async function handleSaveUser() {
    if (!editUser) return;
    
    setSaving(true);
    try {
      // Update role - delete existing and insert new
      await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", editUser.id);

      const { error: roleError } = await supabase
        .from("user_roles")
        .insert({
          user_id: editUser.id,
          role: selectedRole as "admin" | "user",
        });

      if (roleError) throw roleError;

      // Update flat assignment
      // First, remove user from any existing flat
      await supabase
        .from("flats")
        .update({ user_id: null })
        .eq("user_id", editUser.id);

      // Then assign to new flat if selected
      if (selectedFlat && selectedFlat !== "none") {
        const { error: flatError } = await supabase
          .from("flats")
          .update({ user_id: editUser.id })
          .eq("id", selectedFlat);

        if (flatError) throw flatError;
      }

      toast.success("User updated successfully");
      setEditUser(null);
      fetchUsers();
      fetchFlats();
    } catch (error) {
      console.error("Error updating user:", error);
      toast.error("Failed to update user");
    } finally {
      setSaving(false);
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.full_name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
  );

  const availableFlats = flats.filter(
    (flat) => !flat.user_id || flat.flat_number === editUser?.flat_number
  );

  return (
    <DashboardLayout title="Manage Users">
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Badge variant="secondary" className="text-sm">
            {users.length} users
          </Badge>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              All Users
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
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Flat</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.full_name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.phone || "-"}</TableCell>
                      <TableCell>
                        {user.flat_number ? (
                          <Badge variant="secondary">{user.flat_number}</Badge>
                        ) : (
                          <span className="text-muted-foreground">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={user.role === "admin" ? "default" : "outline"}>
                          {user.role === "admin" ? (
                            <><Shield className="h-3 w-3 mr-1" />Admin</>
                          ) : (
                            <><User className="h-3 w-3 mr-1" />User</>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditUser(user)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Dialog open={!!editUser} onOpenChange={(open) => !open && setEditUser(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User: {editUser?.full_name}</DialogTitle>
              <DialogDescription>Update user role and flat assignment</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={editUser?.email || ""} disabled className="bg-muted" />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Assign Flat</Label>
                <Select value={selectedFlat} onValueChange={setSelectedFlat}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select flat" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Flat</SelectItem>
                    {flats.map((flat) => (
                      <SelectItem key={flat.id} value={flat.id}>
                        {flat.wings?.name}-{flat.flat_number}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleSaveUser} className="w-full" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
