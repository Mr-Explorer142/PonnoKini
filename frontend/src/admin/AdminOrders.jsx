import { useCallback, useEffect, useState } from "react";
import { Download, ExternalLink, Pencil, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import api from "@/api/axios";
import {
    AdminTable,
    EmptyState,
    Field,
    FilterBar,
    Loading,
    Notice,
    PageHeading,
    Pagination,
    Panel,
} from "./AdminShared";
import { formatDate, formatPrice } from "./AdminFormat";
import StatusBadge from "./StatusBadge";

const orderStatuses = ["pending", "processing", "completed", "cancelled", "failed"];
const paymentStatuses = ["pending", "paid", "failed", "cancelled", "refunded"];
const blankOrder = () => ({
    user_id: "",
    status: "pending",
    payment_method: "online",
    delivery_charge: "70",
    shipping_address: {
        street: "",
        city: "Dhaka",
        postal_code: "",
        country: "Bangladesh",
        phone: "",
    },
    items: [{ product_id: "", quantity: "1" }],
});
const titleCase = (value = "") =>
    value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
const messageFrom = (error, fallback) =>
    Object.values(error.response?.data?.errors ?? {}).flat().at(0) ||
    error.response?.data?.message ||
    fallback;

export default function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState("");
    const [paymentStatus, setPaymentStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [selected, setSelected] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [savingStatus, setSavingStatus] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [orderOptions, setOrderOptions] = useState({ customers: [], products: [] });
    const [optionsLoaded, setOptionsLoaded] = useState(false);
    const [optionsLoading, setOptionsLoading] = useState(false);
    const [formOpen, setFormOpen] = useState(false);
    const [editingOrderId, setEditingOrderId] = useState(null);
    const [draft, setDraft] = useState(blankOrder);
    const [savingOrder, setSavingOrder] = useState(false);

    const loadOrders = useCallback(async (signal) => {
        try {
            const response = await api.get("/admin/orders", {
                params: {
                    page,
                    ...(status ? { status } : {}),
                    ...(paymentStatus ? { payment_status: paymentStatus } : {}),
                },
                signal,
            });
            setOrders(response.data.data ?? []);
            setMeta(response.data.meta ?? null);
            setError("");
        } catch (requestError) {
            if (!signal?.aborted) {
                setError(
                    requestError.response?.data?.message ||
                        "Orders could not be loaded.",
                );
            }
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, [page, status, paymentStatus]);

    useEffect(() => {
        const controller = new AbortController();
        void Promise.resolve().then(() => {
            if (!controller.signal.aborted) loadOrders(controller.signal);
        });
        return () => controller.abort();
    }, [loadOrders]);

    const openOrder = async (order) => {
        setFormOpen(false);
        setDetailLoading(true);
        setSelected(null);
        setError("");
        try {
            const response = await api.get(`/admin/orders/${order.id}`);
            setSelected(response.data);
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    "Order details could not be loaded.",
            );
        } finally {
            setDetailLoading(false);
        }
    };

    const loadOrderOptions = async () => {
        if (optionsLoaded) return orderOptions;
        setOptionsLoading(true);
        setError("");
        try {
            const response = await api.get("/admin/order-options");
            const options = {
                customers: response.data.customers ?? [],
                products: response.data.products ?? [],
            };
            setOrderOptions(options);
            setOptionsLoaded(true);
            return options;
        } catch (requestError) {
            setError(messageFrom(requestError, "Order form options could not be loaded."));
            return null;
        } finally {
            setOptionsLoading(false);
        }
    };

    const startCreate = async () => {
        const options = await loadOrderOptions();
        if (!options) return;
        setEditingOrderId(null);
        setDraft({
            ...blankOrder(),
            user_id: String(options.customers[0]?.id ?? ""),
        });
        setNotice("");
        setError("");
        setFormOpen(true);
    };

    const startEdit = async () => {
        if (!selected || !(await loadOrderOptions())) return;
        setEditingOrderId(selected.id);
        setDraft({
            user_id: String(selected.user_id ?? ""),
            status: selected.status,
            payment_method: selected.payment_method ?? "online",
            delivery_charge: String(selected.delivery_charge ?? 0),
            shipping_address: {
                street: selected.shipping_address?.street ?? "",
                city: selected.shipping_address?.city ?? "",
                postal_code: selected.shipping_address?.postal_code ?? "",
                country: selected.shipping_address?.country ?? "Bangladesh",
                phone: selected.shipping_address?.phone ?? "",
            },
            items: selected.items.map((item) => ({
                product_id: String(item.product?.id ?? ""),
                quantity: String(item.quantity),
            })),
        });
        setNotice("");
        setError("");
        setFormOpen(true);
    };

    const updateAddress = (field, value) => {
        setDraft((current) => ({
            ...current,
            shipping_address: { ...current.shipping_address, [field]: value },
        }));
    };

    const updateItem = (index, field, value) => {
        setDraft((current) => ({
            ...current,
            items: current.items.map((item, itemIndex) =>
                itemIndex === index ? { ...item, [field]: value } : item,
            ),
        }));
    };

    const saveOrder = async (event) => {
        event.preventDefault();
        setSavingOrder(true);
        setError("");
        setNotice("");
        const payload = {
            user_id: Number(draft.user_id),
            status: draft.status,
            delivery_charge: Number(draft.delivery_charge),
            shipping_address: draft.shipping_address,
            items: draft.items.map((item) => ({
                product_id: Number(item.product_id),
                quantity: Number(item.quantity),
            })),
        };
        if (!editingOrderId) payload.payment_method = draft.payment_method;
        try {
            const response = editingOrderId
                ? await api.put(`/admin/orders/${editingOrderId}`, payload)
                : await api.post("/admin/orders", payload);
            setSelected(response.data);
            setFormOpen(false);
            setNotice(editingOrderId ? "Order updated." : "Order created.");
            await loadOrders();
        } catch (requestError) {
            setError(messageFrom(requestError, "The order could not be saved."));
        } finally {
            setSavingOrder(false);
        }
    };

    const updateStatus = async (nextStatus) => {
        if (!selected) return;
        setSavingStatus(true);
        setError("");
        setNotice("");
        try {
            await api.patch(`/orders/${selected.id}/status`, { status: nextStatus });
            setSelected((current) => ({ ...current, status: nextStatus }));
            setNotice("Order status updated.");
            await loadOrders();
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    "The order status could not be updated.",
            );
        } finally {
            setSavingStatus(false);
        }
    };

    const downloadInvoice = async () => {
        if (!selected) return;
        setDownloading(true);
        setError("");
        try {
            const response = await api.get(`/orders/${selected.id}/invoice`, {
                responseType: "blob",
            });
            const url = URL.createObjectURL(response.data);
            const link = document.createElement("a");
            link.href = url;
            link.download = `Invoice-${selected.order_number}.pdf`;
            document.body.append(link);
            link.click();
            link.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    "The invoice could not be downloaded.",
            );
        } finally {
            setDownloading(false);
        }
    };

    const applyFilters = (setter) => (value) => {
        setLoading(true);
        setter(String(value ?? ""));
        setPage(1);
    };

    const changePage = (nextPage) => {
        setLoading(true);
        setPage(nextPage);
    };

    return (
        <div className="space-y-6">
            <PageHeading
                title="Orders"
                description="Review order details, payment information, and fulfillment status."
                action={
                    <Button
                        type="button"
                        onClick={startCreate}
                        disabled={optionsLoading}
                        loading={optionsLoading}
                    >
                        <Plus /> {optionsLoading ? "Loading..." : "Create order"}
                    </Button>
                }
            />
            {!formOpen && <Notice>{error}</Notice>}
            <Notice variant="success">{notice}</Notice>

            <FilterBar>
                <Field label="Order status" htmlFor="orders-status-filter">
                    <Select
                        value={status || "all"}
                        onValueChange={(value) =>
                            applyFilters(setStatus)(value === "all" ? "" : value)
                        }
                    >
                        <SelectTrigger id="orders-status-filter" className="w-full">
                            <SelectValue placeholder="All statuses" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All statuses</SelectItem>
                            {orderStatuses.map((value) => (
                                <SelectItem key={value} value={value}>
                                    {titleCase(value)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
                <Field label="Payment status" htmlFor="orders-payment-filter">
                    <Select
                        value={paymentStatus || "all"}
                        onValueChange={(value) =>
                            applyFilters(setPaymentStatus)(value === "all" ? "" : value)
                        }
                    >
                        <SelectTrigger id="orders-payment-filter" className="w-full">
                            <SelectValue placeholder="All payment statuses" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All payment statuses</SelectItem>
                            {paymentStatuses.map((value) => (
                                <SelectItem key={value} value={value}>
                                    {titleCase(value)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
            </FilterBar>

            {loading ? (
                <Loading label="Loading orders..." />
            ) : orders.length ? (
                <AdminTable minWidthClass="min-w-[760px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="px-4 py-3">Order</TableHead>
                            <TableHead className="px-4 py-3">Customer</TableHead>
                            <TableHead className="px-4 py-3">Date</TableHead>
                            <TableHead className="px-4 py-3">Status</TableHead>
                            <TableHead className="px-4 py-3">Payment</TableHead>
                            <TableHead className="px-4 py-3">Total</TableHead>
                            <TableHead className="px-4 py-3 text-right">Details</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((order) => (
                            <TableRow key={order.id}>
                                <TableCell className="max-w-40 px-4 py-3 font-medium">
                                    <span className="block truncate" title={order.order_number}>
                                        {order.order_number}
                                    </span>
                                </TableCell>
                                <TableCell className="max-w-60 px-4 py-3">
                                    <p className="truncate font-medium">{order.user.name}</p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {order.user.email}
                                    </p>
                                </TableCell>
                                <TableCell className="px-4 py-3 text-muted-foreground">
                                    {formatDate(order.created_at)}
                                </TableCell>
                                <TableCell className="px-4 py-3">
                                    <StatusBadge status={order.status} />
                                </TableCell>
                                <TableCell className="px-4 py-3">
                                    <StatusBadge status={order.payment_status} type="payment" />
                                </TableCell>
                                <TableCell className="px-4 py-3 font-medium">
                                    {formatPrice(order.total_amount)}
                                </TableCell>
                                <TableCell className="px-4 py-3 text-right">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => openOrder(order)}
                                    >
                                        <ExternalLink /> View
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </AdminTable>
            ) : (
                <EmptyState>No orders match these filters.</EmptyState>
            )}
            <Pagination meta={meta} page={page} setPage={changePage} />

            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                {formOpen && (
                    <DialogContent
                        showCloseButton={false}
                        className="max-h-[calc(100vh-2rem)] w-full max-w-[calc(100%-1.5rem)] overflow-y-auto p-4 motion-reduce:animate-none sm:max-w-3xl"
                    >
                        <form onSubmit={saveOrder} className="grid min-w-0 gap-4">
                            <DialogHeader className="pr-10">
                                <DialogTitle>
                                    {editingOrderId ? "Edit order" : "Create order"}
                                </DialogTitle>
                                <DialogDescription>
                                    Item prices and totals are calculated from the current catalog. Payment status and gateway records are not changed here.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogClose
                                render={
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Close order form"
                                        className="absolute top-3 right-3"
                                    />
                                }
                            >
                                <X />
                            </DialogClose>

                            <Notice>{error}</Notice>
                            {!orderOptions.customers.length && (
                                <Notice>
                                    No customer accounts are available for order assignment.
                                </Notice>
                            )}

                            <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                                <Field label="Customer" htmlFor="order-customer" required>
                                    <Select
                                        name="user_id"
                                        required
                                        value={draft.user_id || null}
                                        onValueChange={(value) =>
                                            setDraft((current) => ({
                                                ...current,
                                                user_id: String(value ?? ""),
                                            }))
                                        }
                                    >
                                        <SelectTrigger id="order-customer" className="w-full">
                                            <SelectValue placeholder="Select a customer" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {orderOptions.customers.map((customer) => (
                                                <SelectItem
                                                    key={customer.id}
                                                    value={String(customer.id)}
                                                >
                                                    {customer.name} · {customer.email}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </Field>
                                <Field
                                    label="Order status"
                                    htmlFor="order-status"
                                    required
                                    hint={<StatusBadge status={selected?.status} />}
                                >
                                    <Select
                                        name="status"
                                        required
                                        value={draft.status}
                                        onValueChange={(value) =>
                                            setDraft((current) => ({
                                                ...current,
                                                status: String(value ?? ""),
                                            }))
                                        }
                                    >
                                        <SelectTrigger id="order-status" className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {orderStatuses.map((value) => (
                                                <SelectItem key={value} value={value}>
                                                    {titleCase(value)}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </Field>
                            </div>

                            {!editingOrderId && (
                                <Field
                                    label="Payment method"
                                    htmlFor="order-payment-method"
                                    className="sm:max-w-sm"
                                >
                                    <Select
                                        name="payment_method"
                                        value={draft.payment_method}
                                        onValueChange={(value) =>
                                            setDraft((current) => ({
                                                ...current,
                                                payment_method: String(value ?? ""),
                                            }))
                                        }
                                    >
                                        <SelectTrigger id="order-payment-method" className="w-full">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="online">Online payment</SelectItem>
                                            <SelectItem value="cod">Cash on delivery</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                            )}

                            <Panel title="Shipping address">
                                <div className="grid min-w-0 gap-3 sm:grid-cols-2">
                                    {[
                                        ["street", "Street address"],
                                        ["city", "City"],
                                        ["postal_code", "Postal code"],
                                        ["phone", "Phone"],
                                    ].map(([field, label]) => (
                                        <Field
                                            key={field}
                                            label={label}
                                            htmlFor={`order-address-${field}`}
                                            required
                                        >
                                            <Input
                                                id={`order-address-${field}`}
                                                required
                                                value={draft.shipping_address[field]}
                                                onChange={(event) =>
                                                    updateAddress(field, event.target.value)
                                                }
                                            />
                                        </Field>
                                    ))}
                                    <Field label="Country" htmlFor="order-country" required>
                                        <Select
                                            name="country"
                                            required
                                            value={draft.shipping_address.country}
                                            onValueChange={(value) =>
                                                updateAddress("country", String(value ?? ""))
                                            }
                                        >
                                            <SelectTrigger id="order-country" className="w-full">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Bangladesh">Bangladesh</SelectItem>
                                                <SelectItem value="BD">BD</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </Field>
                                    <Field
                                        label="Delivery charge"
                                        htmlFor="order-delivery-charge"
                                        required
                                    >
                                        <Input
                                            id="order-delivery-charge"
                                            required
                                            type="number"
                                            min="0"
                                            step="1"
                                            value={draft.delivery_charge}
                                            onChange={(event) =>
                                                setDraft((current) => ({
                                                    ...current,
                                                    delivery_charge: event.target.value,
                                                }))
                                            }
                                        />
                                    </Field>
                                </div>
                            </Panel>

                            <Panel title="Order items">
                                <div className="grid min-w-0 gap-3">
                                    {draft.items.map((item, index) => {
                                        const product = orderOptions.products.find(
                                            (candidate) => String(candidate.id) === item.product_id,
                                        );
                                        return (
                                            <div
                                                key={index}
                                                className="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_140px_auto] sm:items-end"
                                            >
                                                <Field
                                                    label="Product"
                                                    htmlFor={`order-item-product-${index}`}
                                                    required
                                                    hint={
                                                        product ? (
                                                            <span className="block truncate">
                                                                Current catalog price: {formatPrice(product.discount_price ?? product.price)}
                                                            </span>
                                                        ) : undefined
                                                    }
                                                >
                                                    <Select
                                                        name={`product_id_${index}`}
                                                        required
                                                        value={item.product_id || null}
                                                        onValueChange={(value) =>
                                                            updateItem(index, "product_id", String(value ?? ""))
                                                        }
                                                    >
                                                        <SelectTrigger
                                                            id={`order-item-product-${index}`}
                                                            className="w-full"
                                                        >
                                                            <SelectValue placeholder="Select a product" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {orderOptions.products.map((option) => (
                                                                <SelectItem
                                                                    key={option.id}
                                                                    value={String(option.id)}
                                                                    disabled={
                                                                        Number(option.stock) <= 0 &&
                                                                        item.product_id !== String(option.id)
                                                                    }
                                                                >
                                                                    {option.name} · {formatPrice(option.discount_price ?? option.price)} · {option.stock} in stock
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                </Field>
                                                <Field
                                                    label="Quantity"
                                                    htmlFor={`order-item-quantity-${index}`}
                                                    required
                                                >
                                                    <Input
                                                        id={`order-item-quantity-${index}`}
                                                        required
                                                        type="number"
                                                        min="1"
                                                        step="1"
                                                        value={item.quantity}
                                                        onChange={(event) =>
                                                            updateItem(index, "quantity", event.target.value)
                                                        }
                                                    />
                                                </Field>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className="w-full sm:w-auto"
                                                    disabled={draft.items.length === 1}
                                                    onClick={() =>
                                                        setDraft((current) => ({
                                                            ...current,
                                                            items: current.items.filter(
                                                                (_, itemIndex) => itemIndex !== index,
                                                            ),
                                                        }))
                                                    }
                                                >
                                                    Remove
                                                </Button>
                                            </div>
                                        );
                                    })}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full sm:w-auto"
                                        onClick={() =>
                                            setDraft((current) => ({
                                                ...current,
                                                items: [
                                                    ...current.items,
                                                    { product_id: "", quantity: "1" },
                                                ],
                                            }))
                                        }
                                    >
                                        <Plus /> Add item
                                    </Button>
                                </div>
                            </Panel>

                            {editingOrderId && (
                                <p className="min-w-0 truncate text-sm text-muted-foreground" title={`Payment method: ${titleCase(selected?.payment_method)} · Payment status: ${titleCase(selected?.payment_status)} (read-only; payment records remain unchanged)`}>
                                    Payment method: {titleCase(selected?.payment_method)} · Payment status: {titleCase(selected?.payment_status)} (read-only; payment records remain unchanged)
                                </p>
                            )}

                            <DialogFooter>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setFormOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    variant="cta"
                                    loading={savingOrder}
                                    disabled={!orderOptions.customers.length}
                                >
                                    {savingOrder ? "Saving..." : editingOrderId ? "Save changes" : "Create order"}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                )}
            </Dialog>

            {detailLoading && <Loading label="Loading order details..." />}
            {selected && !formOpen && (
                <Panel
                    title="Order details"
                    action={
                        <div className="flex min-w-0 flex-wrap justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={startEdit}
                                loading={optionsLoading}
                            >
                                <Pencil /> {optionsLoading ? "Loading..." : "Edit order"}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={downloadInvoice}
                                loading={downloading}
                            >
                                <Download /> {downloading ? "Preparing..." : "Invoice"}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label="Close order details"
                                onClick={() => setSelected(null)}
                            >
                                <X />
                            </Button>
                        </div>
                    }
                >
                    <div className="min-w-0 pb-4">
                        <h3 className="truncate text-lg font-semibold" title={selected.order_number}>
                            {selected.order_number}
                        </h3>
                        <p
                            className="mt-1 min-w-0 truncate text-sm text-muted-foreground"
                            title={`${selected.user.name} · ${selected.user.email} · ${formatDate(selected.created_at)}`}
                        >
                            {selected.user.name} · {selected.user.email} · {formatDate(selected.created_at)}
                        </p>
                    </div>

                    <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                        <Field label="Order status" htmlFor="order-detail-status">
                            <Select
                                value={selected.status}
                                disabled={savingStatus}
                                onValueChange={(value) => updateStatus(String(value ?? ""))}
                            >
                                <SelectTrigger id="order-detail-status" className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {orderStatuses.map((value) => (
                                        <SelectItem key={value} value={value}>
                                            {titleCase(value)}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        <div className="min-w-0 space-y-1.5 text-sm">
                            <p className="font-medium">Payment method</p>
                            <Badge variant="outline" className="max-w-full truncate capitalize">
                                {titleCase(selected.payment_method)}
                            </Badge>
                        </div>
                        <div className="min-w-0 space-y-1.5 text-sm">
                            <p className="font-medium">Payment status</p>
                            <StatusBadge status={selected.payment_status} type="payment" />
                            {selected.latest_payment && (
                                <p className="flex min-w-0 flex-wrap items-center gap-1 text-xs text-muted-foreground">
                                    {selected.latest_payment.gateway ?? "Payment"} · {selected.latest_payment.transaction_id ?? "No transaction ID"} · <StatusBadge status={selected.latest_payment.status} type="payment" />
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid min-w-0 gap-5 pt-5 md:grid-cols-2">
                        <div className="min-w-0 space-y-3">
                            <h4 className="font-semibold">Items</h4>
                            {selected.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex min-w-0 justify-between gap-4 border-b border-border pb-3 text-sm"
                                >
                                    <span className="min-w-0 truncate">
                                        {item.product.name} × {item.quantity}
                                    </span>
                                    <span className="shrink-0">{formatPrice(item.subtotal)}</span>
                                </div>
                            ))}
                            {Number(selected.discount_amount) > 0 && (
                                <div className="flex justify-between text-sm text-success">
                                    <span>Discount</span>
                                    <span>-{formatPrice(selected.discount_amount)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-sm text-muted-foreground">
                                <span>Delivery</span><span>{formatPrice(selected.delivery_charge)}</span>
                            </div>
                            <div className="flex justify-between font-semibold">
                                <span>Total</span><span>{formatPrice(selected.total_amount)}</span>
                            </div>
                        </div>
                        <div className="min-w-0 space-y-2 text-sm">
                            <h4 className="font-semibold">Shipping address</h4>
                            <p
                                className="min-w-0 truncate text-muted-foreground"
                                title={[
                                    selected.shipping_address?.street,
                                    selected.shipping_address?.city,
                                    selected.shipping_address?.postal_code,
                                    selected.shipping_address?.country,
                                    selected.shipping_address?.phone,
                                ].filter(Boolean).join(", ")}
                            >
                                {[
                                    selected.shipping_address?.street,
                                    selected.shipping_address?.city,
                                    selected.shipping_address?.postal_code,
                                    selected.shipping_address?.country,
                                    selected.shipping_address?.phone,
                                ].filter(Boolean).join(", ")}
                            </p>
                            <h4 className="pt-3 font-semibold">Payments</h4>
                            {selected.payments?.length ? selected.payments.map((payment) => (
                                <div key={payment.id} className="min-w-0 space-y-1 rounded-lg border border-border p-3">
                                    <p
                                        className="min-w-0 truncate text-muted-foreground"
                                        title={`${payment.gateway ?? "Gateway"} · ${payment.transaction_id ?? "—"} · ${formatPrice(payment.amount)}`}
                                    >
                                        {payment.gateway ?? "Gateway"} · {payment.transaction_id ?? "—"} · {formatPrice(payment.amount)}
                                    </p>
                                    <StatusBadge status={payment.status} type="payment" />
                                </div>
                            )) : <p className="text-muted-foreground">No payment attempts.</p>}
                        </div>
                    </div>
                </Panel>
            )}
        </div>
    );
}
