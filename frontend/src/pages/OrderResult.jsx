import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
    CheckCircle2,
    CircleAlert,
    CircleX,
    Download,
    LoaderCircle,
    ShoppingBag,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import PriceDisplay from "@/components/PriceDisplay";
import api from "@/api/axios";
import { useCartStore } from "@/store/useCartStore";
import { t } from "@/i18n";

export default function OrderResult() {
    const [searchParams] = useSearchParams();
    const orderId = searchParams.get("order_id");
    const paymentResult = searchParams.get("payment");
    const removeItems = useCartStore((state) => state.removeItems);
    const [order, setOrder] = useState(null);
    const [error, setError] = useState("");
    const [downloading, setDownloading] = useState(false);

    useEffect(() => {
        if (!orderId) {
            return;
        }

        let active = true;
        api.get(`/orders/${orderId}`)
            .then((response) => {
                if (!active) return;
                const loadedOrder = response.data.data ?? response.data;
                setOrder(loadedOrder);
                if (
                    loadedOrder.payment_status === "paid" ||
                    loadedOrder.payment_method === "cod"
                ) {
                    removeItems(
                        (loadedOrder.items ?? []).map(
                            (item) => item.product_id,
                        ),
                    );
                }
            })
            .catch((requestError) => {
                if (!active) return;
                console.error("Unable to load payment result:", requestError);
                setError(
                    requestError.response?.data?.message ||
                        "Order details could not be loaded. Please try again.",
                );
            });

        return () => {
            active = false;
        };
    }, [orderId, removeItems]);

    const downloadInvoice = async () => {
        setDownloading(true);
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
            setError("The invoice could not be downloaded. Please try again.");
        } finally {
            setDownloading(false);
        }
    };

    const paid = order?.payment_status === "paid";
    const codOrder = order?.payment_method === "cod" && paymentResult === "cod";
    const failed =
        paymentResult === "failed" ||
        paymentResult === "cancelled" ||
        order?.payment_status === "failed" ||
        order?.payment_status === "cancelled";

    const isSuccess = paid || codOrder;
    const isPending = !paid && !codOrder && !failed;
    const Icon = isSuccess ? CheckCircle2 : failed ? CircleX : LoaderCircle;
    const heading = paid
        ? t("Thank you for your order!")
        : codOrder
          ? t("Your order has been placed")
          : failed
            ? t("Payment was not completed")
            : t("Checking your payment");
    const description = paid
        ? t("Your payment was successful and your order is now being processed.")
        : codOrder
          ? t("Pay cash when your order is delivered.")
          : failed
            ? t("Your order has not been marked as paid. You can return to your cart and try again.")
            : t("Please wait while we confirm your order status.");

    return (
        <section className="mx-auto w-full min-w-0 max-w-2xl py-8 sm:py-12">
            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardHeader className="items-center space-y-1.5 px-5 pt-7 text-center sm:px-8">
                    <Icon
                        className={`size-12 sm:size-14 ${
                            isSuccess
                                ? "text-success"
                                : failed
                                  ? "text-destructive"
                                  : "animate-spin text-cta"
                        }`}
                        aria-hidden="true"
                    />
                    <CardTitle className="text-h3 font-bold sm:text-h2">
                        {heading}
                    </CardTitle>
                    <CardDescription className="text-small leading-body">
                        {description}
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-5 px-5 pb-6 sm:px-8">
                    {(error ||
                        (!orderId &&
                            "We couldn't find the order associated with this payment.")) && (
                        <Alert
                            variant="destructive"
                            className="border-destructive/30 bg-destructive/10"
                        >
                            <CircleAlert aria-hidden="true" />
                            <AlertDescription>
                                {t(error ||
                                    "We couldn't find the order associated with this payment.")}
                            </AlertDescription>
                        </Alert>
                    )}

                    {isSuccess && order && (
                        <div className="min-w-0 space-y-3 rounded-xl border border-border bg-muted/50 p-4 text-left text-small">
                            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                                <span className="text-muted-foreground">
                                    {t("Order number:")}
                                </span>
                                <span
                                    className="min-w-0 truncate font-medium"
                                    title={order.order_number}
                                >
                                    {order.order_number}
                                </span>
                            </div>
                            <Separator />
                            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                                <span className="text-muted-foreground">
                                    {t("Order status:")}
                                </span>
                                <Badge
                                    variant="secondary"
                                    className="capitalize"
                                >
                                    {t(order.status)}
                                </Badge>
                            </div>
                            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                                <span className="text-muted-foreground">
                                    {t(paid ? "Total paid:" : "Total due:")}
                                </span>
                                <PriceDisplay
                                    price={order.total_amount}
                                    size="lg"
                                />
                            </div>
                        </div>
                    )}

                    {failed && order && (
                        <p className="text-center text-small text-muted-foreground">
                            {t("Order number:")} {order.order_number}
                        </p>
                    )}

                    {isPending && (
                        <div
                            className="space-y-3"
                            role="status"
                            aria-label={t("Checking your payment")}
                        >
                            <Skeleton className="mx-auto h-4 w-40 max-w-full" />
                            <Skeleton className="mx-auto h-4 w-56 max-w-full" />
                        </div>
                    )}
                </CardContent>

                <CardFooter className="flex flex-col items-stretch gap-3 px-5 py-5 sm:flex-row sm:flex-wrap sm:justify-center">
                    {paid && (
                        <>
                            <Button
                                type="button"
                                variant="outline"
                                loading={downloading}
                                onClick={downloadInvoice}
                            >
                                {!downloading && <Download aria-hidden="true" />}
                                {t(
                                    downloading
                                        ? "Preparing invoice..."
                                        : "Download invoice",
                                )}
                            </Button>
                            <Button asChild variant="link">
                                <Link to={`/orders/${order?.id}/track`}>
                                    {t("Track your order")}
                                </Link>
                            </Button>
                            <Button asChild variant="cta">
                                <Link to="/products">
                                    <ShoppingBag aria-hidden="true" />
                                    {t("Continue shopping")}
                                </Link>
                            </Button>
                        </>
                    )}

                    {codOrder && (
                        <>
                            <Button asChild variant="outline">
                                <Link to="/orders">{t("View your orders")}</Link>
                            </Button>
                            <Button asChild variant="cta">
                                <Link to="/products">
                                    <ShoppingBag aria-hidden="true" />
                                    {t("Continue shopping")}
                                </Link>
                            </Button>
                        </>
                    )}

                    {failed && (
                        <>
                            <Button asChild variant="cta">
                                <Link to="/cart">{t("Return to cart")}</Link>
                            </Button>
                            <Button asChild variant="outline">
                                <Link to="/orders">{t("View your orders")}</Link>
                            </Button>
                        </>
                    )}

                    {isPending && (
                        <Button asChild variant="outline">
                            <Link to="/orders">{t("View your orders")}</Link>
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </section>
    );
}
