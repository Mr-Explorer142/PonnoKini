import { Link } from "react-router-dom";
import {
    ArrowRight,
    Headphones,
    LockKeyhole,
    ShieldCheck,
    Truck,
} from "lucide-react";
import Logo from "@/components/Logo";
import { t } from "@/i18n";

const shopLinks = [
    { to: "/products", label: "Browse catalog" },
    { to: "/#categories-heading", label: "Explore categories" },
    { to: "/cart", label: "Your cart" },
];

const accountLinks = [
    { to: "/login", label: "Sign in" },
    { to: "/register", label: "Create an account" },
    { to: "/orders", label: "Your orders" },
    { to: "/profile", label: "Profile" },
];

const trustMarkers = [
    {
        icon: Truck,
        title: "Nationwide delivery",
        description: "Reliable delivery to customers across Bangladesh.",
    },
    {
        icon: ShieldCheck,
        title: "Quality guarantee",
        description: "Trusted selection",
    },
    {
        icon: LockKeyhole,
        title: "Secure digital payments",
        description: "Checkout protected by trusted SSLCommerz payments.",
    },
    {
        icon: Headphones,
        title: "Returns & exchanges",
        description: "Our team is here to help if something is not right.",
    },
];

function FooterLinks({ title, links }) {
    return (
        <div className="min-w-0">
            <h2 className="text-small font-semibold text-foreground">{t(title)}</h2>
            <ul className="mt-3 space-y-1">
                {links.map(({ to, label }) => (
                    <li key={to}>
                        <Link
                            to={to}
                            className="inline-flex min-h-10 items-center text-small text-muted-foreground transition-colors hover:text-cta"
                        >
                            {t(label)}
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function TrustMarkers() {
    return (
        <div className="min-w-0">
            <h2 className="text-small font-semibold text-foreground">
                {t("Shop with confidence")}
            </h2>
            <ul className="mt-3 space-y-3">
                {trustMarkers.map(({ icon: Icon, title, description }) => (
                    <li key={title} className="flex min-w-0 items-start gap-2.5">
                        <Icon
                            className="mt-0.5 size-4 shrink-0 text-foreground"
                            aria-hidden="true"
                        />
                        <span className="min-w-0">
                            <span className="block text-small font-medium text-foreground">
                                {t(title)}
                            </span>
                            <span className="block text-caption text-muted-foreground">
                                {t(description)}
                            </span>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function Footer() {
    return (
        <footer className="mt-auto border-t border-border bg-background">
            <div className="mx-auto grid w-full max-w-shell grid-cols-1 gap-10 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr] lg:px-8 lg:py-12">
                <div className="min-w-0 max-w-sm">
                    <Link to="/" className="inline-flex min-w-0 items-center">
                        <Logo className="h-10 w-auto max-w-full" />
                    </Link>
                    <p className="mt-3 text-small leading-body text-muted-foreground">
                        {t("Thoughtful finds for your home, your everyday, and everything in between.")}
                    </p>
                    <Link
                        to="/products"
                        className="mt-4 inline-flex min-h-10 items-center gap-2 text-small font-semibold text-cta hover:text-cta-hover hover:underline"
                    >
                        {t("Start exploring")}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                </div>

                <FooterLinks title="Shop" links={shopLinks} />
                <FooterLinks title="Your account" links={accountLinks} />
                <TrustMarkers />
            </div>

            <div className="border-t border-border bg-muted/50">
                <div className="mx-auto flex w-full max-w-shell flex-col gap-2 px-4 py-4 text-caption text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <p>
                        &copy; {new Date().getFullYear()} PonnoKini.{" "}
                        {t("All rights reserved.")}
                    </p>
                    <p>{t("Made for easier everyday shopping.")}</p>
                </div>
            </div>
        </footer>
    );
}
