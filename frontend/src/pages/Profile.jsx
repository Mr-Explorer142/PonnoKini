import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
    CalendarDays,
    Camera,
    CheckCircle2,
    CircleAlert,
    KeyRound,
    LogOut,
    Mail,
    Package,
    ShieldCheck,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import PriceDisplay from "@/components/PriceDisplay";
import api from "@/api/axios";
import { useAuthStore } from "@/store/useAuthStore";
import { getIntlLocale, t } from "@/i18n";
import { useLocale } from "@/locale-context";

const PROVIDER_LABELS = {
    google: "Google",
    github: "GitHub",
};

const getInitials = (name = "") =>
    name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("") || "U";

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleDateString(getIntlLocale(), {
              day: "numeric",
              month: "long",
              year: "numeric",
          })
        : "—";

const titleCase = (value = "") =>
    value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

const getErrorMessage = (error, fallback) =>
    error.response?.data?.message ||
    Object.values(error.response?.data?.errors ?? {}).flat()[0] ||
    fallback;

function InfoRow({ icon: Icon, label, children }) {
    return (
        <div className="flex min-w-0 items-start gap-3 py-3">
            <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <div className="min-w-0 space-y-0.5">
                <p className="text-caption font-semibold tracking-wide text-muted-foreground uppercase">
                    {label}
                </p>
                <div className="wrap-break-word text-small font-medium">
                    {children}
                </div>
            </div>
        </div>
    );
}

function NoticeAlert({ notice }) {
    if (!notice) return null;

    const isError = notice.type === "error";

    return (
        <Alert
            variant={isError ? "destructive" : "default"}
            role={isError ? "alert" : "status"}
            className={
                isError
                    ? "border-destructive/30 bg-destructive/10"
                    : "border-success/30 bg-success/10 text-success"
            }
        >
            {isError ? (
                <CircleAlert aria-hidden="true" />
            ) : (
                <CheckCircle2 aria-hidden="true" />
            )}
            <AlertDescription className={isError ? undefined : "text-success"}>
                {t(notice.text, { email: notice.email ?? "" })}
            </AlertDescription>
        </Alert>
    );
}

function ProfileSkeleton() {
    return (
        <div
            className="mx-auto w-full min-w-0 max-w-2xl space-y-5 py-6 sm:py-10"
            role="status"
            aria-label={t("Loading")}
        >
            <Skeleton className="h-9 w-40 max-w-full" />
            <div className="min-w-0 rounded-xl border border-border bg-card p-5 shadow-soft">
                <div className="flex min-w-0 items-center gap-4">
                    <Skeleton className="size-16 shrink-0 rounded-full sm:size-20" />
                    <div className="min-w-0 flex-1 space-y-2">
                        <Skeleton className="h-6 w-40 max-w-full" />
                        <Skeleton className="h-4 w-56 max-w-full" />
                        <Skeleton className="h-5 w-24 max-w-full" />
                    </div>
                </div>
                <Separator className="my-5" />
                <div className="space-y-3">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            </div>
        </div>
    );
}

export default function Profile() {
    const { user, fetchUser, logout } = useAuthStore();
    const { language, setLanguage } = useLocale();
    const navigate = useNavigate();

    const [searchParams] = useSearchParams();
    const verifiedParam = searchParams.get("verified");

    const [sending, setSending] = useState(false);
    const [notice, setNotice] = useState(null);
    const [name, setName] = useState(null);
    const [email, setEmail] = useState(null);
    const [emailCurrentPassword, setEmailCurrentPassword] = useState("");
    const [emailCode, setEmailCode] = useState("");
    const [passwordCurrentPassword, setPasswordCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [passwordCode, setPasswordCode] = useState("");
    const [emailCodePending, setEmailCodePending] = useState(false);
    const [passwordCodePending, setPasswordCodePending] = useState(false);
    const [saving, setSaving] = useState(false);
    const [accountNotice, setAccountNotice] = useState(null);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [avatarNotice, setAvatarNotice] = useState(null);
    const [recentOrders, setRecentOrders] = useState([]);
    const [ordersLoading, setOrdersLoading] = useState(true);
    const [ordersError, setOrdersError] = useState("");
    const avatarInputRef = useRef(null);

    // Refresh from /me so the profile is never stale
    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    useEffect(() => {
        let active = true;

        api.get("/orders", { params: { page: 1 } })
            .then((response) => {
                if (active) setRecentOrders(response.data.data ?? []);
            })
            .catch((requestError) => {
                if (active) {
                    setOrdersError(
                        requestError.response?.data?.message ||
                            t("Your orders could not be loaded. Please try again."),
                    );
                }
            })
            .finally(() => {
                if (active) setOrdersLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const handleLogout = async () => {
        await logout();
        navigate("/login");
    };

    const handleAvatarChange = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setAvatarNotice({
                type: "error",
                text: "Choose a JPG, PNG, or WebP image.",
            });
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setAvatarNotice({
                type: "error",
                text: "Profile photos must be 5 MB or smaller.",
            });
            return;
        }

        setAvatarUploading(true);
        setAvatarNotice(null);
        const formData = new FormData();
        formData.append("avatar", file);

        try {
            const response = await api.post("/profile/avatar", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            useAuthStore.setState({ user: response.data.user });
            setAvatarNotice({
                type: "success",
                text: "Your profile photo has been updated.",
            });
        } catch (error) {
            setAvatarNotice({
                type: "error",
                text: getErrorMessage(
                    error,
                    "Your profile photo could not be uploaded.",
                ),
            });
        } finally {
            setAvatarUploading(false);
        }
    };

    const handleResendVerification = async () => {
        setSending(true);
        setNotice(null);

        try {
            await api.post("/email/verification-notification");
            setNotice({
                type: "success",
                text: "Verification email sent. Please check your inbox.",
            });
        } catch (err) {
            setNotice({
                type: "error",
                text:
                    err.response?.data?.message ||
                    "Could not send the email. Please try again later.",
            });
        } finally {
            setSending(false);
        }
    };

    const handleSaveName = async (event) => {
        event.preventDefault();
        setSaving(true);
        setAccountNotice(null);

        try {
            await api.patch("/profile", { name: name ?? user.name });
            await fetchUser();
            setAccountNotice({ type: "success", text: "Your name has been updated." });
        } catch (error) {
            setAccountNotice({
                type: "error",
                text: getErrorMessage(error, "Your name could not be updated."),
            });
        } finally {
            setSaving(false);
        }
    };

    const handleRequestEmailChange = async (event) => {
        event.preventDefault();
        setSaving(true);
        setAccountNotice(null);

        try {
            const nextEmail = email ?? user.email;
            await api.post("/profile/email/request", {
                email: nextEmail,
                ...(!user.provider && {
                    current_password: emailCurrentPassword,
                }),
            });
            setEmailCodePending(true);
            setEmailCurrentPassword("");
            setAccountNotice({
                type: "success",
                text: "A verification code has been sent to :email.",
                email: nextEmail,
            });
        } catch (error) {
            setAccountNotice({
                type: "error",
                text: getErrorMessage(
                    error,
                    "A verification code could not be sent.",
                ),
            });
        } finally {
            setSaving(false);
        }
    };

    const handleVerifyEmailChange = async (event) => {
        event.preventDefault();
        setSaving(true);
        setAccountNotice(null);

        try {
            await api.post("/profile/email/verify", { code: emailCode });
            setEmailCodePending(false);
            setEmailCode("");
            await fetchUser();
            setAccountNotice({
                type: "success",
                text: "Your email address has been updated and verified.",
            });
        } catch (error) {
            setAccountNotice({
                type: "error",
                text: getErrorMessage(
                    error,
                    "The email verification code could not be confirmed.",
                ),
            });
        } finally {
            setSaving(false);
        }
    };

    const handleResendChangeCode = async (changeType) => {
        setSaving(true);
        setAccountNotice(null);

        try {
            const response = await api.post(
                `/profile/${changeType}/resend`,
            );
            setAccountNotice({
                type: "success",
                text: response.data.message,
            });
        } catch (error) {
            setAccountNotice({
                type: "error",
                text: getErrorMessage(
                    error,
                    "A new verification code could not be sent.",
                ),
            });
        } finally {
            setSaving(false);
        }
    };

    const handleRequestPasswordChange = async (event) => {
        event.preventDefault();
        setSaving(true);
        setAccountNotice(null);

        try {
            await api.post("/profile/password/request", {
                ...(!user.provider && {
                    current_password: passwordCurrentPassword,
                }),
                new_password: newPassword,
                new_password_confirmation: passwordConfirmation,
            });
            setPasswordCodePending(true);
            setPasswordCurrentPassword("");
            setNewPassword("");
            setPasswordConfirmation("");
            setAccountNotice({
                type: "success",
                text: "A verification code has been sent to :email.",
                email: user.email,
            });
        } catch (error) {
            setAccountNotice({
                type: "error",
                text: getErrorMessage(
                    error,
                    "A verification code could not be sent.",
                ),
            });
        } finally {
            setSaving(false);
        }
    };

    const handleVerifyPasswordChange = async (event) => {
        event.preventDefault();
        setSaving(true);
        setAccountNotice(null);

        try {
            await api.post("/profile/password/verify", { code: passwordCode });
            setPasswordCodePending(false);
            setPasswordCode("");
            setAccountNotice({
                type: "success",
                text: "Your password has been updated.",
            });
        } catch (error) {
            setAccountNotice({
                type: "error",
                text: getErrorMessage(
                    error,
                    "The password verification code could not be confirmed.",
                ),
            });
        } finally {
            setSaving(false);
        }
    };

    if (!user) return <ProfileSkeleton />;

    const isVerified = !!user.email_verified_at;

    // Works whether /me returns roles as objects, strings, or a single `role`
    const roles = Array.isArray(user.roles)
        ? user.roles.map((r) => (typeof r === "string" ? r : r.name))
        : user.role
          ? [user.role]
          : [];

    const signInMethod = user.provider
        ? t(":provider account", {
              provider: PROVIDER_LABELS[user.provider] ?? user.provider,
          })
        : t("Email & password");

    const verifiedNotice =
        verifiedParam === "1"
            ? { type: "success", text: "Your email has been verified." }
            : verifiedParam === "invalid"
              ? {
                    type: "error",
                    text: "That verification link is invalid or has expired.",
                }
              : null;

    return (
        <section className="mx-auto w-full min-w-0 max-w-2xl space-y-5 py-6 sm:py-10">
            <PageHeader title={t("Profile")} description={t("Your account")} />

            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardHeader className="px-5 pt-6 sm:px-6">
                    <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                        <div className="flex shrink-0 flex-col items-center gap-2">
                            <Avatar className="size-16 border-2 border-border sm:size-20">
                                <AvatarImage src={user.avatar} alt={user.name} />
                                <AvatarFallback className="bg-secondary text-xl font-semibold text-secondary-foreground">
                                    {getInitials(user.name)}
                                </AvatarFallback>
                            </Avatar>
                            <input
                                ref={avatarInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="sr-only"
                                aria-label={t("Choose a profile photo")}
                                onChange={handleAvatarChange}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                loading={avatarUploading}
                                onClick={() => avatarInputRef.current?.click()}
                            >
                                {!avatarUploading && (
                                    <Camera aria-hidden="true" />
                                )}
                                {t(
                                    avatarUploading
                                        ? "Uploading..."
                                        : user.avatar
                                          ? "Change photo"
                                          : "Upload photo",
                                )}
                            </Button>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                            <CardTitle className="wrap-break-word text-h3 sm:text-h2">
                                {user.name}
                            </CardTitle>
                            <CardDescription className="break-all text-small">
                                {user.email}
                            </CardDescription>
                            <div className="flex flex-wrap gap-2 pt-1">
                                {roles.map((role) => (
                                    <Badge
                                        key={role}
                                        variant="secondary"
                                        className="capitalize"
                                    >
                                        {t(role)}
                                    </Badge>
                                ))}
                                <Badge
                                    variant="outline"
                                    className={
                                        isVerified
                                            ? "border-success/30 bg-success/10 text-success"
                                            : "border-warning/30 bg-warning/10 text-warning-foreground dark:text-warning"
                                    }
                                >
                                    {isVerified ? (
                                        <CheckCircle2 aria-hidden="true" />
                                    ) : (
                                        <CircleAlert aria-hidden="true" />
                                    )}
                                    {t(isVerified ? "Verified" : "Not verified")}
                                </Badge>
                            </div>
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="space-y-1 px-5 pb-5 sm:px-6">
                    <NoticeAlert notice={avatarNotice} />
                    <NoticeAlert notice={verifiedNotice} />
                    <Separator className="my-2" />
                    <InfoRow icon={Mail} label={t("Email address")}>
                        {user.email}
                    </InfoRow>
                    <InfoRow icon={KeyRound} label={t("Sign-in method")}>
                        {signInMethod}
                    </InfoRow>
                    <InfoRow icon={ShieldCheck} label={t("Email status")}>
                        {isVerified
                            ? t("Verified on :date", {
                                  date: formatDate(user.email_verified_at),
                              })
                            : t("Your email is not verified yet. Verify it to place orders.")}
                    </InfoRow>
                    <InfoRow icon={CalendarDays} label={t("Member since")}>
                        {formatDate(user.created_at)}
                    </InfoRow>
                </CardContent>
            </Card>

            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardHeader className="space-y-1.5 px-5 pt-5 sm:px-6">
                    <CardTitle className="text-h4 font-semibold">
                        {t("Language")}
                    </CardTitle>
                    <CardDescription className="text-small leading-body">
                        {t("Choose the language used across the app.")}
                    </CardDescription>
                </CardHeader>
                <CardContent className="px-5 pb-5 sm:px-6">
                    <div className="max-w-xs space-y-2">
                        <Label htmlFor="profile-language">
                            {t("Select language")}
                        </Label>
                        <Select value={language} onValueChange={setLanguage}>
                            <SelectTrigger
                                id="profile-language"
                                className="w-full"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="en">
                                    {t("English")}
                                </SelectItem>
                                <SelectItem value="bn">
                                    {t("Bengali")}
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {!roles.includes("admin") && (
                <Card className="w-full min-w-0 border-border shadow-soft">
                    <CardHeader className="px-5 pt-5 sm:px-6">
                        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                            <div className="min-w-0 space-y-1.5">
                                <CardTitle className="text-h4 font-semibold">
                                    {t("Your recent orders")}
                                </CardTitle>
                                <CardDescription className="text-small leading-body">
                                    {t("Check the latest status of your orders.")}
                                </CardDescription>
                            </div>
                            <Button asChild variant="outline" size="sm">
                                <Link to="/orders">{t("View all orders")}</Link>
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="px-5 pb-5 sm:px-6">
                        <NoticeAlert
                            notice={
                                ordersError
                                    ? { type: "error", text: ordersError }
                                    : null
                            }
                        />
                        {ordersLoading ? (
                            <div
                                className="space-y-3"
                                role="status"
                                aria-label={t("Loading your orders...")}
                            >
                                <Skeleton className="h-16 w-full rounded-lg" />
                                <Skeleton className="h-16 w-full rounded-lg" />
                            </div>
                        ) : recentOrders.length ? (
                            <div className="space-y-3">
                                {recentOrders.slice(0, 3).map((order) => (
                                    <article
                                        key={order.id}
                                        className="flex min-w-0 flex-col gap-3 rounded-lg border border-border p-3 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <Package
                                                className="mt-0.5 size-5 shrink-0 text-primary"
                                                aria-hidden="true"
                                            />
                                            <div className="min-w-0 space-y-1">
                                                <p
                                                    className="truncate text-small font-medium"
                                                    title={t("Order :number", {
                                                        number: order.order_number,
                                                    })}
                                                >
                                                    {t("Order :number", {
                                                        number: order.order_number,
                                                    })}
                                                </p>
                                                <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-small text-muted-foreground">
                                                    <span className="truncate">
                                                        {t("Order status:")}{" "}
                                                        {t(titleCase(order.status))}
                                                    </span>
                                                    {order.total_amount != null && (
                                                        <PriceDisplay
                                                            price={order.total_amount}
                                                            size="sm"
                                                        />
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="w-full shrink-0 sm:w-auto"
                                        >
                                            <Link to={`/orders/${order.id}/track`}>
                                                {t("Track your order")}
                                            </Link>
                                        </Button>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <EmptyState
                                icon={Package}
                                title={t("You have no orders yet.")}
                                className="py-8"
                            />
                        )}
                    </CardContent>
                </Card>
            )}

            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardHeader className="space-y-1.5 px-5 pt-5 sm:px-6">
                    <CardTitle className="text-h4 font-semibold">
                        {t("Account settings")}
                    </CardTitle>
                    <CardDescription className="text-small leading-body">
                        {t("Email and password changes require a verification code.")}
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6 px-5 pb-6 sm:px-6">
                    <NoticeAlert notice={accountNotice} />

                    <form className="space-y-3" onSubmit={handleSaveName}>
                        <h3 className="text-h4 font-semibold">{t("Name")}</h3>
                        <div className="space-y-2">
                            <Label htmlFor="profile-name">
                                {t("Your name")}
                            </Label>
                            <Input
                                id="profile-name"
                                autoComplete="name"
                                value={name ?? user.name}
                                onChange={(event) => setName(event.target.value)}
                                required
                                maxLength={255}
                            />
                        </div>
                        <Button
                            type="submit"
                            variant="cta"
                            disabled={saving || (name ?? user.name) === user.name}
                        >
                            {t("Save name")}
                        </Button>
                    </form>

                    <Separator />

                    <form
                        className="space-y-3"
                        onSubmit={
                            emailCodePending
                                ? handleVerifyEmailChange
                                : handleRequestEmailChange
                        }
                    >
                        <h3 className="text-h4 font-semibold">
                            {t("Email address")}
                        </h3>
                        {!emailCodePending ? (
                            <>
                                <div className="space-y-2">
                                    <Label htmlFor="profile-email">
                                        {t("New email")}
                                    </Label>
                                    <Input
                                        id="profile-email"
                                        type="email"
                                        autoComplete="email"
                                        value={email ?? user.email}
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        required
                                    />
                                </div>
                                {!user.provider && (
                                    <div className="space-y-2">
                                        <Label htmlFor="email-current-password">
                                            {t("Current password")}
                                        </Label>
                                        <Input
                                            id="email-current-password"
                                            type="password"
                                            autoComplete="current-password"
                                            value={emailCurrentPassword}
                                            onChange={(event) =>
                                                setEmailCurrentPassword(
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                )}
                                <Button
                                    type="submit"
                                    variant="cta"
                                    disabled={
                                        saving ||
                                        (email ?? user.email) === user.email
                                    }
                                >
                                    {t("Send verification code")}
                                </Button>
                            </>
                        ) : (
                            <>
                                <p className="text-small leading-body text-muted-foreground">
                                    {t("Enter the code sent to :email.", {
                                        email: email ?? user.email,
                                    })}
                                </p>
                                <div className="space-y-2">
                                    <Label htmlFor="email-verification-code">
                                        {t("Verification code")}
                                    </Label>
                                    <Input
                                        id="email-verification-code"
                                        className="tracking-[0.2em] uppercase"
                                        autoComplete="one-time-code"
                                        value={emailCode}
                                        onChange={(event) =>
                                            setEmailCode(
                                                event.target.value
                                                    .toUpperCase()
                                                    .slice(0, 6),
                                            )
                                        }
                                        required
                                        minLength={6}
                                        maxLength={6}
                                    />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="submit"
                                        variant="cta"
                                        disabled={saving}
                                    >
                                        {t("Verify new email")}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={saving}
                                        onClick={() =>
                                            handleResendChangeCode("email")
                                        }
                                    >
                                        {t("Resend code")}
                                    </Button>
                                </div>
                            </>
                        )}
                    </form>

                    <Separator />

                    <form
                        className="space-y-3"
                        onSubmit={
                            passwordCodePending
                                ? handleVerifyPasswordChange
                                : handleRequestPasswordChange
                        }
                    >
                        <h3 className="text-h4 font-semibold">
                            {t("Password")}
                        </h3>
                        {!passwordCodePending ? (
                            <>
                                {!user.provider && (
                                    <div className="space-y-2">
                                        <Label htmlFor="password-current">
                                            {t("Current password")}
                                        </Label>
                                        <Input
                                            id="password-current"
                                            type="password"
                                            autoComplete="current-password"
                                            value={passwordCurrentPassword}
                                            onChange={(event) =>
                                                setPasswordCurrentPassword(
                                                    event.target.value,
                                                )
                                            }
                                            required
                                        />
                                    </div>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="new-password">
                                        {t("New password")}
                                    </Label>
                                    <Input
                                        id="new-password"
                                        type="password"
                                        autoComplete="new-password"
                                        value={newPassword}
                                        onChange={(event) =>
                                            setNewPassword(event.target.value)
                                        }
                                        required
                                        minLength={8}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="confirm-new-password">
                                        {t("Confirm new password")}
                                    </Label>
                                    <Input
                                        id="confirm-new-password"
                                        type="password"
                                        autoComplete="new-password"
                                        value={passwordConfirmation}
                                        onChange={(event) =>
                                            setPasswordConfirmation(
                                                event.target.value,
                                            )
                                        }
                                        required
                                        minLength={8}
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    variant="cta"
                                    disabled={saving}
                                >
                                    {t("Send verification code")}
                                </Button>
                            </>
                        ) : (
                            <>
                                <p className="text-small leading-body text-muted-foreground">
                                    {t("Enter the code sent to :email.", {
                                        email: user.email,
                                    })}
                                </p>
                                <div className="space-y-2">
                                    <Label htmlFor="password-verification-code">
                                        {t("Verification code")}
                                    </Label>
                                    <Input
                                        id="password-verification-code"
                                        className="tracking-[0.2em] uppercase"
                                        autoComplete="one-time-code"
                                        value={passwordCode}
                                        onChange={(event) =>
                                            setPasswordCode(
                                                event.target.value
                                                    .toUpperCase()
                                                    .slice(0, 6),
                                            )
                                        }
                                        required
                                        minLength={6}
                                        maxLength={6}
                                    />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Button
                                        type="submit"
                                        variant="cta"
                                        disabled={saving}
                                    >
                                        {t("Verify and change password")}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={saving}
                                        onClick={() =>
                                            handleResendChangeCode("password")
                                        }
                                    >
                                        {t("Resend code")}
                                    </Button>
                                </div>
                            </>
                        )}
                    </form>
                </CardContent>
            </Card>

            {!isVerified && (
                <Card className="w-full min-w-0 border-warning/30 shadow-soft">
                    <CardHeader className="space-y-1.5 px-5 pt-5 sm:px-6">
                        <CardTitle className="text-h4 font-semibold">
                            {t("Email verification")}
                        </CardTitle>
                        <CardDescription className="text-small leading-body">
                            {t("Your email is not verified yet. Verify it to place orders.")}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3 px-5 pb-5 sm:px-6">
                        <NoticeAlert notice={notice} />
                        <Button
                            type="button"
                            variant="cta"
                            className="w-full whitespace-normal text-center sm:w-auto"
                            loading={sending}
                            onClick={handleResendVerification}
                        >
                            {t("Resend verification email")}
                        </Button>
                    </CardContent>
                </Card>
            )}

            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardFooter className="flex flex-col items-stretch gap-3 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <Button asChild variant="outline" className="w-full sm:w-auto">
                        <Link to="/products">{t("Continue shopping")}</Link>
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        className="w-full sm:w-auto"
                        onClick={handleLogout}
                    >
                        <LogOut aria-hidden="true" />
                        {t("Logout")}
                    </Button>
                </CardFooter>
            </Card>
        </section>
    );
}
