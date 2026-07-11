import "@/App.css";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import LandingPage from "@/pages/LandingPage";
import TryOnPage from "@/pages/TryOnPage";
import GalleryPage from "@/pages/GalleryPage";
import SalonsPage from "@/pages/SalonsPage";
import SalonDetailPage from "@/pages/SalonDetailPage";
import BookPage from "@/pages/BookPage";
import BookingsPage from "@/pages/BookingsPage";
import AdminPage from "@/pages/AdminPage";
import NotFoundPage from "@/pages/NotFoundPage";

function App() {
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/try-on" element={<TryOnPage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/salons" element={<SalonsPage />} />
          <Route path="/salons/:salonId" element={<SalonDetailPage />} />
          <Route path="/book/:salonId" element={<BookPage />} />
          <Route path="/bookings" element={<BookingsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}

export default App;
