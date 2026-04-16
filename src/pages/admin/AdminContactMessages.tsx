import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { Mail, MailOpen, Trash2, Eye, Inbox, Clock } from "lucide-react";
import { format } from "date-fns";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}

export default function AdminContactMessages() {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => { fetchMessages(); }, []);

  async function fetchMessages() {
    setLoading(true);
    const { data, error } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      toast.error("Failed to load messages");
    } else {
      setMessages(data || []);
    }
    setLoading(false);
  }

  async function markAsRead(id: string) {
    const { error } = await supabase
      .from("contact_messages")
      .update({ status: "read" })
      .eq("id", id);
    if (error) toast.error("Failed to update");
    else {
      toast.success("Marked as read");
      fetchMessages();
    }
  }

  async function handleDelete() {
    if (!deleteId) return;
    const { error } = await supabase
      .from("contact_messages")
      .delete()
      .eq("id", deleteId);
    if (error) toast.error("Failed to delete");
    else {
      toast.success("Message deleted");
      fetchMessages();
    }
    setDeleteId(null);
  }

  const filtered = filter === "all" ? messages : messages.filter(m => m.status === filter);
  const unreadCount = messages.filter(m => m.status === "unread").length;

  const stats = [
    { label: "Total", value: messages.length, icon: Inbox, color: "text-blue-500" },
    { label: "Unread", value: unreadCount, icon: Mail, color: "text-orange-500" },
    { label: "Read", value: messages.length - unreadCount, icon: MailOpen, color: "text-green-500" },
  ];

  return (
    <DashboardLayout title="Contact Messages">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((s) => (
            <Card
              key={s.label}
              className={`cursor-pointer transition-all ${filter === s.label.toLowerCase() ? "ring-2 ring-primary" : ""}`}
              onClick={() => setFilter(s.label.toLowerCase() === "total" ? "all" : s.label.toLowerCase())}
            >
              <CardContent className="flex items-center gap-4 p-4">
                <s.icon className={`h-8 w-8 ${s.color}`} />
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filter !== "all" && (
          <Button variant="ghost" size="sm" onClick={() => setFilter("all")}>Clear filter</Button>
        )}

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8">Loading...</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-8 text-muted-foreground">No messages found</TableCell></TableRow>
                ) : filtered.map((msg) => (
                  <TableRow key={msg.id} className={msg.status === "unread" ? "bg-primary/5 font-medium" : ""}>
                    <TableCell>
                      <Badge variant={msg.status === "unread" ? "default" : "secondary"}>
                        {msg.status === "unread" ? <><Mail className="h-3 w-3 mr-1" /> Unread</> : <><MailOpen className="h-3 w-3 mr-1" /> Read</>}
                      </Badge>
                    </TableCell>
                    <TableCell>{msg.name}</TableCell>
                    <TableCell className="text-muted-foreground">{msg.email}</TableCell>
                    <TableCell>{msg.subject}</TableCell>
                    <TableCell className="text-muted-foreground">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{format(new Date(msg.created_at), "dd MMM yyyy, HH:mm")}</span>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" onClick={() => { setSelectedMessage(msg); if (msg.status === "unread") markAsRead(msg.id); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-destructive" onClick={() => setDeleteId(msg.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selectedMessage} onOpenChange={() => setSelectedMessage(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{selectedMessage?.subject}</DialogTitle>
          </DialogHeader>
          {selectedMessage && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div><span className="text-muted-foreground">From:</span> {selectedMessage.name}</div>
                <div><span className="text-muted-foreground">Email:</span> {selectedMessage.email}</div>
                <div className="col-span-2"><span className="text-muted-foreground">Date:</span> {format(new Date(selectedMessage.created_at), "dd MMM yyyy, HH:mm")}</div>
              </div>
              <div className="bg-muted/50 rounded-lg p-4 whitespace-pre-wrap text-sm">{selectedMessage.message}</div>
              <div className="flex gap-2">
                <Button variant="outline" asChild><a href={`mailto:${selectedMessage.email}?subject=Re: ${selectedMessage.subject}`}>Reply via Email</a></Button>
                <Button variant="destructive" size="sm" onClick={() => { setDeleteId(selectedMessage.id); setSelectedMessage(null); }}>
                  <Trash2 className="h-4 w-4 mr-1" /> Delete
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete message?</AlertDialogTitle>
            <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
