import { useCallback, useEffect, useRef, useState } from "react";
import { Bell, Volume2, VolumeX, X } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import api from "@/api/axios";
import { t } from "@/i18n";
import { playNotificationSound } from "@/lib/notificationSound";
import { useAuthStore } from "@/store/useAuthStore";

export default function NotificationBell() {
    const token = useAuthStore((state) => state.token);
    if (!token) return null;

    return <NotificationBellContent key={token} />;
}

function NotificationBellContent() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [open, setOpen] = useState(false);
    const [error, setError] = useState("");
    const [soundEnabled, setSoundEnabled] = useState(
        () => localStorage.getItem("ponno-kini-notification-sound") !== "off",
    );
    const knownNotificationIds = useRef(new Set());
    const soundEnabledRef = useRef(soundEnabled);

    useEffect(() => {
        soundEnabledRef.current = soundEnabled;
    }, [soundEnabled]);

    const loadNotifications = useCallback(async (playSound = false) => {
        try {
            const response = await api.get("/notifications");
            const nextNotifications = response.data.notifications ?? [];
            const hasNewUnread = nextNotifications.some(
                (notification) =>
                    !notification.read_at &&
                    !knownNotificationIds.current.has(notification.id),
            );

            if (playSound && hasNewUnread && soundEnabledRef.current) {
                void playNotificationSound();
            }

            nextNotifications.forEach((notification) =>
                knownNotificationIds.current.add(notification.id),
            );
            setNotifications(nextNotifications);
            setUnreadCount(response.data.unread_count ?? 0);
            setError("");
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    t("Could not load notifications. Please try again."),
            );
        }
    }, []);

    useEffect(() => {
        let initialLoad = true;
        const poll = () => {
            void loadNotifications(!initialLoad);
            initialLoad = false;
        };

        poll();
        const interval = window.setInterval(poll, 30000);
        return () => window.clearInterval(interval);
    }, [loadNotifications]);

    const markAsRead = async (id) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications((current) =>
                current.map((notification) =>
                    notification.id === id
                        ? { ...notification, read_at: new Date().toISOString() }
                        : notification,
                ),
            );
            setUnreadCount((count) => Math.max(0, count - 1));
            setError("");
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    t("Could not update this notification. Please try again."),
            );
        }
    };

    const markAllAsRead = async () => {
        try {
            await api.post("/notifications/read-all");
            setNotifications((current) =>
                current.map((notification) => ({
                    ...notification,
                    read_at: notification.read_at ?? new Date().toISOString(),
                })),
            );
            setUnreadCount(0);
            setError("");
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    t("Could not update notifications. Please try again."),
            );
        }
    };

    const toggleSound = async () => {
        if (soundEnabled) {
            localStorage.setItem("ponno-kini-notification-sound", "off");
            setSoundEnabled(false);
            return;
        }

        if (!(await playNotificationSound())) {
            setError(t("Notification sound is unavailable in this browser."));
            return;
        }

        localStorage.setItem("ponno-kini-notification-sound", "on");
        setSoundEnabled(true);
        setError("");
    };

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger
                render={
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="hover:bg-sidebar-accent hover:text-sidebar-foreground"
                    />
                }
                aria-label={t("Notifications, :count unread", {
                    count: unreadCount,
                })}
            >
                <span className="relative flex size-full items-center justify-center">
                    <Bell aria-hidden="true" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-2 -right-3 flex size-5 min-w-5 items-center justify-center rounded-full bg-cta px-1 text-[10px] text-cta-foreground">
                            {unreadCount > 99 ? "99+" : unreadCount}
                        </span>
                    )}
                </span>
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                sideOffset={8}
                aria-label={t("Notifications")}
                className="max-h-[min(36rem,calc(100dvh-5rem))] w-[min(24rem,calc(100vw-1rem))] overflow-hidden p-0"
            >
                <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-3 py-2 sm:px-4 sm:py-3">
                    <p className="min-w-0 truncate text-small font-semibold text-foreground">
                        {t("Notifications")}
                    </p>
                    <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                        <DropdownMenuCheckboxItem
                            checked={soundEnabled}
                            onCheckedChange={() => void toggleSound()}
                            closeOnClick={false}
                            title={t(
                                soundEnabled
                                    ? "Disable notification sound"
                                    : "Enable notification sound",
                            )}
                            className="min-h-10 w-10 shrink-0 justify-center px-0 [&_[data-slot=dropdown-menu-checkbox-item-indicator]]:hidden"
                        >
                            <span className="sr-only">
                                {t(
                                    soundEnabled
                                        ? "Disable notification sound"
                                        : "Enable notification sound",
                                )}
                            </span>
                            {soundEnabled ? (
                                <Volume2 aria-hidden="true" />
                            ) : (
                                <VolumeX aria-hidden="true" />
                            )}
                        </DropdownMenuCheckboxItem>
                        {unreadCount > 0 && (
                            <DropdownMenuItem
                                closeOnClick={false}
                                className="min-h-10 px-2 text-small font-medium text-cta"
                                onClick={() => void markAllAsRead()}
                            >
                                {t("Mark all as read")}
                            </DropdownMenuItem>
                        )}
                    </div>
                </div>

                {error && (
                    <p role="alert" className="shrink-0 px-4 py-3 text-small text-destructive">
                        {error}
                    </p>
                )}

                <div className="min-h-0 max-h-80 flex-1 overflow-y-auto overscroll-contain">
                    {notifications.length === 0 ? (
                        <p className="px-4 py-8 text-center text-small text-muted-foreground">
                            {t("You have no notifications.")}
                        </p>
                    ) : (
                        notifications.map((notification) => {
                            const markRead = () => {
                                if (!notification.read_at) {
                                    void markAsRead(notification.id);
                                }
                            };

                            return (
                                <DropdownMenuGroup
                                    key={notification.id}
                                    className={`border-b border-border last:border-b-0 ${
                                        notification.read_at ? "" : "bg-accent-soft"
                                    }`}
                                >
                                    <DropdownMenuItem
                                        render={
                                            <Link
                                                to={notification.data.url || "/orders"}
                                            />
                                        }
                                        className="min-h-14 flex-col items-start gap-1 rounded-none px-4 py-3"
                                        onClick={() => {
                                            setOpen(false);
                                            markRead();
                                        }}
                                    >
                                        <span className="flex w-full min-w-0 items-start gap-2">
                                            {!notification.read_at && (
                                                <span
                                                    aria-label={t("Unread")}
                                                    className="mt-1.5 size-2 shrink-0 rounded-full bg-cta"
                                                />
                                            )}
                                            <span className="min-w-0 flex-1">
                                                <span className="block line-clamp-2 text-small">
                                                    {notification.data.message}
                                                </span>
                                                <time className="mt-1 block text-caption text-muted-foreground">
                                                    {new Date(
                                                        notification.created_at,
                                                    ).toLocaleString()}
                                                </time>
                                            </span>
                                        </span>
                                    </DropdownMenuItem>
                                    {notification.data.order_id && (
                                        <DropdownMenuItem
                                            render={
                                                <Link
                                                    to={`/orders/${notification.data.order_id}/track`}
                                                />
                                            }
                                            className="min-h-10 flex-col items-start rounded-none px-4 py-2 text-small font-medium text-cta hover:text-cta-hover"
                                            onClick={() => {
                                                setOpen(false);
                                                markRead();
                                            }}
                                        >
                                            {t("Track your order")}
                                        </DropdownMenuItem>
                                    )}
                                </DropdownMenuGroup>
                            );
                        })
                    )}
                </div>

                <DropdownMenuItem
                    className="min-h-10 shrink-0 justify-center rounded-none border-t border-border text-small text-muted-foreground"
                    onClick={() => setOpen(false)}
                >
                    <X aria-hidden="true" />
                    {t("Close notifications")}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
