import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Construction } from "lucide-react";

export default function AdminUsers() {
  return (
    <DashboardLayout title="Manage Users">
      <Card><CardContent className="flex flex-col items-center py-12">
        <Construction className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-muted-foreground">User management coming soon</p>
      </CardContent></Card>
    </DashboardLayout>
  );
}
