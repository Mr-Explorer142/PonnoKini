import { Badge } from "@/components/ui/badge";
import { cn } from "cn";

const statusStyles = {
    order: {
        pending: "border-warning/30 bg-warning/10 text-warning-foreground dark:text-warning",
        processing: "border-cta/30 bg-accent-soft text-cta dark:text-accent",
        shipped: "border-cta/30 bg-accent-soft text-cta dark:text-accent",
        delivered: "border-success/30 bg-success/10 text-success",
        completed: "border-success/30 bg-success/10 text-success",
        cancelled: "border-border bg-muted text-muted-foreground",
        failed: "border-destructive/30 bg-destructive/10 text-destructive",
    },
    payment: {
        pending: "border-warning/30 bg-warning/10 text-warning-foreground dark:text-warning",
        unpaid: "border-warning/30 bg-warning/10 text-warning-foreground dark:text-warning",
        paid: "border-success/30 bg-success/10 text-success",
        failed: "border-destructive/30 bg-destructive/10 text-destructive",
        cancelled: "border-border bg-muted text-muted-foreground",
        refunded: "border-cta/30 bg-accent-soft text-cta dark:text-accent",
    },
};

export default function StatusBadge({ status, type = "order" }) {
    const normalizedStatus = String(status ?? "unknown").toLowerCase();

    return (
        <Badge
            variant="outline"
            className={cn(
                "inline-flex min-h-6 items-center rounded-full px-2.5 py-0.5 text-caption font-medium capitalize tracking-normal",
                statusStyles[type]?.[normalizedStatus] ??
                    "border-border bg-muted text-muted-foreground",
            )}
        >
            {normalizedStatus.replaceAll("_", " ")}
        </Badge>
    );
}
