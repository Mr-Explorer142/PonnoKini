import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Check, Circle, Clock3, PackageCheck, RefreshCw, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import ErrorState from "@/components/ErrorState";
import PageHeader from "@/components/PageHeader";
import PriceDisplay from "@/components/PriceDisplay";
import api from "@/api/axios";
import { getIntlLocale, t } from "@/i18n";

// These are the order statuses returned by the API; no other steps are invented.
const ORDER_STEPS = ["pending", "processing", "completed"];
const TERMINAL_STATUSES = new Set(["completed", "cancelled", "failed"]);

const titleCase = (value = "") =>
    value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleString(getIntlLocale(), {
              dateStyle: "medium",
              timeStyle: "short",
          })
        : "—";

const statusClasses = (value = "") => {
    const status = value.toLowerCase();

    if (["completed", "paid", "delivered"].includes(status)) {
        return "border-success/30 bg-success/10 text-success";
    }
    if (["pending", "processing", "shipped", "unpaid"].includes(status)) {
        return "border-warning/30 bg-warning/10 text-warning-foreground dark:text-warning";
    }
    if (["cancelled", "failed"].includes(status)) {
        return "border-destructive/30 bg-destructive/10 text-destructive";
    }
    return "border-border bg-muted text-muted-foreground";
};

export default function OrderTracking() {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadOrder = useCallback(async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);

        try {
            const response = await api.get(`/orders/${orderId}`);
            setOrder(response.data.data ?? response.data);
            setError("");
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    t("Order tracking could not be loaded. Please try again."),
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [orderId]);

    useEffect(() => {
        const timeout = window.setTimeout(() => void loadOrder(), 0);
        return () => window.clearTimeout(timeout);
    }, [loadOrder]);

    const orderStatus = order?.status;
    useEffect(() => {
        if (!orderStatus || TERMINAL_STATUSES.has(orderStatus)) return undefined;
        const interval = window.setInterval(() => {
            void loadOrder(true);
        }, 15000);
        return () => window.clearInterval(interval);
    }, [loadOrder, orderStatus]);

    const currentStep = ORDER_STEPS.indexOf(order?.status);
    const isCancelled = ["cancelled", "failed"].includes(order?.status);
    const hasStepper = currentStep >= 0 && !isCancelled;

    return (
        <section className="mx-auto w-full min-w-0 max-w-3xl space-y-6 py-2 sm:py-4">
            <PageHeader
                title={t("Track your order")}
                description={t("Status updates automatically while this page is open.")}
                actions={
                    <Button
                        type="button"
                        variant="outline"
                        loading={refreshing}
                        disabled={loading}
                        onClick={() => void loadOrder(true)}
                    >
                        {!refreshing && <RefreshCw aria-hidden="true" />}
                        {t(refreshing ? "Refreshing..." : "Refresh status")}
                    </Button>
                }
            />

            {order && (
                <p className="text-small text-muted-foreground">
                    {t("Order :number", { number: order.order_number })}
                </p>
            )}

            {error && (
                <ErrorState
                    title={t("Something went wrong. Please try again.")}
                    description={t(error)}
                    onRetry={() => void loadOrder()}
                    retryLabel={t("Refresh status")}
                />
            )}

            {loading ? (
                <div
                    className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-5 shadow-soft sm:p-7"
                    role="status"
                    aria-label={t("Loading order tracking")}
                >
                    <Skeleton className="h-4 w-32 max-w-full" />
                    <Skeleton className="h-7 w-48 max-w-full" />
                    <Separator className="my-5" />
                    <div className="grid gap-4 sm:grid-cols-3">
                        <Skeleton className="h-20 w-full rounded-lg" />
                        <Skeleton className="h-20 w-full rounded-lg" />
                        <Skeleton className="h-20 w-full rounded-lg" />
                    </div>
                </div>
            ) : order ? (
                <Card className="w-full min-w-0 border-border shadow-soft">
                    <CardHeader className="px-5 pt-5 sm:px-7">
                        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0 space-y-1.5">
                                <CardDescription className="text-small">
                                    {t("Current order status")}
                                </CardDescription>
                                <CardTitle className="text-h4 font-semibold">
                                    {t(titleCase(order.status))}
                                </CardTitle>
                            </div>
                            <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <Badge
                                    variant="outline"
                                    className={statusClasses(order.status)}
                                >
                                    {t(titleCase(order.status))}
                                </Badge>
                                <Badge
                                    variant="outline"
                                    className={statusClasses(order.payment_status)}
                                >
                                    {t("Payment:")} {t(titleCase(order.payment_status))}
                                </Badge>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent className="space-y-6 px-5 pb-6 sm:px-7">
                        {isCancelled ? (
                            <Alert
                                variant="destructive"
                                className="border-destructive/30 bg-destructive/10"
                            >
                                <X aria-hidden="true" />
                                <AlertDescription>
                                    {t(
                                        order.status === "cancelled"
                                            ? "This order has been cancelled."
                                            : "This order could not be completed.",
                                    )}
                                </AlertDescription>
                            </Alert>
                        ) : hasStepper ? (
                            <ol
                                className="grid gap-4 sm:grid-cols-3"
                                aria-label={t("Order progress")}
                            >
                                {ORDER_STEPS.map((step, index) => {
                                    const isComplete = index < currentStep;
                                    const isCurrent = index === currentStep;
                                    const Icon = isComplete
                                        ? Check
                                        : isCurrent
                                          ? Clock3
                                          : Circle;

                                    return (
                                        <li
                                            key={step}
                                            aria-current={
                                                isCurrent ? "step" : undefined
                                            }
                                            className={`flex min-w-0 items-center gap-3 rounded-lg border p-3 sm:block ${
                                                isCurrent
                                                    ? "border-cta/30 bg-accent-soft/60"
                                                    : isComplete
                                                      ? "border-success/30 bg-success/10"
                                                      : "border-border bg-muted/50"
                                            }`}
                                        >
                                            <span
                                                className={`grid size-10 shrink-0 place-items-center rounded-full ${
                                                    isCurrent
                                                        ? "bg-cta text-cta-foreground"
                                                        : isComplete
                                                          ? "bg-success/15 text-success"
                                                          : "bg-muted text-muted-foreground"
                                                }`}
                                            >
                                                <Icon className="size-5" aria-hidden="true" />
                                            </span>
                                            <div className="min-w-0">
                                                <p
                                                    className={`truncate text-small font-semibold ${
                                                        isComplete || isCurrent
                                                            ? "text-foreground"
                                                            : "text-muted-foreground"
                                                    }`}
                                                >
                                                    {t(titleCase(step))}
                                                </p>
                                                <p className="text-caption text-muted-foreground">
                                                    {isComplete
                                                        ? t("Completed")
                                                        : isCurrent
                                                          ? t("Current order status")
                                                          : t("Pending")}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        ) : order.status ? (
                            <Alert>
                                <AlertDescription>
                                    {t("Current order status")}: {t(titleCase(order.status))}
                                </AlertDescription>
                            </Alert>
                        ) : null}

                        <Separator />

                        <div className="flex min-w-0 flex-wrap items-center justify-between gap-4 text-small text-muted-foreground">
                            <p className="flex min-w-0 items-center gap-2">
                                <PackageCheck className="size-4 shrink-0" aria-hidden="true" />
                                <span className="truncate">
                                    {t("Placed :date", {
                                        date: formatDate(order.created_at),
                                    })}
                                </span>
                            </p>
                            {order.total_amount != null && (
                                <div className="flex min-w-0 items-center gap-2">
                                    <span className="shrink-0">{t("Total:")}</span>
                                    <PriceDisplay
                                        price={order.total_amount}
                                        size="sm"
                                    />
                                </div>
                            )}
                        </div>
                    </CardContent>
                </Card>
            ) : null}

            <Button asChild variant="outline">
                <Link to="/orders">{t("Back to your orders")}</Link>
            </Button>
        </section>
    );
}
