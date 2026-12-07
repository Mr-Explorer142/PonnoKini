import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { CircleAlert } from "lucide-react";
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

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [passwordConfirmation, setPasswordConfirmation] = useState("");
    const [localError, setLocalError] = useState(null);

    const { register, loading, error } = useAuthStore();
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLocalError(null);

        // Quick client-side check before hitting the server
        if (password !== passwordConfirmation) {
            setLocalError("Passwords do not match!");
            return;
        }

        // Match Laravel's validation rules
        const registered = await register({
            name,
            email,
            password,
            password_confirmation: passwordConfirmation,
        });

        if (registered) {
            navigate("/verify-email");
        }
    };

    return (
        <div className="mx-auto flex w-full min-w-0 max-w-md flex-col justify-center py-6 sm:py-10">
            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardHeader className="space-y-1.5 px-5 pt-6 sm:px-8 sm:pt-8">
                    <CardTitle className="text-h3 font-bold sm:text-h2">
                        {t("Create an account")}
                    </CardTitle>
                    <CardDescription className="text-small leading-body">
                        {t("Join PonnoKini and start shopping.")}
                    </CardDescription>
                </CardHeader>

                <CardContent className="px-5 pb-6 sm:px-8 sm:pb-8">
                    <form onSubmit={handleRegister} className="space-y-4">
                        {(localError || error) && (
                            <Alert
                                variant="destructive"
                                className="border-destructive/30 bg-destructive/10"
                            >
                                <CircleAlert aria-hidden="true" />
                                <AlertDescription>
                                    {t(localError || error)}
                                </AlertDescription>
                            </Alert>
                        )}

                        <div className="space-y-2">
                            <Label htmlFor="name">{t("Full Name")}</Label>
                            <Input
                                id="name"
                                placeholder={t("Your full name")}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                            />
                        </div>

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
                            <Label htmlFor="password">{t("Password")}</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password_confirmation">
                                {t("Confirm Password")}
                            </Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                value={passwordConfirmation}
                                onChange={(e) =>
                                    setPasswordConfirmation(e.target.value)
                                }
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
                            {t("Sign up")}
                        </Button>
                    </form>

                    <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
                        <p className="text-small font-semibold text-foreground">
                            {t("Want to explore as a recruiter or visitor?")}
                        </p>
                        <p className="mt-1 text-small text-muted-foreground">
                            {t("Go to the login page and sign in as a demo user or demo admin to see the full app.")}
                        </p>
                        <Button asChild variant="outline" size="sm" className="mt-3">
                            <Link to="/login">{t("Go to login")}</Link>
                        </Button>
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
                        {t("Already have an account?")}{" "}
                        <Link
                            to="/login"
                            className="inline-flex min-h-10 items-center font-semibold text-cta underline-offset-4 hover:text-cta-hover hover:underline"
                        >
                            {t("Log in here")}
                        </Link>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
