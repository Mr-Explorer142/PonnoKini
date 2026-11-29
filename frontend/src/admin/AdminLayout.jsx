import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import {
    Bell,
    Boxes,
    CreditCard,
    LayoutDashboard,
    LogOut,
    Menu,
    MessageCircleQuestion,
    Package,
    Settings,
    ShoppingCart,
    Users,
} from "lucide-react";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "cn";
import Logo from "@/components/Logo";
import { useAuthStore } from "@/store/useAuthStore";
import api from "@/api/axios";
import { playNotificationSound } from "@/lib/notificationSound";

const navigationGroups = [
    {
        label: "Overview",
        items: [
            { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
            { to: "/admin/products", label: "Products", icon: Package },
            { to: "/admin/categories", label: "Categories", icon: Boxes },
            { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
            { to: "/admin/payments", label: "Payments", icon: CreditCard },
            { to: "/admin/questions", label: "Questions", icon: MessageCircleQuestion },
            { to: "/admin/users", label: "Users", icon: Users },
        ],
    },
    {
        label: "Updates",
        items: [
            { to: "/admin/notifications", label: "Notifications", icon: Bell },
        ],
    },
];

const routeLabels = {
    "/admin": "Overview",
    "/admin/products": "Products",
    "/admin/categories": "Categories",
    "/admin/orders": "Orders",
    "/admin/payments": "Payments",
    "/admin/questions": "Questions",
    "/admin/users": "Users",
    "/admin/notifications": "Notifications",
    "/admin/settings": "Settings",
};

function getInitials(name) {
    return (
        name
            ?.split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join("") || "A"
    );
}

function getCurrentRoute(pathname) {
    if (routeLabels[pathname]) return { label: routeLabels[pathname], to: pathname };
    const match = Object.keys(routeLabels)
        .filter((path) => path !== "/admin" && pathname.startsWith(`${path}/`))
        .sort((a, b) => b.length - a.length)[0];
    return match ? { label: routeLabels[match], to: match } : { label: "Overview", to: "/admin" };
}

export default function AdminLayout() {
    const user = useAuthStore((state) => state.user);
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [unreadNotifications, setUnreadNotifications] = useState(0);
    const [notificationError, setNotificationError] = useState("");
    const knownNotificationIds = useRef(new Set());
    const hasLoadedNotifications = useRef(false);

    useEffect(() => {
        let active = true;
        const loadUnreadCount = async () => {
            try {
                const response = await api.get("/notifications");
                if (active) {
                    const notifications = response.data.notifications ?? [];
                    const hasNewUnread =
                        hasLoadedNotifications.current &&
                        notifications.some(
                            (notification) =>
                                !notification.read_at &&
                                !knownNotificationIds.current.has(
                                    notification.id,
                                ),
                        );

                    if (
                        hasNewUnread &&
                        localStorage.getItem(
                            "ponno-kini-notification-sound",
                        ) !== "off"
                    ) {
                        void playNotificationSound();
                    }

                    notifications.forEach((notification) =>
                        knownNotificationIds.current.add(notification.id),
                    );
                    hasLoadedNotifications.current = true;
                    setUnreadNotifications(response.data.unread_count ?? 0);
                    setNotificationError("");
                }
            } catch (requestError) {
                if (active) {
                    setNotificationError(
                        requestError.response?.data?.message ||
                            "Notification count could not be loaded.",
                    );
                }
            }
        };

        const initialLoad = window.setTimeout(() => void loadUnreadCount(), 0);
        const interval = window.setInterval(
            () => void loadUnreadCount(),
            30000,
        );
        return () => {
            active = false;
            window.clearTimeout(initialLoad);
            window.clearInterval(interval);
        };
    }, []);

    const handleLogout = async () => {
        setMobileNavOpen(false);
        await logout();
        navigate("/login");
    };

    const currentRoute = getCurrentRoute(location.pathname);
    const navLinkClass = ({ isActive }) =>
        cn(
            "flex min-h-10 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-[background-color,color,box-shadow] duration-200 motion-reduce:transition-none",
            isActive
                ? "bg-cta text-cta-foreground shadow-soft"
                : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground",
        );

    const renderNavGroups = (onNavigate) => (
        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
            {navigationGroups.map((group) => (
                <section key={group.label} className="space-y-1">
                    <h2 className="px-3 text-xs font-semibold uppercase tracking-wide text-sidebar-foreground/60">
                        {group.label}
                    </h2>
                    <nav aria-label={`Admin ${group.label.toLowerCase()}`} className="space-y-1">
                        {group.items.map(({ to, label, icon: Icon, end }) => {
                            const isNotifications = to === "/admin/notifications";
                            return (
                                <NavLink
                                    key={to}
                                    to={to}
                                    end={end}
                                    onClick={onNavigate}
                                    aria-label={
                                        isNotifications
                                            ? `${label}, ${unreadNotifications} unread`
                                            : undefined
                                    }
                                    className={navLinkClass}
                                >
                                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                                    <span className="min-w-0 flex-1 truncate">{label}</span>
                                    {isNotifications && unreadNotifications > 0 && (
                                        <span className="flex min-w-5 items-center justify-center rounded-full bg-background/15 px-1.5 py-0.5 text-[10px] font-semibold leading-none text-current">
                                            {unreadNotifications > 99 ? "99+" : unreadNotifications}
                                        </span>
                                    )}
                                </NavLink>
                            );
                        })}
                    </nav>
                </section>
            ))}
            {notificationError && (
                <p role="alert" className="px-3 text-xs text-destructive">
                    {notificationError}
                </p>
            )}
        </div>
    );

    const renderUserFooter = (mobile) => (
        <div className={cn("border-t border-sidebar-border px-4 py-4", mobile ? "mt-auto" : "hidden lg:block")}>
            <div className="flex min-w-0 items-center gap-3">
                <Avatar className="size-9 shrink-0">
                    <AvatarImage src={user?.avatar ?? undefined} alt={user?.name ?? "Admin"} />
                    <AvatarFallback className="bg-sidebar-accent text-xs font-semibold text-sidebar-foreground">
                        {getInitials(user?.name)}
                    </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-sidebar-foreground">{user?.name}</p>
                    <p className="truncate text-xs text-sidebar-foreground/70">{user?.email}</p>
                </div>
            </div>
            <div className="mt-3 flex items-center justify-between gap-2">
                <NavLink
                    to="/admin/settings"
                    onClick={mobile ? () => setMobileNavOpen(false) : undefined}
                    className={({ isActive }) =>
                        cn(
                            "inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 motion-reduce:transition-none",
                            isActive
                                ? "bg-cta/15 text-accent"
                                : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                        )
                    }
                >
                    <Settings className="size-4 shrink-0" aria-hidden="true" />
                    Settings
                </NavLink>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="min-h-10 text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                >
                    <LogOut className="size-4" aria-hidden="true" />
                    Sign out
                </Button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-muted/40 lg:flex">
            <aside className="hidden border-r border-sidebar-border bg-sidebar text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
                <div className="border-b border-sidebar-border px-5 py-5">
                    <Logo className="h-8 w-auto" inverse />
                    <p className="mt-3 text-sm font-semibold tracking-tight text-sidebar-foreground">
                        Admin workspace
                    </p>
                    <p className="mt-1 text-xs text-sidebar-foreground/65">
                        Manage catalog, orders, and customers.
                    </p>
                </div>
                {renderNavGroups()}
                {renderUserFooter(false)}
            </aside>

            <div className="min-w-0 flex-1">
                <header className="sticky top-0 z-sticky border-b border-border bg-background lg:hidden">
                    <div className="mx-auto flex min-h-16 w-full max-w-shell items-center gap-3 px-4 sm:px-6">
                        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
                            <SheetTrigger
                                render={
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon-sm"
                                        aria-label="Open navigation menu"
                                        className="size-10 shrink-0 border-sidebar-border/30 bg-sidebar text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground"
                                    />
                                }
                            >
                                <Menu className="size-5" aria-hidden="true" />
                            </SheetTrigger>
                            <SheetContent
                                side="left"
                                showCloseButton
                                className="w-[min(20rem,calc(100vw-2rem))] gap-0 border-sidebar-border bg-sidebar p-0 text-sidebar-foreground"
                            >
                                <SheetHeader className="border-b border-sidebar-border px-5 py-5 pr-14">
                                    <Logo className="h-8 w-auto" inverse />
                                    <SheetTitle className="mt-3 text-sidebar-foreground">Admin workspace</SheetTitle>
                                    <p className="text-xs text-sidebar-foreground/65">
                                        Manage catalog, orders, and customers.
                                    </p>
                                </SheetHeader>
                                {renderNavGroups(() => setMobileNavOpen(false))}
                                {renderUserFooter(true)}
                            </SheetContent>
                        </Sheet>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-foreground">Admin workspace</p>
                            <p className="truncate text-xs text-muted-foreground">{currentRoute.label}</p>
                        </div>
                        {unreadNotifications > 0 && (
                            <NavLink
                                to="/admin/notifications"
                                aria-label={`Notifications, ${unreadNotifications} unread`}
                                className="inline-flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-border bg-card px-2 text-sm font-medium text-foreground transition-colors duration-200 hover:bg-muted motion-reduce:transition-none"
                            >
                                <Bell className="size-4" aria-hidden="true" />
                                <span className="sr-only">Notifications</span>
                                <span className="ml-1 text-xs font-semibold text-cta">
                                    {unreadNotifications > 99 ? "99+" : unreadNotifications}
                                </span>
                            </NavLink>
                        )}
                    </div>
                </header>

                <main className="mx-auto w-full max-w-shell p-4 sm:p-6 lg:p-8">
                    {currentRoute.to !== "/admin" && (
                        <Breadcrumb className="mb-4 sm:mb-5">
                            <BreadcrumbList className="text-small">
                                <BreadcrumbItem>
                                    <NavLink
                                        to="/admin"
                                        className="inline-flex min-h-10 items-center transition-colors duration-200 hover:text-foreground motion-reduce:transition-none"
                                    >
                                        Admin
                                    </NavLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator />
                                <BreadcrumbItem>
                                    <BreadcrumbPage className="max-w-[14rem] truncate sm:max-w-none">
                                        {currentRoute.label}
                                    </BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    )}
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
