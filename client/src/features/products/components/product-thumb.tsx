import { Package } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface ProductThumbProps {
  src?: string;
  alt: string;
  className?: string;
  iconClassName?: string;
}

export function ProductThumb({ src, alt, className, iconClassName }: ProductThumbProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center bg-muted text-muted-foreground",
          className,
        )}
        role="img"
        aria-label={alt}
      >
        <Package className={cn("size-8", iconClassName)} aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={cn("object-cover", className)}
      loading="lazy"
    />
  );
}
