export const Footer = () => (
  <footer className="mt-24 border-t border-border">
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid gap-6 sm:grid-cols-3 text-sm">
      <div>
        <div className="font-display text-lg font-semibold">Olan</div>
        <p className="text-muted-foreground mt-2">
          Try any look before you commit. Book with confidence.
        </p>
      </div>
      <div>
        <div className="font-medium">Product</div>
        <ul className="mt-2 space-y-1 text-muted-foreground">
          <li>Virtual try-on</li>
          <li>Salon marketplace</li>
          <li>Booking flow</li>
        </ul>
      </div>
      <div>
        <div className="font-medium">Privacy</div>
        <p className="text-muted-foreground mt-2">
          Your photos stay in your browser session. No login. Delete any time.
        </p>
      </div>
    </div>
    <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
      © {new Date().getFullYear()} Olan. Photos generated with Gemini Nano Banana.
    </div>
  </footer>
);
