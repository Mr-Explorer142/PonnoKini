import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
    LogOut,
    LayoutDashboard,
    Menu,
    Moon,
    Search,
    ShoppingBag,
    ShoppingCart,
    Sun,
    X,
} from "lucide-react";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import NotificationBell from "@/components/NotificationBell";
import Logo from "@/components/Logo";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";
import { t } from "@/i18n";

function ThemeToggle({ theme, onToggleTheme }) {
    const isDark = theme === "dark";
    const Icon = isDark ? Sun : Moon;
    const label = t(isDark ? "Switch to light mode" : "Switch to dark mode");

    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={label}
            aria-pressed={isDark}
            title={label}
            onClick={onToggleTheme}
            className="hover:bg-sidebar-accent hover:text-sidebar-foreground aria-pressed:text-accent"
        >
            <Icon aria-hidden="true" />
        </Button>
    );
}

function CatalogSearch({ search, onSubmit }) {
    const [query, setQuery] = useState(search);

    return (
        <form
            role="search"
            aria-label={t("Search products")}
            onSubmit={(event) => onSubmit(event, query)}
            className="order-3 w-full min-w-0 lg:order-none lg:mx-4 lg:max-w-lg lg:flex-1"
        >
            <label className="sr-only" htmlFor="catalog-search">
                {t("Search products")}
            </label>
            <span className="relative block min-w-0">
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-sidebar-foreground/60"
                />
                <Input
                    id="catalog-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder={t("Search products")}
                    className="min-w-0 pl-10 pr-12"
                />
                <Button
                    type="submit"
                    variant="ghost"
                    size="icon"
                    aria-label={t("Search")}
                    className="absolute top-1 right-1"
                >
                    <Search aria-hidden="true" />
                </Button>
            </span>
        </form>
    );
}

function CartBadge({ count }) {
    if (count <= 0) return null;

    return (
        <span className="absolute -top-2 -right-3 flex size-5 min-w-5 items-center justify-center rounded-full bg-cta px-1 text-[10px] text-cta-foreground">
            {count > 99 ? "99+" : count}
        </span>
    );
}

function getInitials(name) {
    return (
        name
            ?.split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("") || "U"
    );
}

function AccountAvatar({ user, dark = false }) {
    return (
        <Avatar className="size-7 shrink-0">
            <AvatarImage src={user?.avatar ?? undefined} alt={user?.name ?? t("Profile")} />
            <AvatarFallback
                className={
                    dark
                        ? "bg-sidebar-accent text-xs font-semibold text-sidebar-foreground"
                        : "bg-secondary text-xs font-semibold text-secondary-foreground"
                }
            >
                {getInitials(user?.name)}
            </AvatarFallback>
        </Avatar>
    );
}

export default function Navbar({ theme, onToggleTheme }) {
    const { isAuthenticated, user, logout } = useAuthStore();
    const isAdmin = user?.roles?.some((role) =>
        typeof role === "string" ? role === "admin" : role?.name === "admin",
    );
    const cartCount = useCartStore((state) =>
        state.items.reduce((total, item) => total + item.quantity, 0),
    );
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams, setSearchParams] = useSearchParams();
    const catalogSearch = location.pathname === "/products";
    const catalogQuery = searchParams.get("search") ?? "";
    const isCatalogPage =
        location.pathname === "/products" || location.pathname.startsWith("/products/");
    const isLoginPage = location.pathname === "/login";
    const isRegisterPage = location.pathname === "/register";
    const [menuOpen, setMenuOpen] = useState(false);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);

    const openMobileMenu = () => {
        setAccountMenuOpen(false);
        setMenuOpen(true);
    };

    const closeMenus = () => {
        setMenuOpen(false);
        setAccountMenuOpen(false);
    };

    const handleMenuOpenChange = (open) => {
        if (open) openMobileMenu();
        else closeMenus();
    };

    const submitCatalogSearch = (event, query) => {
        event.preventDefault();
        const nextParams = new URLSearchParams(searchParams);
        const trimmedQuery = query.trim();
        if (trimmedQuery) nextParams.set("search", trimmedQuery);
        else nextParams.delete("search");
        nextParams.delete("page");
        setSearchParams(nextParams);
    };

    const handleLogout = async () => {
        await logout();
        closeMenus();
        navigate("/login");
    };

    return (
        <Sheet open={menuOpen} onOpenChange={handleMenuOpenChange}>
            <header className="sticky top-0 z-sticky border-b border-sidebar-border bg-sidebar text-sidebar-foreground">
                <div className="mx-auto flex w-full max-w-shell flex-wrap items-center gap-x-2 gap-y-3 px-4 py-3 sm:px-6 lg:flex-nowrap lg:gap-x-3 lg:px-8">
                    <Link to="/" className="inline-flex min-h-10 min-w-0 items-center">
                        <Logo className="h-9 w-auto max-w-full" inverse />
                    </Link>

                    {catalogSearch && (
                        <CatalogSearch
                            key={catalogQuery}
                            search={catalogQuery}
                            onSubmit={submitCatalogSearch}
                        />
                    )}

                    <nav className="ml-auto hidden items-center gap-1 lg:flex">
                        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
                        <Button
                            asChild
                            variant="ghost"
                            className="min-w-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                        >
                            <Link
                                to="/cart"
                                className="inline-flex items-center gap-2"
                                aria-label={t("Cart, :count items", {
                                    count: cartCount,
                                })}
                            >
                                <span className="relative flex shrink-0 items-center justify-center">
                                    <ShoppingCart aria-hidden="true" />
                                    <CartBadge count={cartCount} />
                                </span>
                                <span className="truncate">{t("Cart")}</span>
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="ghost"
                            className="min-w-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                        >
                            <Link to="/products" className="inline-flex items-center gap-2">
                                <ShoppingBag aria-hidden="true" />
                                <span className="truncate">{t("Catalog")}</span>
                            </Link>
                        </Button>
                        {isAdmin && (
                            <Link
                                to="/admin"
                                className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-small font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                            >
                                <LayoutDashboard aria-hidden="true" />
                                <span className="truncate">{t("Admin")}</span>
                            </Link>
                        )}

                        {isAuthenticated ? (
                            <>
                                <NotificationBell />
                                <DropdownMenu
                                    open={accountMenuOpen}
                                    onOpenChange={setAccountMenuOpen}
                                >
                                    <DropdownMenuTrigger
                                        render={
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                className="max-w-40 min-w-0 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                                            />
                                        }
                                        aria-haspopup="menu"
                                    >
                                        <AccountAvatar user={user} dark />
                                        <span className="truncate">
                                            {user?.name ?? t("Profile")}
                                        </span>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-44">
                                        <DropdownMenuItem
                                            render={<Link to="/profile" />}
                                            className="min-h-10"
                                            onClick={() => setAccountMenuOpen(false)}
                                        >
                                            {t("Profile")}
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                            render={<Link to="/orders" />}
                                            className="min-h-10"
                                            onClick={() => setAccountMenuOpen(false)}
                                        >
                                            {t("Orders")}
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <Button
                                    className="cursor-pointer"
                                    variant="outline"
                                    onClick={handleLogout}
                                >
                                    <LogOut aria-hidden="true" />
                                    {t("Logout")}
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button
                                    asChild
                                    variant="ghost"
                                    className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                                >
                                    <Link to="/login">{t("Log in")}</Link>
                                </Button>
                                <Button asChild variant="cta">
                                    <Link to="/register">{t("Sign Up")}</Link>
                                </Button>
                            </>
                        )}
                    </nav>

                    <div className="ml-auto flex min-w-0 items-center gap-1 lg:hidden">
                        <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
                        <Button
                            asChild
                            variant="ghost"
                            size="icon"
                            className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                        >
                            <Link
                                to="/cart"
                                aria-label={t("Cart, :count items", {
                                    count: cartCount,
                                })}
                            >
                                <span className="relative flex size-full items-center justify-center">
                                    <ShoppingCart aria-hidden="true" />
                                    <CartBadge count={cartCount} />
                                </span>
                            </Link>
                        </Button>
                        {isAuthenticated && <NotificationBell />}
                        <SheetTrigger
                            render={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                                    aria-controls="mobile-navigation"
                                />
                            }
                            aria-label={t("Open navigation menu")}
                            aria-expanded={menuOpen}
                        >
                            <Menu aria-hidden="true" />
                        </SheetTrigger>
                    </div>
                </div>

                <SheetContent
                    side="right"
                    showCloseButton={false}
                    id="mobile-navigation"
                    className="w-[min(20rem,85vw)] max-w-none border-l border-border bg-background p-0 sm:max-w-none"
                >
                    <SheetTitle className="sr-only">{t("Navigation menu")}</SheetTitle>
                    <div className="flex min-w-0 flex-1 flex-col gap-4 overflow-y-auto p-5">
                        <div className="flex min-w-0 items-center justify-between gap-2 border-b border-border pb-4">
                            <Link
                                to="/"
                                className="inline-flex min-w-0 items-center"
                                onClick={closeMenus}
                            >
                                <Logo className="h-8 w-auto max-w-full" />
                            </Link>
                            <SheetClose
                                render={
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label={t("Close navigation menu")}
                                    />
                                }
                            >
                                <X aria-hidden="true" />
                            </SheetClose>
                        </div>

                        <nav
                            aria-label={t("Navigation menu")}
                            className="flex min-w-0 flex-col items-stretch gap-2"
                        >
                            <Button
                                asChild
                                variant={isCatalogPage ? "cta" : "ghost"}
                                className="min-w-0 justify-start"
                            >
                                <Link
                                    to="/products"
                                    className="inline-flex items-center gap-2"
                                    onClick={closeMenus}
                                >
                                    <ShoppingBag aria-hidden="true" />
                                    <span className="truncate">{t("Catalog")}</span>
                                </Link>
                            </Button>

                            {isAdmin && (
                                <Link
                                    to="/admin"
                                    className="inline-flex min-h-10 items-center gap-2 rounded-lg px-2.5 text-small font-medium text-foreground hover:bg-muted hover:text-cta"
                                    onClick={closeMenus}
                                >
                                    <LayoutDashboard aria-hidden="true" />
                                    <span className="truncate">{t("Admin")}</span>
                                </Link>
                            )}

                            {isAuthenticated ? (
                                <>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="max-w-full min-w-0 justify-start"
                                        aria-expanded={accountMenuOpen}
                                        aria-haspopup="menu"
                                        onClick={() =>
                                            setAccountMenuOpen((open) => !open)
                                        }
                                    >
                                        <AccountAvatar user={user} />
                                        <span className="truncate">
                                            {user?.name ?? t("Profile")}
                                        </span>
                                    </Button>
                                    {accountMenuOpen && (
                                        <div
                                            role="menu"
                                            aria-label={t("Account options")}
                                            className="ml-4 flex min-w-0 flex-col border-l border-border pl-3"
                                        >
                                            <Link
                                                role="menuitem"
                                                to="/profile"
                                                className="inline-flex min-h-10 items-center rounded-md px-3 text-small hover:bg-muted"
                                                onClick={closeMenus}
                                            >
                                                {t("Profile")}
                                            </Link>
                                            <Link
                                                role="menuitem"
                                                to="/orders"
                                                className="inline-flex min-h-10 items-center rounded-md px-3 text-small hover:bg-muted"
                                                onClick={closeMenus}
                                            >
                                                {t("Orders")}
                                            </Link>
                                        </div>
                                    )}
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="min-w-0 justify-start"
                                        onClick={handleLogout}
                                    >
                                        <LogOut aria-hidden="true" />
                                        {t("Logout")}
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <Button
                                        asChild
                                        variant={isLoginPage ? "cta" : "ghost"}
                                        className="min-w-0 justify-start"
                                    >
                                        <Link
                                            to="/login"
                                            onClick={closeMenus}
                                        >
                                            {t("Log in")}
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant={isRegisterPage ? "cta" : "ghost"}
                                        className="min-w-0 justify-start"
                                    >
                                        <Link
                                            to="/register"
                                            onClick={closeMenus}
                                        >
                                            {t("Sign Up")}
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </nav>
                    </div>
                </SheetContent>
            </header>
        </Sheet>
    );
}
