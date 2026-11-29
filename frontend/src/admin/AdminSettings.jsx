import { Languages, Moon, Sun } from "lucide-react";
import { PageHeading, Panel } from "@/admin/AdminShared";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n";

export default function AdminSettings({
    language,
    setLanguage,
    theme,
    onToggleTheme,
}) {
    const isDark = theme === "dark";
    const ThemeIcon = isDark ? Sun : Moon;

    return (
        <div className="space-y-6 sm:space-y-8">
            <PageHeading
                title={t("Settings")}
                description={t(
                    "Manage how the admin workspace looks and how labels are displayed.",
                )}
            />

            <div className="grid min-w-0 gap-4 xl:grid-cols-2">
                <Panel
                    aria-labelledby="appearance-heading"
                    bodyClassName="p-5 sm:p-6"
                >
                    <div className="flex items-start gap-4">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                            <ThemeIcon aria-hidden="true" className="size-5" />
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                            <h2 id="appearance-heading" className="text-h4 font-semibold text-foreground">
                                {t("Appearance")}
                            </h2>
                            <p className="text-small leading-body text-muted-foreground">
                                {t("Choose a theme for the storefront and admin workspace.")}
                            </p>
                            <p className="text-small text-muted-foreground">
                                Use a comfortable theme for daily admin work.
                            </p>
                            <div className="pt-3">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="min-h-10 aria-pressed:border-cta aria-pressed:bg-accent-soft aria-pressed:text-cta"
                                    aria-pressed={isDark}
                                    onClick={onToggleTheme}
                                >
                                    <ThemeIcon aria-hidden="true" />
                                    {t(isDark ? "Switch to light mode" : "Switch to dark mode")}
                                </Button>
                            </div>
                        </div>
                    </div>
                </Panel>

                <Panel
                    aria-labelledby="language-heading"
                    bodyClassName="p-5 sm:p-6"
                >
                    <div className="flex items-start gap-4">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                            <Languages aria-hidden="true" className="size-5" />
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                            <h2 id="language-heading" className="text-h4 font-semibold text-foreground">
                                {t("Language")}
                            </h2>
                            <p className="text-small leading-body text-muted-foreground">
                                {t("Choose the language used across the app.")}
                            </p>
                            <p className="text-small text-muted-foreground">
                                Pick the language for labels across the workspace.
                            </p>
                            <div
                                className="flex flex-wrap gap-2 pt-3"
                                role="group"
                                aria-label={t("Language")}
                            >
                                {[
                                    { code: "en", label: t("English") },
                                    { code: "bn", label: t("Bengali") },
                                ].map(({ code, label }) => {
                                    const active = language === code;
                                    return (
                                        <Button
                                            key={code}
                                            type="button"
                                            variant={active ? "cta" : "outline"}
                                            aria-pressed={active}
                                            onClick={() => setLanguage(code)}
                                            className="min-h-10 min-w-24"
                                        >
                                            {label}
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </Panel>
            </div>
        </div>
    );
}
