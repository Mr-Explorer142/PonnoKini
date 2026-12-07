import { useState } from "react";
import { useLocation, useNavigate, useSearchParams, Link } from "react-router-dom";
import { CircleAlert, CircleCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuthStore } from "@/store/useAuthStore";
import SocialLoginButtons from "@/components/SocialLoginButtons";
import { t } from "@/i18n";

const DEMO_ACCOUNTS = [
    {
        key: "customer",
        label: "Demo user",
        email: "demo@ponnokini.com",
        password: "Demo@123456",
        note: "Browse and shop as a customer",
    },
    {
        key: "admin",
        label: "Demo admin",
        email: "admin@example.com",
        password: "Admin@123456",
        note: "Explore the admin dashboard",
    },
];

export default function Login() {
    const location = useLocation();
    const demoPrefill = location.state?.demo;
    const [email, setEmail] = useState(demoPrefill?.email ?? "");
    const [password, setPassword] = useState(demoPrefill?.password ?? "");

    const { login, loading, error } = useAuthStore();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    // Laravel sends users to /login?error=social_auth_failed when OAuth fails
    const socialError =
        searchParams.get("error") === "social_auth_failed"
            ? t("Social login failed. Please try again.")
            : null;

    // ResetPassword sends users here with ?reset=1 after success
    const resetSuccess = searchParams.get("reset") === "1";

    const handleSubmit = async (e) => {
        e.preventDefault();
        const loggedIn = await login({ email, password });

        if (loggedIn) {
            const user = useAuthStore.getState().user;
            const isAdmin = user?.roles?.some((role) => role.name === "admin");
            navigate(
                !user?.email_verified_at
                    ? "/verify-email"
                    : isAdmin
                      ? "/admin"
                      : "/products",
            );
        }
    };

    const fillDemoAccount = (account) => {
        setEmail(account.email);
        setPassword(account.password);
    };

    return (
        <div className="mx-auto flex w-full min-w-0 max-w-md flex-col justify-center py-6 sm:py-10">
            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardHeader className="space-y-1.5 px-5 pt-6 sm:px-8 sm:pt-8">
                    <CardTitle className="text-h3 font-bold sm:text-h2">
                        {t("Login")}
                    </CardTitle>
                    <CardDescription className="text-small leading-body">
                        {t("Welcome back! Sign in to your account.")}
                    </CardDescription>
                </CardHeader>

                <CardContent className="px-5 pb-6 sm:px-8 sm:pb-8">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {resetSuccess && (
                            <Alert className="border-success/30 bg-success/10 text-success">
                                <CircleCheck aria-hidden="true" />
                                <AlertDescription className="text-success">
                                    {t("Password reset successfully. Please sign in with your new password.")}
                                </AlertDescription>
                            </Alert>
                        )}

                        {(error || socialError) && (
                            <Alert
                                variant="destructive"
                                className="border-destructive/30 bg-destructive/10"
                            >
                                <CircleAlert aria-hidden="true" />
                                <AlertDescription>
                                    {t(error || socialError)}
                                </AlertDescription>
                            </Alert>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="email">{t("Email")}</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
                                <Label htmlFor="password">
                                    {t("Password")}
                                </Label>
                                <Link
                                    to="/forgot-password"
                                    className="inline-flex min-h-10 items-center text-small text-cta underline-offset-4 hover:text-cta-hover hover:underline"
                                >
                                    {t("Forgot password?")}
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                placeholder={t("Your password")}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <Button
                            type="submit"
                            variant="cta"
                            size="lg"
                            className="w-full"
                            loading={loading}
                        >
                            {t("Sign in")}
                        </Button>
                    </form>

                    <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
                        <p className="text-small font-semibold text-foreground">
                            {t("Demo access for recruiters & visitors")}
                        </p>
                        <p className="mt-1 text-caption text-muted-foreground">
                            {t("No sign-up needed. Use a demo account to explore the full app.")}
                        </p>
                        <div className="mt-3 space-y-3">
                            {DEMO_ACCOUNTS.map((account) => (
                                <div
                                    key={account.key}
                                    className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-background p-3 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="min-w-0">
                                        <p className="text-small font-medium text-foreground">
                                            {t(account.label)}
                                        </p>
                                        <p className="mt-0.5 truncate text-caption text-muted-foreground">
                                            <span className="font-medium text-foreground/80">{t("Email")}:</span>{" "}
                                            {account.email}
                                        </p>
                                        <p className="truncate text-caption text-muted-foreground">
                                            <span className="font-medium text-foreground/80">{t("Password")}:</span>{" "}
                                            {account.password}
                                        </p>
                                        <p className="mt-0.5 text-caption text-muted-foreground">
                                            {t(account.note)}
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="shrink-0"
                                        onClick={() => fillDemoAccount(account)}
                                    >
                                        {t("Use demo")}
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="my-6 flex items-center gap-3">
                        <Separator className="flex-1" />
                        <span className="text-caption font-semibold tracking-wide text-muted-foreground uppercase">
                            {t("Or")}
                        </span>
                        <Separator className="flex-1" />
                    </div>

                    <SocialLoginButtons />

                    <p className="mt-6 text-center text-small leading-body text-muted-foreground">
                        {t("Don't have an account?")}{" "}
                        <Link
                            to="/register"
                            className="inline-flex min-h-10 items-center font-semibold text-cta underline-offset-4 hover:text-cta-hover hover:underline"
                        >
                            {t("Sign up")}
                        </Link>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
