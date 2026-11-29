import { useCallback, useEffect, useState } from "react";
import { Plus, Search, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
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
    Panel,
} from "./AdminShared";
import { formatDate } from "./AdminFormat";

export default function AdminUsers() {
    const emptyForm = {
        name: "",
        email: "",
        role: "customer",
        password: "",
        password_confirmation: "",
    };
    const [users, setUsers] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [createFormOpen, setCreateFormOpen] = useState(false);
    const [newUser, setNewUser] = useState(emptyForm);
    const [createdUser, setCreatedUser] = useState(null);
    const [verificationCode, setVerificationCode] = useState("");
    const [creating, setCreating] = useState(false);
    const [verifying, setVerifying] = useState(false);

    const loadUsers = useCallback(async (signal) => {
        try {
            const response = await api.get("/admin/users", {
                params: { page, ...(appliedSearch ? { search: appliedSearch } : {}) },
                signal,
            });
            setUsers(response.data.data ?? []);
            setMeta(response.data.meta ?? null);
            setError("");
        } catch (requestError) {
            if (!signal?.aborted) {
                setError(
                    requestError.response?.data?.message ||
                        "Users could not be loaded.",
                );
            }
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, [page, appliedSearch]);

    useEffect(() => {
        const controller = new AbortController();
        void Promise.resolve().then(() => {
            if (!controller.signal.aborted) loadUsers(controller.signal);
        });
        return () => controller.abort();
    }, [loadUsers]);

    const applySearch = (event) => {
        event.preventDefault();
        const nextSearch = search.trim();
        setLoading(true);
        setPage(1);
        setAppliedSearch(nextSearch);
        // The effect only reruns when a dependency changes; refresh explicitly
        // when the same search is resubmitted on the first page.
        if (page === 1 && appliedSearch === nextSearch) void loadUsers();
    };

    const createUser = async (event) => {
        event.preventDefault();
        setCreating(true);
        setError("");
        setNotice("");

        try {
            const response = await api.post("/admin/users", newUser);
            setCreatedUser(response.data.user);
            setVerificationCode("");
            setNotice(`A verification code was sent to ${response.data.user.email}. Ask them for the code to verify this email.`);
            setNewUser(emptyForm);
            setPage(1);
            setSearch("");
            setAppliedSearch("");
            setLoading(true);
            if (page === 1 && appliedSearch === "") void loadUsers();
        } catch (requestError) {
            const validationError = Object.values(
                requestError.response?.data?.errors ?? {},
            )
                .flat()
                .at(0);
            setError(
                validationError ||
                    requestError.response?.data?.message ||
                    "The user account could not be created.",
            );
        } finally {
            setCreating(false);
        }
    };

    const verifyUserEmail = async (event) => {
        event.preventDefault();
        if (!createdUser) return;

        setVerifying(true);
        setError("");
        setNotice("");
        try {
            const response = await api.post(
                `/admin/users/${createdUser.id}/verify-email`,
                { code: verificationCode.trim().toUpperCase() },
            );
            const verifiedUser = response.data.user;
            setUsers((current) =>
                current.map((user) =>
                    user.id === verifiedUser.id ? verifiedUser : user,
                ),
            );
            setCreatedUser(null);
            setVerificationCode("");
            setCreateFormOpen(false);
            setNotice(`${verifiedUser.email} has been verified. They can now change their password using Forgot password.`);
        } catch (requestError) {
            const validationError = Object.values(
                requestError.response?.data?.errors ?? {},
            )
                .flat()
                .at(0);
            setError(
                validationError ||
                    requestError.response?.data?.message ||
                    "The email verification code could not be accepted.",
            );
        } finally {
            setVerifying(false);
        }
    };

    const openCreateForm = () => {
        setError("");
        setNotice("");
        setCreatedUser(null);
        setVerificationCode("");
        setNewUser(emptyForm);
        setCreateFormOpen(true);
    };

    return (
        <div className="space-y-6">
            <PageHeading
                title="Customers and users"
                description="View registered accounts and their access roles."
                action={
                    <Button
                        type="button"
                        variant={createFormOpen ? "outline" : "default"}
                        onClick={() => {
                            setError("");
                            setNotice("");
                            if (createFormOpen) {
                                setCreateFormOpen(false);
                            } else {
                                openCreateForm();
                            }
                        }}
                    >
                        {createFormOpen ? <X /> : <Plus />}
                        {createFormOpen ? "Close form" : "Add user"}
                    </Button>
                }
            />
            <Notice>{error}</Notice>
            <Notice variant="success">{notice}</Notice>
            {createFormOpen && (
                createdUser ? (
                    <Panel
                        title="Verify the new user’s email"
                        description={
                            <>
                                A six-character code was sent to{" "}
                                <strong className="font-medium text-foreground">
                                    {createdUser.email}
                                </strong>
                                . Ask the account owner for their code and enter it
                                here. The code expires in 10 minutes.
                            </>
                        }
                    >
                        <form onSubmit={verifyUserEmail} className="space-y-5">
                            <Field
                                label="Email verification code"
                                htmlFor="verification-code"
                            >
                                <Input
                                    id="verification-code"
                                    required
                                    autoComplete="one-time-code"
                                    inputMode="text"
                                    maxLength={6}
                                    minLength={6}
                                    pattern="(?=.*[A-Z])(?=.*[0-9])[A-Z0-9]{6}"
                                    value={verificationCode}
                                    onChange={(event) =>
                                        setVerificationCode(event.target.value.toUpperCase())
                                    }
                                    placeholder="A1B2C3"
                                    className="h-11 text-center font-mono text-lg tracking-[0.3em]"
                                />
                            </Field>
                            <div className="flex flex-wrap gap-2">
                                <Button type="submit" variant="cta" loading={verifying}>
                                    Verify email
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setCreatedUser(null);
                                        setVerificationCode("");
                                        setNotice("");
                                    }}
                                >
                                    Add another user
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={() => setCreateFormOpen(false)}
                                >
                                    Verify later
                                </Button>
                            </div>
                        </form>
                    </Panel>
                ) : (
                    <Panel
                        title="Create a user account"
                        description="The user will receive an email verification code. After verifying it, they can use Forgot password to set their own password."
                    >
                        <form onSubmit={createUser} className="space-y-5">
                            <div className="grid gap-x-5 gap-y-5 sm:grid-cols-2">
                                <Field label="Full name" htmlFor="new-user-name" required>
                                    <Input
                                        id="new-user-name"
                                        required
                                        maxLength={255}
                                        autoComplete="name"
                                        value={newUser.name}
                                        onChange={(event) =>
                                            setNewUser({ ...newUser, name: event.target.value })
                                        }
                                    />
                                </Field>
                                <Field label="Email address" htmlFor="new-user-email" required>
                                    <Input
                                        id="new-user-email"
                                        required
                                        type="email"
                                        maxLength={255}
                                        autoComplete="email"
                                        value={newUser.email}
                                        onChange={(event) =>
                                            setNewUser({ ...newUser, email: event.target.value })
                                        }
                                    />
                                </Field>
                                <Field label="Role" htmlFor="new-user-role" required>
                                    <Select
                                        value={newUser.role}
                                        onValueChange={(value) =>
                                            setNewUser({ ...newUser, role: String(value ?? "") })
                                        }
                                    >
                                        <SelectTrigger
                                            id="new-user-role"
                                            className="w-full text-base md:text-sm"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="customer">Customer</SelectItem>
                                            <SelectItem value="admin">Admin</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                                <div className="hidden sm:block" aria-hidden="true" />
                                <Field
                                    label="Initial password"
                                    htmlFor="new-user-password"
                                    required
                                >
                                    <Input
                                        id="new-user-password"
                                        required
                                        type="password"
                                        minLength={8}
                                        autoComplete="new-password"
                                        value={newUser.password}
                                        onChange={(event) =>
                                            setNewUser({ ...newUser, password: event.target.value })
                                        }
                                    />
                                </Field>
                                <Field
                                    label="Confirm initial password"
                                    htmlFor="new-user-password-confirmation"
                                    required
                                >
                                    <Input
                                        id="new-user-password-confirmation"
                                        required
                                        type="password"
                                        minLength={8}
                                        autoComplete="new-password"
                                        value={newUser.password_confirmation}
                                        onChange={(event) =>
                                            setNewUser({
                                                ...newUser,
                                                password_confirmation: event.target.value,
                                            })
                                        }
                                    />
                                </Field>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <Button type="submit" variant="cta" loading={creating}>
                                    Create account
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setCreateFormOpen(false);
                                        setNewUser(emptyForm);
                                    }}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </Panel>
                )
            )}
            <form onSubmit={applySearch} className="min-w-0">
                <FilterBar>
                    <Field
                        label="Search users"
                        htmlFor="user-search"
                        className="sm:col-span-2 lg:col-span-3"
                    >
                        <div className="relative min-w-0">
                            <Search
                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                                aria-hidden="true"
                            />
                            <Input
                                id="user-search"
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search name or email"
                                className="pl-9"
                            />
                        </div>
                    </Field>
                    <div className="flex min-w-0 items-end">
                        <Button type="submit" loading={loading} className="w-full">
                            Search
                        </Button>
                    </div>
                </FilterBar>
            </form>

            {loading ? (
                <Loading label="Loading users..." />
            ) : users.length ? (
                <AdminTable minWidthClass="min-w-[680px]">
                    <TableHeader>
                        <TableRow className="bg-muted/60">
                            <TableHead className="w-[40%]">User</TableHead>
                            <TableHead>Role</TableHead>
                            <TableHead>Email status</TableHead>
                            <TableHead>Joined</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.map((user) => {
                            const isAdmin = user.roles?.includes("admin");
                            return (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <div className="flex min-w-0 items-center gap-3">
                                            <Avatar className="size-9">
                                                <AvatarImage
                                                    src={user.avatar ?? undefined}
                                                    alt={user.name}
                                                />
                                                <AvatarFallback className="bg-muted text-xs font-semibold text-muted-foreground">
                                                    {user.name
                                                        ?.split(/\s+/)
                                                        .filter(Boolean)
                                                        .slice(0, 2)
                                                        .map((part) => part[0]?.toUpperCase())
                                                        .join("") || "U"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="block min-w-0">
                                                <span
                                                    className="block max-w-[16rem] truncate font-medium"
                                                    title={user.name}
                                                >
                                                    {user.name}
                                                </span>
                                                <span
                                                    className="block max-w-[16rem] truncate text-xs text-muted-foreground"
                                                    title={user.email}
                                                >
                                                    {user.email}
                                                </span>
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary" className="gap-1.5">
                                            {isAdmin && <ShieldCheck aria-hidden="true" />}
                                            {user.roles?.length ? user.roles.join(", ") : "No role"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge
                                            variant="outline"
                                            className={
                                                user.email_verified_at
                                                    ? "border-success/30 bg-success/10 text-success"
                                                    : "border-warning/30 bg-warning/10 text-warning-foreground dark:text-warning"
                                            }
                                        >
                                            {user.email_verified_at ? "Verified" : "Unverified"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        {formatDate(user.created_at)}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </AdminTable>
            ) : (
                <EmptyState>No users match that search.</EmptyState>
            )}
            <Pagination
                meta={meta}
                page={page}
                setPage={(nextPage) => {
                    setLoading(true);
                    setPage(nextPage);
                }}
            />
        </div>
    );
}
