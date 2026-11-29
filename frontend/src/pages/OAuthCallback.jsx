import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useAuthStore } from "@/store/useAuthStore";
import { t } from "@/i18n";

const OAuthCallback = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const loginWithToken = useAuthStore((state) => state.loginWithToken);
    const handled = useRef(false);

    useEffect(() => {
        // Stops React StrictMode from running this twice in development
        if (handled.current) return;
        handled.current = true;

        const token = searchParams.get("token");

        if (!token) {
            navigate("/login", { replace: true });
            return;
        }

        loginWithToken(token).then((success) => {
            const user = useAuthStore.getState().user;
            const isAdmin = user?.roles?.some((role) => role.name === "admin");
            navigate(
                success
                    ? !user?.email_verified_at
                        ? "/verify-email"
                        : isAdmin
                          ? "/admin"
                          : "/products"
                    : "/login",
                { replace: true },
            );
        });
    }, [loginWithToken, navigate, searchParams]);

    return (
        <div className="mx-auto flex w-full min-w-0 max-w-md flex-col justify-center py-12">
            <Card className="w-full min-w-0 border-border shadow-soft">
                <CardContent
                    className="flex flex-col items-center gap-4 px-6 py-12 text-center"
                    role="status"
                >
                    <LoaderCircle
                        className="size-9 animate-spin text-cta"
                        aria-hidden="true"
                    />
                    <p className="text-body font-medium text-foreground">
                        {t("Completing login...")}
                    </p>
                </CardContent>
            </Card>
        </div>
    );
};

export default OAuthCallback;
