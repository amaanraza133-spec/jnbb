import { TopNav } from "@/components/TopNav";
import { Footer } from "@/components/Footer";
import { Toaster } from "@/components/ui/sonner";

export const AppShell = ({ children }) => (
  <div className="min-h-screen flex flex-col">
    <TopNav />
    <main className="flex-1">{children}</main>
    <Footer />
    <Toaster position="top-center" richColors closeButton />
  </div>
);
