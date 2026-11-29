import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    Check,
    Copy,
    MessageCircle,
    ShoppingBag,
    Trash2,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import PriceDisplay from "@/components/PriceDisplay";
import QuantityStepper from "@/components/QuantityStepper";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import api from "@/api/axios";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { getIntlLocale, t } from "@/i18n";

const formatPrice = (price) =>
    `৳${new Intl.NumberFormat(getIntlLocale()).format(Number(price) || 0)}`;

const emptyAddress = {
    street: "",
    city: "",
    postal_code: "",
    country: "Bangladesh",
    phone: "",
};

const manualChatLinks = {
    Messenger: import.meta.env.VITE_ADMIN_MESSENGER_URL || "https://www.messenger.com/",
    Instagram: import.meta.env.VITE_ADMIN_INSTAGRAM_URL || "https://www.instagram.com/direct/inbox/",
    WhatsApp: import.meta.env.VITE_ADMIN_WHATSAPP_URL || "https://wa.me/",
    Facebook: import.meta.env.VITE_ADMIN_FACEBOOK_URL || "https://www.facebook.com/messages/",
};

function CartItem({
    product,
    quantity,
    selected,
    onToggleSelected,
    onQuantityChange,
    onRemove,
}) {
    const stock = Number(product.stock) || 0;
    const maxQuantity = Math.min(99, Math.max(1, stock));

    return (
        <article className="min-w-0 p-4">
            <div className="flex min-w-0 items-start gap-3">
                <label className="flex min-h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center">
                    <input
                        type="checkbox"
                        checked={selected !== false}
                        onChange={(event) => onToggleSelected(event.target.checked)}
                        aria-label={t("Select :product", { product: product.name })}
                        className="size-4 accent-cta"
                    />
                </label>
                {product.image_url ? (
                    <img
                        src={product.image_url}
                        alt=""
                        loading="lazy"
                        className="size-16 shrink-0 rounded-xl object-cover sm:size-20"
                    />
                ) : (
                    <div
                        className="size-16 shrink-0 rounded-xl bg-muted sm:size-20"
                        aria-hidden="true"
                    />
                )}
                <div className="min-w-0 flex-1 space-y-1">
                    <Link
                        to={`/products/${product.id}`}
                        title={product.name}
                        className="block truncate text-sm font-semibold text-foreground hover:text-cta"
                    >
                        {product.name}
                    </Link>
                    <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-1">
                        <PriceDisplay
                            price={product.discount_price ?? product.price}
                            oldPrice={product.price}
                            size="sm"
                        />
                        <span className="text-xs text-muted-foreground">
                            {t("each")}
                        </span>
                    </div>
                    <p
                        className={`truncate text-xs ${stock > 0 ? "text-muted-foreground" : "font-medium text-destructive"}`}
                    >
                        {stock > 0
                            ? t(":count in stock", { count: product.stock })
                            : t("Out of stock")}
                    </p>
                </div>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("Remove :product", { product: product.name })}
                    onClick={onRemove}
                    className="shrink-0 text-muted-foreground hover:text-destructive"
                >
                    <Trash2 aria-hidden="true" />
                </Button>
            </div>
            <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-3">
                <QuantityStepper
                    value={quantity}
                    onChange={onQuantityChange}
                    min={1}
                    max={maxQuantity}
                    disabled={stock <= 0}
                />
                <div className="min-w-0 text-right">
                    <p className="text-xs text-muted-foreground">{t("Total")}</p>
                    <p className="text-sm font-semibold">
                        {formatPrice(
                            Number(product.discount_price ?? product.price) *
                                quantity,
                        )}
                    </p>
                </div>
            </div>
        </article>
    );
}

export default function Cart() {
    const items = useCartStore((state) => state.items);
    const updateQuantity = useCartStore((state) => state.updateQuantity);
    const removeItem = useCartStore((state) => state.removeItem);
    const setItemSelected = useCartStore((state) => state.setItemSelected);
    const setAllItemsSelected = useCartStore((state) => state.setAllItemsSelected);
    const removeItems = useCartStore((state) => state.removeItems);
    const updateProduct = useCartStore((state) => state.updateProduct);
    const { user, isAuthenticated } = useAuthStore();
    const [addressOverrides, setAddressOverrides] = useState({});
    const address = {
        ...emptyAddress,
        ...(user?.address ?? {}),
        ...addressOverrides,
        country: "Bangladesh",
    };
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [paymentMethod, setPaymentMethod] = useState("online");
    const [checkedProductIds, setCheckedProductIds] = useState("");
    const [stockCheckErrors, setStockCheckErrors] = useState([]);
    const [manualNotice, setManualNotice] = useState("");
    const [orderDetailsCopied, setOrderDetailsCopied] = useState(false);
    const cartProductIds = items.map(({ product }) => product.id).join(",");
    const stockChecking = Boolean(cartProductIds) && checkedProductIds !== cartProductIds;
    const selectedItems = items.filter((item) => item.selected !== false);
    const selectedIds = selectedItems.map(({ product }) => product.id);
    const selectedStockCheckError = selectedItems.some(({ product }) =>
        stockCheckErrors.includes(product.id),
    );

    useEffect(() => {
        if (!cartProductIds) return undefined;

        let active = true;
        const currentItems = useCartStore.getState().items;
        Promise.all(currentItems.map(async ({ product }) => {
            try {
                const response = await api.get(`/product/${product.id}`);
                if (active) updateProduct(response.data.data ?? response.data);
                return null;
            } catch (requestError) {
                if (!active) return null;
                if (requestError.response?.status === 404) {
                    updateProduct({ ...product, stock: 0 });
                    return null;
                }
                console.error("Unable to check cart product stock:", requestError);
                return product.id;
            }
        })).then((failedProductIds) => {
            if (!active) return;
            setStockCheckErrors(failedProductIds.filter((id) => id !== null));
            setCheckedProductIds(cartProductIds);
        });

        return () => {
            active = false;
        };
    }, [cartProductIds, updateProduct]);

    const subtotal = selectedItems.reduce(
        (total, item) => total + Number(item.product.price) * item.quantity,
        0,
    );
    const discountAmount = selectedItems.reduce(
        (total, { product, quantity }) =>
            total +
            Math.max(
                0,
                Number(product.price) -
                    Number(product.discount_price ?? product.price),
            ) *
                quantity,
        0,
    );
    const deliveryCharge =
        selectedItems.length === 0
            ? 0
            : address.city.trim().toLowerCase() === "dhaka"
              ? 70
              : 120;
    const total = subtotal - discountAmount + deliveryCharge;
    const hasAvailableStock = selectedItems.length > 0 && selectedItems.every(
        ({ product, quantity }) =>
            Number(product.stock) >= quantity && Number(product.stock) > 0,
    );

    const updateAddress = (event) => {
        const { name, value } = event.target;
        setAddressOverrides((current) => ({ ...current, [name]: value }));
    };

    const proceedToPayment = async (event) => {
        event.preventDefault();
        if (selectedItems.length === 0) {
            setError("Select at least one product to continue.");
            return;
        }
        if (stockChecking || selectedStockCheckError || !hasAvailableStock) {
            setError(
                (selectedStockCheckError &&
                    "Current stock could not be checked. Please retry before ordering.") ||
                    "One or more products no longer have enough stock. Update your cart and try again.",
            );
            return;
        }
        setSubmitting(true);
        setError("");

        try {
            const orderResponse = await api.post("/orders", {
                shipping_address: address,
                payment_method: paymentMethod,
                items: selectedItems.map(({ product, quantity }) => ({
                    product_id: product.id,
                    quantity,
                })),
            });
            const order = orderResponse.data.data ?? orderResponse.data;
            if (paymentMethod === "cod") {
                removeItems(selectedIds);
                window.location.assign(
                    `/order-result?order_id=${order.id}&payment=cod`,
                );
                return;
            }
            const paymentResponse = await api.post(`/orders/${order.id}/pay`);
            window.location.assign(paymentResponse.data.payment_url);
        } catch (requestError) {
            console.error("Unable to start checkout:", requestError);
            const validationError = Object.values(
                requestError.response?.data?.errors ?? {},
            )
                .flat()
                .at(0);
            setError(
                validationError ||
                    requestError.response?.data?.message ||
                    "Checkout could not be started. Please check your details and try again.",
            );
            setSubmitting(false);
        }
    };

    const manualOrderMessage = [
        "Manual order request",
        ...selectedItems.map(({ product, quantity }) =>
            `${product.name} × ${quantity} — ${formatPrice(Number(product.discount_price ?? product.price) * quantity)}`,
        ),
        `Subtotal: ${formatPrice(subtotal)}`,
        `Discount: -${formatPrice(discountAmount)}`,
        `Delivery: ${formatPrice(deliveryCharge)}`,
        `Total: ${formatPrice(total)}`,
        `Shipping address: ${[
            address.street,
            address.city,
            address.postal_code,
            address.country,
            address.phone,
        ].filter(Boolean).join(", ") || "Not provided"}`,
    ].join("\n");

    const copyManualOrderDetails = async () => {
        setManualNotice("");
        setOrderDetailsCopied(false);

        try {
            if (!navigator.clipboard?.writeText) {
                throw new Error("Clipboard access is unavailable.");
            }
            await navigator.clipboard.writeText(manualOrderMessage);
            setOrderDetailsCopied(true);
            setManualNotice(t("Order details copied."));
        } catch (copyError) {
            console.error("Unable to copy order details:", copyError);
            setManualNotice(
                t("Order details could not be copied. Please allow clipboard access and try again."),
            );
        }
    };

    const openManualChat = async (platform) => {
        setManualNotice("");
        setOrderDetailsCopied(false);
        try {
            const destination = new URL(manualChatLinks[platform]);
            if (platform === "WhatsApp") {
                destination.searchParams.set("text", manualOrderMessage);
            }
            window.open(destination.toString(), "_blank", "noopener,noreferrer");
            await navigator.clipboard.writeText(manualOrderMessage);
            setManualNotice(
                t("Order details copied. Paste them into your :platform chat.", {
                    platform,
                }),
            );
        } catch {
            setManualNotice(
                "The chat opened. Copy the order details below and paste them into the conversation.",
            );
        }
    };

    if (!items.length) {
        return (
            <section className="mx-auto max-w-xl py-16">
                <EmptyState
                    icon={ShoppingBag}
                    title={t("Your cart is empty")}
                    description={t("Add a few products before heading to checkout.")}
                    action={
                        <Button asChild variant="cta">
                            <Link to="/products">{t("Continue shopping")}</Link>
                        </Button>
                    }
                />
            </section>
        );
    }

    return (
        <div className="min-w-0 space-y-8 pb-10">
            <PageHeader eyebrow={t("Checkout")} title={t("Your cart")} />

            <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)] lg:gap-8">
                <section
                    aria-label={t("Cart items")}
                    className="min-w-0 divide-y divide-border rounded-2xl border border-border bg-card"
                >
                    <label className="flex min-h-11 min-w-0 items-center gap-3 px-4 text-small font-medium">
                        <input
                            type="checkbox"
                            checked={selectedItems.length === items.length}
                            onChange={(event) =>
                                setAllItemsSelected(event.target.checked)
                            }
                            aria-label={t("Select all cart items")}
                            className="size-4 shrink-0 accent-cta"
                        />
                        {t("Select all")}
                    </label>
                    {items.map(({ product, quantity, selected }) => (
                        <CartItem
                            key={product.id}
                            product={product}
                            quantity={quantity}
                            selected={selected}
                            onToggleSelected={(next) =>
                                setItemSelected(product.id, next)
                            }
                            onQuantityChange={(next) =>
                                updateQuantity(product.id, next)
                            }
                            onRemove={() => removeItem(product.id)}
                        />
                    ))}
                </section>

                <form onSubmit={proceedToPayment} className="min-w-0 space-y-4">
                    <section className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-5">
                        <div className="min-w-0">
                            <h2 className="text-h4 font-semibold">
                                {t("Delivery details")}
                            </h2>
                            <p className="mt-1 text-small text-muted-foreground">
                                {t("We currently deliver within Bangladesh.")}
                            </p>
                        </div>

                        <label className="block min-w-0 space-y-2 text-small font-medium">
                            {t("Street address")}
                            <Input
                                name="street"
                                value={address.street}
                                onChange={updateAddress}
                                placeholder={t("House, road, area (e.g. Uttara)")}
                                autoComplete="street-address"
                                required
                            />
                        </label>
                        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                            <label className="block min-w-0 space-y-2 text-small font-medium">
                                {t("City / district")}
                                <Input
                                    name="city"
                                    value={address.city}
                                    onChange={updateAddress}
                                    placeholder={t("Dhaka or Madaripur")}
                                    autoComplete="address-level2"
                                    required
                                />
                            </label>
                            <label className="block min-w-0 space-y-2 text-small font-medium">
                                {t("Postal code")}
                                <Input
                                    name="postal_code"
                                    value={address.postal_code}
                                    onChange={updateAddress}
                                    placeholder="1230"
                                    autoComplete="postal-code"
                                    required
                                />
                            </label>
                        </div>
                        <label className="block min-w-0 space-y-2 text-small font-medium">
                            {t("Phone")}
                            <Input
                                name="phone"
                                type="tel"
                                value={address.phone}
                                onChange={updateAddress}
                                placeholder="01XXXXXXXXX"
                                autoComplete="tel"
                                required
                            />
                        </label>

                        <fieldset className="min-w-0 space-y-2 border-t border-border pt-4">
                            <legend className="text-small font-semibold">
                                {t("Payment method")}
                            </legend>
                            <label className="flex min-h-11 min-w-0 items-center gap-3 rounded-lg border border-border p-3 text-small has-[:checked]:border-cta has-[:checked]:bg-accent-soft">
                                <input
                                    type="radio"
                                    name="payment_method"
                                    value="online"
                                    checked={paymentMethod === "online"}
                                    onChange={() => setPaymentMethod("online")}
                                    className="size-4 shrink-0 accent-cta"
                                />
                                <span className="min-w-0 break-words">
                                    {t("Online payment")} (SSLCommerz)
                                </span>
                            </label>
                            <label className="flex min-h-11 min-w-0 items-center gap-3 rounded-lg border border-border p-3 text-small has-[:checked]:border-cta has-[:checked]:bg-accent-soft">
                                <input
                                    type="radio"
                                    name="payment_method"
                                    value="cod"
                                    checked={paymentMethod === "cod"}
                                    onChange={() => setPaymentMethod("cod")}
                                    className="size-4 shrink-0 accent-cta"
                                />
                                <span className="min-w-0 break-words">
                                    {t("Cash on delivery")}
                                </span>
                            </label>
                        </fieldset>
                    </section>

                    <Card className="min-w-0">
                        <CardHeader className="pb-0">
                            <CardTitle className="text-h4">
                                {t("Order summary")}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2 text-small">
                            <div className="flex min-w-0 justify-between gap-3">
                                <span className="min-w-0 text-muted-foreground">
                                    {t("Subtotal")}
                                </span>
                                <span className="shrink-0">{formatPrice(subtotal)}</span>
                            </div>
                            <div className="flex min-w-0 justify-between gap-3">
                                <span className="min-w-0 text-muted-foreground">
                                    {t("Delivery")}{" "}
                                    {address.city.trim().toLowerCase() === "dhaka"
                                        ? t("inside Dhaka")
                                        : t("outside Dhaka")}
                                </span>
                                <span className="shrink-0">
                                    {formatPrice(deliveryCharge)}
                                </span>
                            </div>
                            {discountAmount > 0 && (
                                <div className="flex min-w-0 justify-between gap-3 text-success">
                                    <span className="min-w-0">{t("Discount")}</span>
                                    <span className="shrink-0">
                                        -{formatPrice(discountAmount)}
                                    </span>
                                </div>
                            )}
                            <div className="flex min-w-0 justify-between gap-3 border-t border-border pt-3 text-base font-bold">
                                <span className="min-w-0">{t("Total")}</span>
                                <span className="shrink-0">{formatPrice(total)}</span>
                            </div>
                        </CardContent>
                        <CardFooter className="flex-col items-stretch gap-3">
                            {!isAuthenticated ? (
                                <Button asChild variant="cta" className="w-full">
                                    <Link to="/login">
                                        {t("Log in to continue to payment")}
                                    </Link>
                                </Button>
                            ) : !user?.email_verified_at ? (
                                <Button asChild variant="cta" className="w-full">
                                    <Link to="/verify-email">
                                        {t("Verify email to continue")}
                                    </Link>
                                </Button>
                            ) : (
                                <Button
                                    type="submit"
                                    variant="cta"
                                    className="w-full"
                                    loading={submitting}
                                    disabled={stockChecking || selectedStockCheckError || selectedItems.length === 0 || !hasAvailableStock}
                                >
                                    {submitting
                                        ? paymentMethod === "cod"
                                            ? t("Placing order...")
                                            : t("Connecting to payment...")
                                        : paymentMethod === "cod"
                                            ? t("Place COD order")
                                            : t("Proceed to payment")}
                                </Button>
                            )}

                            {(error || selectedStockCheckError) && (
                                <p role="alert" className="text-small text-destructive">
                                    {t(error || "Current stock could not be checked. Please retry before ordering.")}
                                </p>
                            )}
                            {stockChecking && (
                                <p role="status" className="text-small text-muted-foreground">
                                    {t("Checking current stock...")}
                                </p>
                            )}
                            {!hasAvailableStock && !stockChecking && (
                                <p role="alert" className="text-small text-destructive">
                                    {t(selectedItems.length === 0
                                        ? "Select at least one product to continue."
                                        : "Reduce quantities or remove unavailable products before ordering.")}
                                </p>
                            )}
                        </CardFooter>
                    </Card>

                    <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-card p-5">
                        <div className="min-w-0">
                            <h3 className="font-semibold">
                                {t("Order manually via chat")}
                            </h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                                {t("We will copy your cart details so you can paste them into the selected chat. This does not reserve stock or place an order.")}
                            </p>
                        </div>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={copyManualOrderDetails}
                        >
                            {orderDetailsCopied ? (
                                <Check aria-hidden="true" />
                            ) : (
                                <Copy aria-hidden="true" />
                            )}
                            {t("Copy order details")}
                        </Button>
                        <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
                            {Object.keys(manualChatLinks).map((platform) => (
                                <Button
                                    key={platform}
                                    type="button"
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => openManualChat(platform)}
                                >
                                    <MessageCircle aria-hidden="true" />
                                    {platform}
                                </Button>
                            ))}
                        </div>
                        {manualNotice && (
                            <p role="status" className="text-small text-muted-foreground">
                                {manualNotice}
                            </p>
                        )}
                        <details className="min-w-0 text-small">
                            <summary className="cursor-pointer font-medium">
                                {t("View order details to copy")}
                            </summary>
                            <Textarea
                                readOnly
                                value={manualOrderMessage}
                                aria-label={t("Manual order details")}
                                className="mt-2 min-h-32 text-xs"
                            />
                        </details>
                    </section>
                </form>
            </div>
        </div>
    );
}
