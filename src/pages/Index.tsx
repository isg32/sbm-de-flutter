import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Building2, Shield, Receipt, Calendar, MessageSquareWarning, Users } from "lucide-react";

export default function Index() {
  return (
    <div className="min-h-screen bg-background">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
      </div>

      <header className="relative z-10 border-b bg-background/80 backdrop-blur-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center shadow-primary">
              <Building2 className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold">SBM-Phi</span>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild><Link to="/auth">Sign In</Link></Button>
            <Button asChild><Link to="/auth">Get Started</Link></Button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        <section className="container py-24 text-center">
          <div className="animate-slide-up max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Shield className="w-4 h-4" /> Secure Society Management
            </div>
            <h1 className="font-display text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
              Manage Your Society<br /><span className="text-primary">Effortlessly</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              A comprehensive dashboard for residential society members and administrators. 
              Handle billing, complaints, bookings, and more in one place.
            </p>
            <div className="flex gap-4 justify-center">
              <Button size="xl" asChild><Link to="/auth">Start Now</Link></Button>
              <Button size="xl" variant="outline" asChild><Link to="/auth">Learn More</Link></Button>
            </div>
          </div>
        </section>

        <section className="container py-16">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Receipt, title: "Bill Management", desc: "View and pay maintenance bills seamlessly" },
              { icon: Calendar, title: "Amenity Booking", desc: "Reserve common areas with ease" },
              { icon: MessageSquareWarning, title: "Complaint Tracking", desc: "Raise and track complaints in real-time" },
            ].map((f, i) => (
              <div key={i} className="p-6 rounded-xl border bg-card shadow-md hover:shadow-lg transition-all animate-slide-up" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <f.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{f.title}</h3>
                <p className="text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t py-8">
        <div className="container text-center text-muted-foreground text-sm">
          © 2024 SBM-Phi. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
