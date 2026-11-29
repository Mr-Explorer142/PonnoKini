import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, CircleAlert, MailCheck } from "lucide-react";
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
import api from "@/api/axios";
import { t } from "@/i18n";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await api.post("/forgot-password", { email });
            setSent(true);
        } catch (err) {
            setError(
                err.response?.data?.errors?.email?.[0] ||
                    err.response?.data?.message ||
                    "Something went wrong. Please try again.",
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto flex w-full min-w-0 max-w-md flex-col justify-center py-6 sm:py-10">
            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardHeader className="space-y-1.5 px-5 pt-6 sm:px-8 sm:pt-8">
                    <CardTitle className="text-h3 font-bold sm:text-h2">
                        {t("Forgot password?")}
                    </CardTitle>
                    <CardDescription className="text-small leading-body">
                        {t("Enter your email and we'll send you a link to reset your password.")}
                    </CardDescription>
                </CardHeader>

                <CardContent className="px-5 pb-6 sm:px-8 sm:pb-8">
                    {sent ? (
                        <div className="space-y-4">
                            <Alert className="border-success/30 bg-success/10 text-success">
                                <MailCheck aria-hidden="true" />
                                <AlertDescription className="text-success">
                                    {t("If an account exists for :email, a reset link is on its way. Check your inbox and spam folder.", {
                                        email,
                                    })}
                                </AlertDescription>
                            </Alert>
                            <Button
                                variant="outline"
                                className="w-full"
                                onClick={() => setSent(false)}
                            >
                                {t("Use a different email")}
                            </Button>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-4">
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

                            <Button
                                type="submit"
                                variant="cta"
                                size="lg"
                                className="w-full"
                                loading={loading}
                            >
                                {t("Send reset link")}
                            </Button>
                        </form>
                    )}

                    <Button asChild variant="ghost" className="mt-4 w-full">
                        <Link to="/login">
                            <ArrowLeft aria-hidden="true" />
                            {t("Back to login")}
                        </Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
