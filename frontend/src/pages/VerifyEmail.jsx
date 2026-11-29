import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/api/axios";
import { useAuthStore } from "@/store/useAuthStore";
import { t } from "@/i18n";

export default function VerifyEmail() {
    const [code, setCode] = useState("");
    const [resendAfter, setResendAfter] = useState(0);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [resending, setResending] = useState(false);
    const [verified, setVerified] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [email, setEmail] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        let mounted = true;

        api.get("/email/verification-status")
            .then(({ data }) => {
                if (!mounted) return;
                setEmail(data.email);
                setResendAfter(data.resend_after_seconds);
                if (data.verified) {
                    setVerified(true);
                    setMessage("Your email address is already verified.");
                }
            })
            .catch((requestError) => {
                if (mounted) {
                    setError(
                        requestError.response?.data?.message ||
                            "Could not load your verification status.",
                    );
                }
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });

        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        if (resendAfter <= 0) return undefined;
        const timer = window.setTimeout(
            () => setResendAfter((seconds) => Math.max(0, seconds - 1)),
            1000,
        );
        return () => window.clearTimeout(timer);
    }, [resendAfter]);

    const handleVerify = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        setMessage("");

        try {
            const { data } = await api.post("/email/verify-code", { code });
            setVerified(true);
            setMessage(data.message);
            useAuthStore.setState({ user: data.user });
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    "Verification failed. Please try again.",
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleResend = async () => {
        setResending(true);
        setError("");
        setMessage("");

        try {
            const { data } = await api.post(
                "/email/verification-notification",
            );
            setResendAfter(data.resend_after_seconds);
            setMessage(data.message);
        } catch (requestError) {
            const retryAfter = requestError.response?.data?.retry_after;
            if (retryAfter) setResendAfter(retryAfter);
            setError(
                requestError.response?.data?.message ||
                    "Could not resend the verification code.",
            );
        } finally {
            setResending(false);
        }
    };

    if (verified) {
        return (
            <div className="mx-auto flex w-full min-w-0 max-w-md flex-col justify-center py-6 sm:py-10">
                <Card className="w-full min-w-0 border-border shadow-soft">
                    <CardHeader className="space-y-1.5 px-5 pt-6 sm:px-8 sm:pt-8">
                        <CardTitle className="text-h3 font-bold sm:text-h2">
                            {t("Email verified")}
                        </CardTitle>
                        <Alert className="border-success/30 bg-success/10 text-success">
                            <CircleCheck aria-hidden="true" />
                            <AlertDescription className="text-success">
                                {t(message)}
                            </AlertDescription>
                        </Alert>
                    </CardHeader>
                    <CardContent className="px-5 pb-6 sm:px-8 sm:pb-8">
                        <Button
                            variant="cta"
                            size="lg"
                            className="w-full"
                            onClick={() => navigate("/products")}
                        >
                            {t("Continue shopping")}
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="mx-auto flex w-full min-w-0 max-w-md flex-col justify-center py-6 sm:py-10">
            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardHeader className="space-y-1.5 px-5 pt-6 sm:px-8 sm:pt-8">
                    <CardTitle className="text-h3 font-bold sm:text-h2">
                        {t("Verify your email")}
                    </CardTitle>
                    <CardDescription className="text-small leading-body">
                        {t("Enter the 6-character code sent to :email. It expires after 10 minutes.", {
                            email: email || "your email",
                        })}
                    </CardDescription>
                </CardHeader>
                <CardContent className="px-5 pb-6 sm:px-8 sm:pb-8">
                    {loading ? (
                        <div className="space-y-3" role="status" aria-label={t("Loading")}>
                            <Skeleton className="h-4 w-2/3 max-w-full" />
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-10 w-full" />
                        </div>
                    ) : (
                        <>
                            <form onSubmit={handleVerify} className="space-y-4">
                                {error && (
                                    <Alert
                                        variant="destructive"
                                        className="border-destructive/30 bg-destructive/10"
                                    >
                                        <CircleAlert aria-hidden="true" />
                                        <AlertDescription>
                                            {t(error)}
                                        </AlertDescription>
                                    </Alert>
                                )}
                                {message && (
                                    <Alert className="border-success/30 bg-success/10 text-success">
                                        <CircleCheck aria-hidden="true" />
                                        <AlertDescription className="text-success">
                                            {t(message)}
                                        </AlertDescription>
                                    </Alert>
                                )}
                                <div className="space-y-2">
                                    <Label htmlFor="verification-code">
                                        {t("Verification code")}
                                    </Label>
                                    <Input
                                        id="verification-code"
                                        className="text-center font-semibold tracking-[0.3em] uppercase"
                                        value={code}
                                        onChange={(event) =>
                                            setCode(
                                                event.target.value
                                                    .toUpperCase()
                                                    .replace(/[^A-Z0-9]/g, "")
                                                    .slice(0, 6),
                                            )
                                        }
                                        placeholder="K7M2QX"
                                        autoComplete="one-time-code"
                                        maxLength={6}
                                        required
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    variant="cta"
                                    size="lg"
                                    className="w-full"
                                    loading={submitting}
                                    disabled={code.length !== 6}
                                >
                                    {t("Verify email")}
                                </Button>
                            </form>

                            <div className="mt-5">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full"
                                    loading={resending}
                                    disabled={resendAfter > 0}
                                    onClick={handleResend}
                                >
                                    {resendAfter > 0
                                        ? t("Resend code in :seconds s", {
                                              seconds: resendAfter,
                                          })
                                        : t("Resend code")}
                                </Button>
                            </div>
                        </>
                    )}
                    <p className="mt-6 text-center text-small leading-body text-muted-foreground">
                        {t("Wrong account?")}{" "}
                        <Link
                            to="/login"
                            className="inline-flex min-h-10 items-center font-semibold text-cta underline-offset-4 hover:text-cta-hover hover:underline"
                        >
                            {t("Sign in with another account")}
                        </Link>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
