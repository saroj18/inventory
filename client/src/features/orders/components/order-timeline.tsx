import { OrderStatusBadge } from "@/components/common/status-badge";
import { ORDER_STATUS_META } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import type { Order } from "@/types/order";
import { sortStatusHistory } from "@/features/orders/order-utils";

export function OrderTimeline({ order }: { order: Order }) {
  const events = sortStatusHistory(order);

  if (events.length === 0) {
    return (
      <div className="flex items-start gap-3">
        <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-primary ring-4 ring-primary/10" />
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <OrderStatusBadge status={order.status} />
            <span className="text-xs text-muted-foreground">
              {formatDateTime(order.createdAt)}
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            {ORDER_STATUS_META[order.status]?.description ?? "Current order status."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <ol className="space-y-5">
      {events.map((event, index) => {
        const timestamp = event.timestamp ?? event.createdAt;
        const isLatest = index === events.length - 1;
        return (
          <li key={`${event.status}-${index}`} className="relative flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={
                  isLatest
                    ? "mt-1.5 size-2.5 shrink-0 rounded-full bg-primary ring-4 ring-primary/15"
                    : "mt-1.5 size-2.5 shrink-0 rounded-full bg-muted-foreground/40"
                }
              />
              {!isLatest ? <span className="mt-1 w-px flex-1 bg-border" /> : null}
            </div>
            <div className="space-y-1 pb-1">
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge status={event.status} />
                <span className="text-xs text-muted-foreground">{formatDateTime(timestamp)}</span>
              </div>
              {event.note ? (
                <p className="text-sm text-muted-foreground">{event.note}</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
