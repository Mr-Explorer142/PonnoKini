import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
} from "./AdminShared";
import { formatDate, formatPrice } from "./AdminFormat";
import StatusBadge from "./StatusBadge";

const paymentStatuses = ["pending", "paid", "failed", "cancelled", "refunded"];

export default function AdminPayments() {
    const [orders, setOrders] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [paymentStatus, setPaymentStatus] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadPayments = useCallback(async (signal) => {
        try {
            const response = await api.get("/admin/orders", {
                params: {
                    page,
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
                        "Payment details could not be loaded.",
                );
            }
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, [page, paymentStatus]);

    useEffect(() => {
        const controller = new AbortController();
        void Promise.resolve().then(() => {
            if (!controller.signal.aborted) {
                loadPayments(controller.signal);
            }
        });
        return () => controller.abort();
    }, [loadPayments]);

    const changeFilter = (value) => {
        setLoading(true);
        setPaymentStatus(String(value ?? ""));
        setPage(1);
    };

    const changePage = (nextPage) => {
        setLoading(true);
        setPage(nextPage);
    };

    return (
        <div className="space-y-6">
            <PageHeading
                title="Payments"
                description="Review payment status, transaction records, customers, and purchased products."
            />
            <Notice>{error}</Notice>

            <FilterBar>
                <Field label="Payment status" htmlFor="payments-status-filter" className="sm:max-w-xs">
                    <Select
                        value={paymentStatus || "all"}
                        onValueChange={(value) =>
                            changeFilter(value === "all" ? "" : value)
                        }
                    >
                        <SelectTrigger id="payments-status-filter" className="w-full">
                            <SelectValue placeholder="All payment statuses" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All payment statuses</SelectItem>
                            {paymentStatuses.map((status) => (
                                <SelectItem key={status} value={status}>
                                    {status.replace(/\b\w/g, (letter) => letter.toUpperCase())}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
            </FilterBar>

            {loading ? (
                <Loading label="Loading payment details..." />
            ) : orders.length ? (
                <AdminTable minWidthClass="min-w-[1050px]">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="px-4 py-3">Order / date</TableHead>
                            <TableHead className="px-4 py-3">Customer</TableHead>
                            <TableHead className="px-4 py-3">Products</TableHead>
                            <TableHead className="px-4 py-3">Payment</TableHead>
                            <TableHead className="px-4 py-3">Order status</TableHead>
                            <TableHead className="px-4 py-3 text-right">Order total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((order) => (
                            <TableRow key={order.id} className="align-top">
                                <TableCell className="max-w-44 px-4 py-4">
                                    <p className="truncate font-semibold" title={order.order_number}>
                                        {order.order_number}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {formatDate(order.created_at)}
                                    </p>
                                </TableCell>
                                <TableCell className="max-w-56 px-4 py-4">
                                    <p className="truncate font-medium">{order.user?.name}</p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {order.user?.email}
                                    </p>
                                </TableCell>
                                <TableCell className="max-w-72 px-4 py-4">
                                    <ul className="min-w-0 space-y-1">
                                        {order.items?.map((item) => (
                                            <li key={item.id} className="flex min-w-0 justify-between gap-3">
                                                <span className="min-w-0 truncate">
                                                    {item.product?.name} × {item.quantity}
                                                </span>
                                                <span className="shrink-0 text-muted-foreground">
                                                    {formatPrice(item.subtotal)}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </TableCell>
                                <TableCell className="min-w-72 px-4 py-4">
                                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                                        <StatusBadge status={order.payment_status} type="payment" />
                                        <Badge variant="outline" className="max-w-full truncate">
                                            {order.payment_method?.toUpperCase()}
                                        </Badge>
                                    </div>
                                    {order.payments?.length ? (
                                        <ul className="mt-2 min-w-0 space-y-2">
                                            {order.payments.map((payment) => (
                                                <li
                                                    key={payment.id}
                                                    className="min-w-0 space-y-1 rounded-lg border border-border bg-muted/30 p-2 text-xs"
                                                >
                                                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                                                        <StatusBadge
                                                            status={payment.status}
                                                            type="payment"
                                                        />
                                                        <span>{payment.gateway ?? "Gateway"}</span>
                                                        <span className="font-medium">
                                                            {formatPrice(payment.amount)} {payment.currency}
                                                        </span>
                                                    </div>
                                                    <p className="mt-1 break-all text-muted-foreground">
                                                        Transaction: {payment.transaction_id ?? "—"}
                                                    </p>
                                                    <p className="mt-1 text-muted-foreground">
                                                        {formatDate(payment.created_at)}
                                                    </p>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="mt-2 text-xs text-muted-foreground">
                                            No gateway transaction recorded.
                                        </p>
                                    )}
                                </TableCell>
                                <TableCell className="px-4 py-4">
                                    <StatusBadge status={order.status} />
                                </TableCell>
                                <TableCell className="px-4 py-4 text-right font-semibold">
                                    {formatPrice(order.total_amount)}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </AdminTable>
            ) : (
                <EmptyState>No payments match this status.</EmptyState>
            )}
            <Pagination meta={meta} page={page} setPage={changePage} />
        </div>
    );
}
