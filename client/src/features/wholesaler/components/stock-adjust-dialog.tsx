import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Spinner } from "@/components/common/loading";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAddStock, useReduceStock } from "@/hooks/use-inventory";
import { getErrorMessage } from "@/lib/utils";
import type { InventoryItem } from "@/types/inventory";

interface StockAdjustDialogProps {
  item: InventoryItem | null;
  mode: "add" | "reduce";
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function StockAdjustDialog({
  item,
  mode,
  open,
  onOpenChange,
}: StockAdjustDialogProps) {
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const addStock = useAddStock();
  const reduceStock = useReduceStock();
  const isPending = addStock.isPending || reduceStock.isPending;

  useEffect(() => {
    if (open) {
      setQuantity("");
      setNote("");
      setError(null);
    }
  }, [open]);

  const available = item ? (item.available ?? item.stock) : 0;
  const isAdd = mode === "add";

  const handleSubmit = async () => {
    if (!item) return;
    const parsed = Number(quantity);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      setError("Enter a whole number greater than zero.");
      return;
    }
    if (!isAdd && parsed > available) {
      setError(`You can reduce at most ${available} unit${available === 1 ? "" : "s"}.`);
      return;
    }

    const input = { quantity: parsed, note: note.trim() || undefined };

    try {
      if (isAdd) {
        await addStock.mutateAsync({ productId: item.productId, input });
      } else {
        await reduceStock.mutateAsync({ productId: item.productId, input });
      }
      toast.success(
        isAdd
          ? `Added ${parsed} unit${parsed === 1 ? "" : "s"} to stock`
          : `Removed ${parsed} unit${parsed === 1 ? "" : "s"} from stock`,
      );
      onOpenChange(false);
    } catch (adjustError) {
      toast.error(getErrorMessage(adjustError, "Unable to update stock."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isAdd ? "Add stock" : "Reduce stock"}</DialogTitle>
          <DialogDescription>
            {item?.product?.name ?? "This product"} · {available} available
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="stock-quantity">Quantity</Label>
            <Input
              id="stock-quantity"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={quantity}
              onChange={(event) => {
                setQuantity(event.target.value);
                setError(null);
              }}
              placeholder={isAdd ? "e.g. 50" : "e.g. 5"}
              aria-invalid={Boolean(error)}
            />
            {error ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {error}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="stock-note">Note (optional)</Label>
            <Textarea
              id="stock-note"
              rows={2}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder={isAdd ? "Supplier delivery, restock, etc." : "Damaged, correction, etc."}
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={() => void handleSubmit()} disabled={isPending}>
            {isPending ? <Spinner /> : null}
            {isAdd ? "Add stock" : "Reduce stock"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
