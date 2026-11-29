import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CircleAlert, MailWarning } from "lucide-react";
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

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    // Both come from the link in the reset email
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        if (password !== passwordConfirmation) {
            setError("Passwords do not match!");
            return;
        }

        setLoading(true);

        try {
            await api.post("/reset-password", {
                token,
                email,
                password,
                password_confirmation: passwordConfirmation,
            });

            // The backend revokes all tokens on reset, so sign in again
            navigate("/login?reset=1", { replace: true });
        } catch (err) {
            const errors = err.response?.data?.errors;
            setError(
                errors?.password?.[0] ||
                    errors?.email?.[0] ||
                    err.response?.data?.message ||
                    "Could not reset your password. Please try again.",
            );
        } finally {
            setLoading(false);
        }
    };

    // Opened without a valid link
    if (!token || !email) {
        return (
            <div className="mx-auto flex w-full min-w-0 max-w-md flex-col justify-center py-6 sm:py-10">
                <Card className="w-full min-w-0 border-border shadow-soft">
                    <CardHeader className="space-y-1.5 px-5 pt-6 sm:px-8 sm:pt-8">
                        <CardTitle className="text-h3 font-bold sm:text-h2">
                            {t("Invalid reset link")}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="px-5 pb-6 sm:px-8 sm:pb-8">
                        <Alert
                            variant="destructive"
                            className="mb-4 border-destructive/30 bg-destructive/10"
                        >
                            <MailWarning aria-hidden="true" />
                            <AlertDescription>
                                {t("This link is missing information or has expired. Request a new one to continue.")}
                            </AlertDescription>
                        </Alert>
                        <Button asChild variant="cta" size="lg" className="w-full">
                            <Link to="/forgot-password">
                                {t("Request a new link")}
                            </Link>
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
                        {t("Reset password")}
                    </CardTitle>
                    <CardDescription className="text-small leading-body">
                        {t("Choose a new password for :email.", { email })}
                    </CardDescription>
                </CardHeader>

                <CardContent className="px-5 pb-6 sm:px-8 sm:pb-8">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {error && (
                            <Alert
                                variant="destructive"
                                className="border-destructive/30 bg-destructive/10"
                            >
                                <CircleAlert aria-hidden="true" />
                                <AlertDescription>
                                    {t(error)}{" "}
                                    {error.toLowerCase().includes("token") && (
                                        <Link
                                            to="/forgot-password"
                                            className="inline-flex min-h-10 items-center font-semibold text-cta underline-offset-4 hover:text-cta-hover hover:underline"
                                        >
                                            {t("Request a new link")}
                                        </Link>
                                    )}
                                </AlertDescription>
                            </Alert>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="password">
                                {t("New password")}
                            </Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder={t("At least 8 characters")}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                minLength={8}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password_confirmation">
                                {t("Confirm new password")}
                            </Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                value={passwordConfirmation}
                                onChange={(e) =>
                                    setPasswordConfirmation(e.target.value)
                                }
                                minLength={8}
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
                            {t("Reset password")}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
