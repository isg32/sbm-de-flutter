import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Receipt,
  MessageSquareWarning,
  Bell,
  Calendar,
  Car,
  Users,
  Phone,
  FileText,
  Building2,
  Settings,
  LogOut,
  Shield,
  UserCog,
  Megaphone,
  Wallet,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const userMenuItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Bills & Payments", url: "/bills", icon: Receipt },
  { title: "Complaints", url: "/complaints", icon: MessageSquareWarning },
  { title: "Notice Board", url: "/notices", icon: Bell },
  { title: "Amenity Booking", url: "/bookings", icon: Calendar },
  { title: "Parking Requests", url: "/parking", icon: Car },
  { title: "Visitor Log", url: "/visitors", icon: Users },
  { title: "Emergency Contacts", url: "/emergency", icon: Phone },
  { title: "Documents", url: "/documents", icon: FileText },
];

const adminMenuItems = [
  { title: "Admin Dashboard", url: "/admin", icon: Shield },
  { title: "Manage Users", url: "/admin/users", icon: UserCog },
  { title: "Manage Flats", url: "/admin/flats", icon: Building2 },
  { title: "Billing Engine", url: "/admin/billing", icon: Receipt },
  { title: "Broadcast Notices", url: "/admin/notices", icon: Megaphone },
  { title: "Manage Complaints", url: "/admin/complaints", icon: MessageSquareWarning },
  { title: "Approve Bookings", url: "/admin/bookings", icon: Calendar },
  { title: "Parking Approvals", url: "/admin/parking", icon: Car },
  { title: "Finance & Ledger", url: "/admin/finance", icon: Wallet },
  { title: "Contact Messages", url: "/admin/messages", icon: MessageCircle },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const { profile, userRole, signOut } = useAuth();

  const isActive = (path: string) => location.pathname === path;
  const isAdmin = userRole === "admin";

  return (
    <Sidebar
      className={cn(
        "border-r-0 transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
      collapsible="icon"
    >
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <Link to="/dashboard" className="flex items-center gap-3">
          <div className="w-10 h-10 gradient-secondary rounded-lg flex items-center justify-center flex-shrink-0">
            <Building2 className="w-5 h-5 text-secondary-foreground" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="font-display font-bold text-lg text-sidebar-foreground truncate">
                SBM-Phi
              </h1>
              <p className="text-xs text-sidebar-foreground/60 truncate">
                Society Management
              </p>
            </div>
          )}
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs uppercase tracking-wider px-2">
            {!collapsed && "Main Menu"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {userMenuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.url)}
                    tooltip={item.title}
                    className={cn(
                      "transition-all duration-200",
                      isActive(item.url)
                        ? "bg-sidebar-primary text-sidebar-primary-foreground"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                    )}
                  >
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs uppercase tracking-wider px-2">
              {!collapsed && "Administration"}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminMenuItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(item.url)}
                      tooltip={item.title}
                      className={cn(
                        "transition-all duration-200",
                        isActive(item.url)
                          ? "bg-sidebar-primary text-sidebar-primary-foreground"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      )}
                    >
                      <Link to={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <Avatar className="h-9 w-9 flex-shrink-0">
            <AvatarImage src={profile?.avatar_url || ""} />
            <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-sm">
              {profile?.full_name?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {profile?.full_name || "User"}
              </p>
              <p className="text-xs text-sidebar-foreground/60 truncate">
                {profile?.email}
              </p>
            </div>
          )}
        </div>
        <div className={cn("flex gap-2 mt-3", collapsed && "flex-col")}>
          <Button
            variant="ghost"
            size={collapsed ? "icon" : "sm"}
            className="flex-1 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
            asChild
          >
            <Link to="/settings">
              <Settings className="h-4 w-4" />
              {!collapsed && <span className="ml-2">Settings</span>}
            </Link>
          </Button>
          <Button
            variant="ghost"
            size={collapsed ? "icon" : "sm"}
            onClick={() => signOut()}
            className="flex-1 text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <LogOut className="h-4 w-4" />
            {!collapsed && <span className="ml-2">Logout</span>}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export function DashboardHeader({ title }: { title: string }) {
  const { profile } = useAuth();

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur-sm px-6">
      <SidebarTrigger className="-ml-2" />
      <div className="flex-1">
        <h1 className="font-display text-xl font-semibold text-foreground">
          {title}
        </h1>
      </div>
      <div className="flex items-center gap-4">
        <ThemeToggle />
        <span className="text-sm text-muted-foreground hidden sm:block">
          Welcome, {profile?.full_name?.split(" ")[0] || "User"}
        </span>
      </div>
    </header>
  );
}
