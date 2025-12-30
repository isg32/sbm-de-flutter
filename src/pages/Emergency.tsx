import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Phone, Shield, Heart, Flame, Wrench, Zap } from "lucide-react";

interface EmergencyContact {
  id: string;
  name: string;
  designation: string;
  phone: string;
  category: string;
}

const categoryIcons: Record<string, any> = {
  security: Shield,
  medical: Heart,
  fire: Flame,
  plumbing: Wrench,
  electrical: Zap,
  general: Phone,
};

const categoryColors: Record<string, string> = {
  security: "bg-primary/10 text-primary",
  medical: "bg-destructive/10 text-destructive",
  fire: "bg-warning/10 text-warning",
  plumbing: "bg-secondary/10 text-secondary",
  electrical: "bg-accent/10 text-accent",
  general: "bg-muted text-muted-foreground",
};

export default function Emergency() {
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContacts();
  }, []);

  async function fetchContacts() {
    try {
      const { data, error } = await supabase
        .from("emergency_contacts")
        .select("*")
        .eq("is_active", true)
        .order("category");

      if (error) throw error;
      setContacts(data || []);
    } catch (error) {
      console.error("Error fetching contacts:", error);
    } finally {
      setLoading(false);
    }
  }

  const groupedContacts = contacts.reduce((acc, contact) => {
    if (!acc[contact.category]) {
      acc[contact.category] = [];
    }
    acc[contact.category].push(contact);
    return acc;
  }, {} as Record<string, EmergencyContact[]>);

  return (
    <DashboardLayout title="Emergency Contacts">
      <div className="space-y-6 animate-fade-in">
        <p className="text-muted-foreground">Important contacts for emergencies</p>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : contacts.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Phone className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No emergency contacts available</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {Object.entries(groupedContacts).map(([category, categoryContacts]) => {
              const Icon = categoryIcons[category] || Phone;
              return (
                <Card key={category}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${categoryColors[category]}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <CardTitle className="text-lg capitalize">{category}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-3 md:grid-cols-2">
                      {categoryContacts.map((contact) => (
                        <div key={contact.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                          <div>
                            <p className="font-medium">{contact.name}</p>
                            <p className="text-sm text-muted-foreground">{contact.designation}</p>
                          </div>
                          <a
                            href={`tel:${contact.phone}`}
                            className="text-primary hover:underline font-medium"
                          >
                            {contact.phone}
                          </a>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
