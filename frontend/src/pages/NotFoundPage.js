import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NotFoundPage = () => (
  <div className="max-w-3xl mx-auto text-center py-24 px-4">
    <div className="font-display text-6xl font-semibold">404</div>
    <p className="mt-2 text-muted-foreground">This look doesn’t exist. Yet.</p>
    <div className="mt-6">
      <Button asChild>
        <Link to="/">Back home</Link>
      </Button>
    </div>
  </div>
);

export default NotFoundPage;
