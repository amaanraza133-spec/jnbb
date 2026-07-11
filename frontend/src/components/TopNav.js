import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { NAV } from "@/constants/testIds";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/", label: "Home", testid: NAV.linkHome },
  { to: "/try-on", label: "Try-On", testid: NAV.linkTryOn },
  { to: "/gallery", label: "Gallery", testid: NAV.linkGallery },
  { to: "/salons", label: "Salons", testid: NAV.linkSalons },
  { to: "/bookings", label: "Bookings", testid: NAV.linkBookings },
];

export const TopNav = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const renderLink = (l, isMobile = false) => (
    <NavLink
      key={l.to}
      to={l.to}
      end={l.to === "/"}
      onClick={() => setOpen(false)}
      data-testid={l.testid}
      className={({ isActive }) =>
        cn(
          "relative text-sm font-medium transition-colors",
          isMobile ? "block py-2" : "px-3 py-2 rounded-md",
          isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
        )
      }
    >
      {({ isActive }) => (
        <span className="relative">
          {l.label}
          {isActive && !isMobile && (
            <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-[hsl(var(--olan-teal))]" />
          )}
        </span>
      )}
    </NavLink>
  );

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-background/70 border-b border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" data-testid={NAV.brand} className="flex items-center gap-2 group">
          <span className="grid place-items-center h-8 w-8 rounded-lg bg-[hsl(var(--olan-ink))] text-[hsl(var(--olan-paper))]">
            <Sparkles className="h-4 w-4" strokeWidth={1.75} />
          </span>
          <span className="font-display text-xl font-semibold tracking-tight">Olan</span>
          <span className="hidden sm:inline text-xs text-muted-foreground ml-2">Virtual Try-On · Booking</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map((l) => renderLink(l))}
          <Link
            to="/admin"
            data-testid={NAV.linkAdmin}
            className={cn(
              "ml-2 px-3 py-2 rounded-md text-sm font-medium transition-colors border border-border",
              location.pathname.startsWith("/admin")
                ? "bg-secondary text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Admin
          </Link>
        </nav>

        <div className="md:hidden flex items-center">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" data-testid={NAV.sheetTrigger}>
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <div className="mt-8 flex flex-col gap-2">
                {LINKS.map((l) => renderLink(l, true))}
                <Link
                  to="/admin"
                  onClick={() => setOpen(false)}
                  data-testid={NAV.linkAdmin + "-mobile"}
                  className="block py-2 text-sm font-medium text-muted-foreground hover:text-foreground"
                >
                  Admin
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};
