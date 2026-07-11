import { Link } from "react-router-dom";
import { CalendarCheck, MapPin, Star } from "lucide-react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SALON } from "@/constants/testIds";

export const SalonCard = ({ salon }) => {
  const topServices = (salon.services || []).slice(0, 3);
  return (
    <div
      data-testid={SALON.card}
      className="group flex flex-col rounded-2xl border border-border bg-card overflow-hidden hover:shadow-[0_18px_50px_-28px_hsl(var(--olan-shadow)/0.4)] hover:-translate-y-[1px] transition-[box-shadow,transform]"
    >
      <AspectRatio ratio={16 / 10} className="bg-muted">
        {salon.cover_url && (
          <img
            src={salon.cover_url}
            alt={salon.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
      </AspectRatio>
      <div className="p-4 flex flex-col gap-3 flex-1">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-semibold leading-tight">{salon.name}</h3>
            <div className="flex items-center gap-1 text-sm">
              <Star className="h-3.5 w-3.5 fill-[hsl(var(--olan-gold))] text-[hsl(var(--olan-gold))]" />
              <span className="font-medium">{salon.rating?.toFixed(1)}</span>
              <span className="text-muted-foreground">({salon.reviews_count})</span>
            </div>
          </div>
          <div className="mt-1 text-sm text-muted-foreground flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" /> {salon.city}
          </div>
        </div>
        {salon.tagline && (
          <p className="text-sm text-muted-foreground line-clamp-2">{salon.tagline}</p>
        )}
        <div className="flex flex-wrap gap-1.5">
          {topServices.map((s) => (
            <Badge key={s.name} variant="secondary" className="font-normal">
              {s.name}
            </Badge>
          ))}
        </div>
        <div className="mt-auto flex items-center gap-2 pt-2">
          <Button asChild size="sm" data-testid={SALON.cardBook}>
            <Link to={`/book/${salon.id}`}>
              <CalendarCheck className="h-4 w-4 mr-1.5" /> Book
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm" data-testid={SALON.cardDetails}>
            <Link to={`/salons/${salon.id}`}>Details</Link>
          </Button>
        </div>
      </div>
    </div>
  );
};
