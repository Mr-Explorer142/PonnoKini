import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CircleAlert, Download, Package, ShoppingBag } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import PageHeader from "@/components/PageHeader";
import PriceDisplay from "@/components/PriceDisplay";
import api from "@/api/axios";
import { getIntlLocale, t } from "@/i18n";

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleString(getIntlLocale(), {
              dateStyle: "medium",
              timeStyle: "short",
          })
        : "—";

const titleCase = (value = "") =>
    value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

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

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [downloadingOrder, setDownloadingOrder] = useState(null);
    const [downloadError, setDownloadError] = useState("");

    useEffect(() => {
        let active = true;

        api.get("/orders", { params: { page } })
            .then((response) => {
                if (!active) return;
                setOrders(response.data.data ?? []);
                setLastPage(response.data.meta?.last_page ?? 1);
            })
            .catch((requestError) => {
                if (!active) return;
                setError(
                    requestError.response?.data?.message ||
                        "Your order history could not be loaded. Please try again.",
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [page]);

    const downloadInvoice = async (order) => {
        setDownloadingOrder(order.id);
        setDownloadError("");

        try {
            const response = await api.get(`/orders/${order.id}/invoice`, {
                responseType: "blob",
            });
            const url = URL.createObjectURL(response.data);
            const link = document.createElement("a");
            link.href = url;
            link.download = `Invoice-${order.order_number}.pdf`;
            document.body.append(link);
            link.click();
            link.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (requestError) {
            console.error("Unable to download invoice:", requestError);
            setDownloadError(
                "The invoice could not be downloaded. Please try again.",
            );
        } finally {
            setDownloadingOrder(null);
        }
    };

    const changePage = (nextPage) => {
        setError("");
        setLoading(true);
        setPage(nextPage);
    };

    return (
        <section className="mx-auto w-full min-w-0 max-w-4xl space-y-6 py-2 sm:py-4">
            <PageHeader
                title={t("Your orders")}
                description={t("View order details and download invoices.")}
            />

            {error && (
                <ErrorState
                    title={t("Something went wrong. Please try again.")}
                    description={t(error)}
                />
            )}

            {downloadError && (
                <Alert
                    variant="destructive"
                    className="border-destructive/30 bg-destructive/10"
                >
                    <CircleAlert aria-hidden="true" />
                    <AlertDescription>{t(downloadError)}</AlertDescription>
                </Alert>
            )}

            {loading ? (
                <div
                    className="space-y-4"
                    role="status"
                    aria-label={t("Loading orders")}
                >
                    {[1, 2].map((item) => (
                        <div
                            key={item}
                            className="min-w-0 rounded-xl border border-border bg-card p-5 shadow-soft"
                        >
                            <div className="flex min-w-0 items-start justify-between gap-4">
                                <Skeleton className="h-5 w-40 max-w-full" />
                                <Skeleton className="h-4 w-24 max-w-full" />
                            </div>
                            <div className="mt-5 grid gap-3 sm:grid-cols-3">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                            </div>
                            <Separator className="my-5" />
                            <Skeleton className="h-4 w-2/3 max-w-full" />
                            <Skeleton className="mt-3 h-4 w-1/2 max-w-full" />
                        </div>
                    ))}
                </div>
            ) : orders.length === 0 && !error ? (
                <EmptyState
                    icon={Package}
                    title={t("No orders yet")}
                    description={t("Your completed checkouts will appear here.")}
                    action={
                        <Button asChild variant="cta">
                            <Link to="/products">
                                <ShoppingBag aria-hidden="true" />
                                {t("Browse products")}
                            </Link>
                        </Button>
                    }
                />
            ) : (
                <div className="space-y-5" aria-busy={loading}>
                    {orders.map((order) => (
                        <Card
                            key={order.id}
                            className="w-full min-w-0 border-border shadow-soft"
                        >
                            <CardHeader className="px-5 pt-5 sm:px-6">
                                <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="min-w-0 space-y-1.5">
                                        <CardTitle className="text-h4 font-semibold">
                                            <span
                                                className="block truncate"
                                                title={t("Order :number", {
                                                    number: order.order_number,
                                                })}
                                            >
                                                {t("Order :number", {
                                                    number: order.order_number,
                                                })}
                                            </span>
                                        </CardTitle>
                                        <p className="text-small text-muted-foreground">
                                            {t("Placed :date", {
                                                date: formatDate(order.created_at),
                                            })}
                                        </p>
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
                                            className={statusClasses(
                                                order.payment_status,
                                            )}
                                        >
                                            {t(titleCase(order.payment_status))}
                                        </Badge>
                                    </div>
                                </div>
                            </CardHeader>

                            <CardContent className="space-y-4 px-5 pb-5 sm:px-6">
                                <div className="grid min-w-0 gap-3 text-small sm:grid-cols-3">
                                    <div className="min-w-0">
                                        <p className="text-muted-foreground">
                                            {t("Order status:")}
                                        </p>
                                        <p className="truncate font-medium">
                                            {t(titleCase(order.status))}
                                        </p>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-muted-foreground">
                                            {t("Payment:")}
                                        </p>
                                        <p className="truncate font-medium">
                                            {t(titleCase(order.payment_status))}
                                        </p>
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-muted-foreground">
                                            {t("Total:")}
                                        </p>
                                        <PriceDisplay
                                            price={order.total_amount}
                                            size="sm"
                                        />
                                    </div>
                                </div>

                                <Separator />

                                <div className="min-w-0 space-y-3">
                                    <h3 className="text-small font-semibold">
                                        {t("Items (:count)", {
                                            count: order.items?.length ?? 0,
                                        })}
                                    </h3>
                                    {order.items?.map((item) => {
                                        const itemName =
                                            item.product?.name ??
                                            t("Product no longer available");

                                        return (
                                            <div
                                                key={item.id}
                                                className="flex min-w-0 items-start justify-between gap-4 text-small"
                                            >
                                                <span
                                                    className="min-w-0 truncate"
                                                    title={itemName}
                                                >
                                                    <span className="font-medium">
                                                        {itemName}
                                                    </span>
                                                    <span className="text-muted-foreground">
                                                        {" "}
                                                        × {item.quantity}
                                                    </span>
                                                </span>
                                                <PriceDisplay
                                                    price={item.subtotal}
                                                    size="sm"
                                                    className="shrink-0"
                                                />
                                            </div>
                                        );
                                    })}
                                    <div className="flex min-w-0 items-center justify-between gap-4 text-small text-muted-foreground">
                                        <span>{t("Delivery")}</span>
                                        <PriceDisplay
                                            price={order.delivery_charge}
                                            size="sm"
                                        />
                                    </div>
                                    {Number(order.discount_amount) > 0 && (
                                        <div className="flex min-w-0 items-center justify-between gap-4 text-small text-success">
                                            <span>{t("Discount")}</span>
                                            <span className="shrink-0">
                                                -<PriceDisplay
                                                    price={order.discount_amount}
                                                    size="sm"
                                                    className="text-success"
                                                />
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {order.shipping_address && (
                                    <div className="min-w-0 space-y-1 border-t border-border pt-4 text-small">
                                        <h3 className="font-semibold">
                                            {t("Shipping address")}
                                        </h3>
                                        <p className="break-words text-muted-foreground">
                                            {
                                                [
                                                    order.shipping_address.street,
                                                    order.shipping_address.city,
                                                    order.shipping_address.postal_code,
                                                    order.shipping_address.country,
                                                ]
                                                    .filter(Boolean)
                                                    .join(", ")
                                            }
                                        </p>
                                        {order.shipping_address.phone && (
                                            <p className="text-muted-foreground">
                                                {order.shipping_address.phone}
                                            </p>
                                        )}
                                    </div>
                                )}
                            </CardContent>

                            <CardFooter className="flex flex-col items-stretch gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <Button
                                    asChild
                                    variant="link"
                                    size="sm"
                                    className="w-full justify-start px-0 sm:w-auto"
                                >
                                    <Link to={`/orders/${order.id}/track`}>
                                        {t("Track your order")}
                                    </Link>
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    className="w-full sm:w-auto"
                                    loading={downloadingOrder === order.id}
                                    disabled={downloadingOrder !== null}
                                    onClick={() => downloadInvoice(order)}
                                >
                                    {downloadingOrder !== order.id && (
                                        <Download aria-hidden="true" />
                                    )}
                                    {t(
                                        downloadingOrder === order.id
                                            ? "Preparing invoice..."
                                            : "Download invoice",
                                    )}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}

            {!loading && lastPage > 1 && (
                <nav
                    aria-label={t("Order history pages")}
                    className="flex flex-wrap items-center justify-between gap-3"
                >
                    <Button
                        type="button"
                        variant="outline"
                        disabled={page <= 1}
                        onClick={() => changePage(page - 1)}
                    >
                        {t("Previous")}
                    </Button>
                    <span className="text-small text-muted-foreground">
                        {t("Page :current of :total", {
                            current: page,
                            total: lastPage,
                        })}
                    </span>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={page >= lastPage}
                        onClick={() => changePage(page + 1)}
                    >
                        {t("Next")}
                    </Button>
                </nav>
            )}
        </section>
    );
}
