import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const SERVICE_COLORS: Record<string, string> = {
  dアニメストア: "bg-orange-500/10 text-orange-700 border-orange-200",
  "DMM TV": "bg-blue-500/10 text-blue-700 border-blue-200",
  "U-NEXT": "bg-emerald-500/10 text-emerald-700 border-emerald-200",
};

interface StreamingBadgeProps {
  name: string;
  url?: string | null;
}

export function StreamingBadge({ name, url }: StreamingBadgeProps) {
  const colorClass =
    SERVICE_COLORS[name] ?? "bg-gray-500/10 text-gray-700 border-gray-200";

  const badge = (
    <Badge
      variant="outline"
      className={cn("rounded-full text-xs px-2.5 py-0.5", colorClass)}
    >
      {name}
    </Badge>
  );

  if (url) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer">
        {badge}
      </a>
    );
  }

  return badge;
}
