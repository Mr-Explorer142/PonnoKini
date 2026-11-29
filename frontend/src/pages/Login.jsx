import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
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

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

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
