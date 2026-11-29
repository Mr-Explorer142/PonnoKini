import { useEffect, useState } from "react";
import {
    ArrowDownWideNarrow,
    PackageOpen,
    SlidersHorizontal,
    X,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import ProductCard from "@/components/ProductCard";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import PageHeader from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import api from "@/api/axios";
import { t } from "@/i18n";

const SORT_OPTIONS = [
    { value: "latest", label: "Newest" },
    { value: "oldest", label: "Oldest" },
    { value: "price_asc", label: "Price: low to high" },
    { value: "price_desc", label: "Price: high to low" },
    { value: "best_selling", label: "Best selling" },
];

const FILTER_KEYS = ["search", "category_id", "min_price", "max_price", "sort"];
const APPLIED_FILTER_KEYS = ["search", "min_price", "max_price"];

function getPageItems(current, last) {
    const candidates = [
        ...new Set(
            [1, last, current - 1, current, current + 1].filter(
                (page) => page >= 1 && page <= last,
            ),
        ),
    ].sort((a, b) => a - b);

    return candidates.flatMap((page, index) => {
        if (index > 0 && page - candidates[index - 1] > 1) {
            return [`ellipsis-${page}`, page];
        }
        return [page];
    });
}

function CatalogFilters({
    searchParams,
    updateFilter,
    categories,
    onApply,
    onClear,
    onClose,
    showHeading = true,
}) {
    return (
        <form
            onSubmit={onApply}
            className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 shadow-soft"
        >
            {showHeading && (
                <div className="flex min-w-0 items-center justify-between gap-2">
                    <h2 className="text-h4 font-semibold text-foreground">
                        {t("Filters")}
                    </h2>
                    {onClose && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={t("Close filters")}
                            onClick={onClose}
                        >
                            <X aria-hidden="true" />
                        </Button>
                    )}
                </div>
            )}

            <label className="flex min-w-0 flex-col gap-2 text-small font-medium text-foreground">
                {t("Search")}
                <Input
                    type="search"
                    name="search"
                    defaultValue={searchParams.get("search") ?? ""}
                    placeholder={t("Search products")}
                    aria-label={t("Search products")}
                />
            </label>

            <div className="flex min-w-0 flex-col gap-2 text-small font-medium text-foreground">
                <span>{t("Category")}</span>
                <Select
                    value={searchParams.get("category_id") || "all"}
                    onValueChange={(value) =>
                        updateFilter(
                            "category_id",
                            value === "all" ? "" : String(value ?? ""),
                        )
                    }
                >
                    <SelectTrigger
                        aria-label={t("Category")}
                        className="w-full"
                    >
                        <SelectValue placeholder={t("All categories")} />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">
                            {t("All categories")}
                        </SelectItem>
                        {categories.map((category) => (
                            <SelectItem
                                key={category.id}
                                value={String(category.id)}
                            >
                                {t(category.name)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <label className="flex min-w-0 flex-col gap-2 text-small font-medium text-foreground">
                {t("Min price")}
                <Input
                    type="number"
                    min="0"
                    name="min_price"
                    defaultValue={searchParams.get("min_price") ?? ""}
                    placeholder="৳0"
                    aria-label={t("Min price")}
                />
            </label>
            <label className="flex min-w-0 flex-col gap-2 text-small font-medium text-foreground">
                {t("Max price")}
                <Input
                    type="number"
                    min="0"
                    name="max_price"
                    defaultValue={searchParams.get("max_price") ?? ""}
                    placeholder={t("Any")}
                    aria-label={t("Max price")}
                />
            </label>

            <div className="grid grid-cols-2 gap-2 pt-1">
                <Button
                    type="button"
                    variant="outline"
                    onClick={onClear}
                    className="h-10 w-full"
                >
                    {t("Clear all")}
                </Button>
                <Button type="submit" variant="cta" className="h-10 w-full">
                    <SlidersHorizontal aria-hidden="true" />
                    {t("Apply")}
                </Button>
            </div>
        </form>
    );
}

function ProductSkeleton() {
    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
            {Array.from({ length: 8 }, (_, index) => (
                <div
                    key={index}
                    className="min-w-0 space-y-3 rounded-2xl border border-border bg-card p-3"
                    aria-hidden="true"
                >
                    <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-10 w-full rounded-lg" />
                </div>
            ))}
        </div>
    );
}

export default function ProductCatalog() {
    const [searchParams, setSearchParams] = useSearchParams();
    const queryString = searchParams.toString();
    const filterKey = JSON.stringify([
        searchParams.get("search") ?? "",
        searchParams.get("min_price") ?? "",
        searchParams.get("max_price") ?? "",
    ]);
    const [result, setResult] = useState(null);
    const [categories, setCategories] = useState([]);
    const [categoryError, setCategoryError] = useState("");
    const [filtersOpen, setFiltersOpen] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        api.get("/categories", { signal: controller.signal })
            .then((response) => setCategories(response.data.data ?? []))
            .catch((requestError) => {
                if (controller.signal.aborted) return;
                console.error("Unable to load product categories:", requestError);
                setCategoryError(
                    "Categories could not be loaded. You can still browse all products.",
                );
            });

        return () => controller.abort();
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const params = new URLSearchParams(queryString);
        params.set("per_page", "20");

        api.get("/products", {
            params,
            signal: controller.signal,
        })
            .then((response) => {
                setResult({
                    queryString,
                    products: response.data.data ?? [],
                    meta: response.data.meta ?? null,
                    error: "",
                });
            })
            .catch((requestError) => {
                if (controller.signal.aborted) return;
                console.error("Unable to load product catalog:", requestError);
                setResult({
                    queryString,
                    products: [],
                    meta: null,
                    error: "We couldn't load products. Please try again in a moment.",
                });
            });

        return () => controller.abort();
    }, [queryString]);

    const updateFilter = (key, value) => {
        const nextParams = new URLSearchParams(searchParams);
        if (value) nextParams.set(key, value);
        else nextParams.delete(key);
        nextParams.delete("page");
        setSearchParams(nextParams);
    };

    const applyFilters = (event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        const nextParams = new URLSearchParams(searchParams);
        for (const key of APPLIED_FILTER_KEYS) {
            const value = String(formData.get(key) ?? "").trim();
            if (value) nextParams.set(key, value);
            else nextParams.delete(key);
        }
        nextParams.delete("page");
        setSearchParams(nextParams);
        setFiltersOpen(false);
    };

    const clearAll = () => {
        const nextParams = new URLSearchParams(searchParams);
        FILTER_KEYS.forEach((key) => nextParams.delete(key));
        nextParams.delete("page");
        setSearchParams(nextParams);
        setFiltersOpen(false);
    };

    const buildPageParams = (page) => {
        const nextParams = new URLSearchParams(searchParams);
        if (page > 1) nextParams.set("page", String(page));
        else nextParams.delete("page");
        return nextParams;
    };

    const changePage = (page) => {
        setSearchParams(buildPageParams(page));
        window.scrollTo({
            top: 0,
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                .matches
                ? "auto"
                : "smooth",
        });
    };

    const handlePageClick = (page) => (event) => {
        event.preventDefault();
        changePage(page);
    };

    const loading = !result || result.queryString !== queryString;
    const products = loading ? [] : result.products;
    const meta = loading ? null : result.meta;
    const error = loading ? "" : result.error;

    const activeFilters = [
        searchParams.get("search") && {
            key: "search",
            label: t("Search"),
            value: searchParams.get("search"),
        },
        searchParams.get("category_id") && {
            key: "category_id",
            label: t("Category"),
            value: t(
                categories.find(
                    (category) =>
                        String(category.id) === searchParams.get("category_id"),
                )?.name ?? searchParams.get("category_id"),
            ),
        },
        searchParams.get("min_price") && {
            key: "min_price",
            label: t("Min price"),
            value: searchParams.get("min_price"),
        },
        searchParams.get("max_price") && {
            key: "max_price",
            label: t("Max price"),
            value: searchParams.get("max_price"),
        },
        searchParams.get("sort") && {
            key: "sort",
            label: t("Sort"),
            value: t(
                SORT_OPTIONS.find(
                    (option) => option.value === searchParams.get("sort"),
                )?.label ?? searchParams.get("sort"),
            ),
        },
    ].filter(Boolean);

    const desktopFilters = (
        <CatalogFilters
            key={`desktop-${filterKey}`}
            searchParams={searchParams}
            updateFilter={updateFilter}
            categories={categories}
            onApply={applyFilters}
            onClear={clearAll}
        />
    );
    const mobileFilters = (
        <CatalogFilters
            key={`mobile-${filterKey}`}
            searchParams={searchParams}
            updateFilter={updateFilter}
            categories={categories}
            onApply={applyFilters}
            onClear={clearAll}
            onClose={() => setFiltersOpen(false)}
            showHeading={false}
        />
    );

    return (
        <div className="min-w-0 space-y-8 pb-10">
            <PageHeader
                eyebrow={t("PonnoKini collection")}
                title={t("Product catalog")}
                description={t("Browse our products and use the filters to find just what you’re looking for.")}
            />

            {categoryError && (
                <p
                    role="status"
                    className="rounded-xl border border-border bg-card p-3 text-small text-muted-foreground shadow-soft"
                >
                    {t(categoryError)}
                </p>
            )}

            <div className="grid min-w-0 gap-6 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-8">
                <aside className="hidden min-w-0 lg:block" aria-label={t("Filters")}>
                    {desktopFilters}
                </aside>

                <Sheet open={filtersOpen} onOpenChange={setFiltersOpen}>
                    <SheetContent
                        side="left"
                        showCloseButton={false}
                        className="w-[min(22rem,90vw)] max-w-none border-border bg-popover p-0 data-[side=left]:w-[min(22rem,90vw)] lg:hidden"
                    >
                        <SheetHeader className="flex-row items-start justify-between gap-3 border-b border-border p-4">
                            <div className="min-w-0 space-y-0.5">
                                <SheetTitle className="text-h4 text-foreground">
                                    {t("Filters")}
                                </SheetTitle>
                                <SheetDescription className="text-small">
                                    {t("Try adjusting your search or filters.")}
                                </SheetDescription>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                aria-label={t("Close filters")}
                                onClick={() => setFiltersOpen(false)}
                            >
                                <X aria-hidden="true" />
                            </Button>
                        </SheetHeader>
                        <div className="min-h-0 flex-1 overflow-y-auto p-4">
                            {mobileFilters}
                        </div>
                    </SheetContent>
                </Sheet>

                <section aria-label={t("Products")} className="min-w-0">
                    <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-3">
                        <p
                            className="min-w-0 text-small text-muted-foreground"
                            aria-live="polite"
                        >
                            {meta
                                ? t(":count products", { count: meta.total })
                                : t("Browse our products")}
                        </p>
                        <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                aria-label={t("Filters")}
                                className="min-h-10 lg:hidden"
                                onClick={() => setFiltersOpen(true)}
                            >
                                <SlidersHorizontal aria-hidden="true" />
                                {t("Filters")}
                            </Button>
                            <div className="flex min-w-0 items-center gap-2 text-small text-foreground">
                                <ArrowDownWideNarrow
                                    aria-hidden="true"
                                    className="size-4 shrink-0"
                                />
                                <span className="hidden whitespace-nowrap sm:inline">
                                    {t("Sort")}
                                </span>
                                <Select
                                    value={searchParams.get("sort") ?? "latest"}
                                    onValueChange={(value) =>
                                        updateFilter("sort", String(value ?? "latest"))
                                    }
                                >
                                    <SelectTrigger
                                        aria-label={t("Sort by")}
                                        className="w-[9.5rem] sm:w-44"
                                    >
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent align="end">
                                        {SORT_OPTIONS.map((option) => (
                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {t(option.label)}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    </div>

                    {activeFilters.length > 0 && (
                        <div className="mb-4 flex min-w-0 flex-wrap items-center gap-2">
                            {activeFilters.map(({ key, label, value }) => (
                                <Badge
                                    key={key}
                                    variant="cta"
                                    className="h-8 max-w-full gap-1.5 rounded-full px-3 text-small font-medium"
                                >
                                    <span className="min-w-0 truncate">
                                        <span className="opacity-80">{label}:</span>{" "}
                                        <span className="font-semibold">{value}</span>
                                    </span>
                                    <button
                                        type="button"
                                        aria-label={t("Remove :filter filter", {
                                            filter: label,
                                        })}
                                        onClick={() => updateFilter(key, "")}
                                        className="-my-2 -mr-2 grid size-10 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta"
                                    >
                                        <X className="size-3" aria-hidden="true" />
                                    </button>
                                </Badge>
                            ))}
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={clearAll}
                                className="min-h-10 text-cta hover:text-cta-hover"
                            >
                                <X aria-hidden="true" />
                                {t("Clear all")}
                            </Button>
                        </div>
                    )}

                    {loading ? (
                        <ProductSkeleton />
                    ) : error ? (
                        <ErrorState
                            title={t("Something went wrong. Please try again.")}
                            description={t(error)}
                            className="py-10"
                        />
                    ) : products.length ? (
                        <>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                                {products.map((product) => (
                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />
                                ))}
                            </div>
                            {meta?.last_page > 1 && (
                                <Pagination
                                    aria-label={t("Catalog pages")}
                                    className="mt-8"
                                >
                                    <PaginationContent className="flex-wrap gap-1">
                                        <PaginationItem>
                                            <PaginationPrevious
                                                href={`?${buildPageParams(meta.current_page - 1).toString()}`}
                                                onClick={handlePageClick(
                                                    meta.current_page - 1,
                                                )}
                                                text={t("Previous")}
                                                aria-label={t("Previous")}
                                                aria-disabled={
                                                    meta.current_page <= 1 || undefined
                                                }
                                                tabIndex={
                                                    meta.current_page <= 1 ? -1 : undefined
                                                }
                                                className={
                                                    meta.current_page <= 1
                                                        ? "pointer-events-none opacity-50"
                                                        : undefined
                                                }
                                            />
                                        </PaginationItem>
                                        {getPageItems(
                                            meta.current_page,
                                            meta.last_page,
                                        ).map((item) =>
                                            typeof item === "string" ? (
                                                <PaginationItem
                                                    key={item}
                                                    className="hidden sm:block"
                                                >
                                                    <PaginationEllipsis />
                                                </PaginationItem>
                                            ) : (
                                                <PaginationItem
                                                    key={`page-${item}`}
                                                    className="hidden sm:block"
                                                >
                                                    <PaginationLink
                                                        href={`?${buildPageParams(item).toString()}`}
                                                        onClick={handlePageClick(item)}
                                                        isActive={
                                                            item === meta.current_page
                                                        }
                                                        aria-label={t("Page :current of :total", {
                                                            current: item,
                                                            total: meta.last_page,
                                                        })}
                                                        className="min-w-10 border-cta bg-cta text-cta-foreground hover:bg-cta-hover hover:text-cta-foreground aria-[current=page]:border-cta aria-[current=page]:bg-cta aria-[current=page]:text-cta-foreground"
                                                    >
                                                        {item}
                                                    </PaginationLink>
                                                </PaginationItem>
                                            ),
                                        )}
                                        <PaginationItem>
                                            <PaginationNext
                                                href={`?${buildPageParams(meta.current_page + 1).toString()}`}
                                                onClick={handlePageClick(
                                                    meta.current_page + 1,
                                                )}
                                                text={t("Next")}
                                                aria-label={t("Next")}
                                                aria-disabled={
                                                    meta.current_page >= meta.last_page ||
                                                    undefined
                                                }
                                                tabIndex={
                                                    meta.current_page >= meta.last_page
                                                        ? -1
                                                        : undefined
                                                }
                                                className={
                                                    meta.current_page >= meta.last_page
                                                        ? "pointer-events-none opacity-50"
                                                        : undefined
                                                }
                                            />
                                        </PaginationItem>
                                        <li className="px-2 text-small text-muted-foreground sm:hidden">
                                            {t("Page :current of :total", {
                                                current: meta.current_page,
                                                total: meta.last_page,
                                            })}
                                        </li>
                                    </PaginationContent>
                                </Pagination>
                            )}
                        </>
                    ) : (
                        <EmptyState
                            icon={PackageOpen}
                            title={t("No products found")}
                            description={t("Try adjusting your search or filters.")}
                            action={
                                <Button variant="outline" onClick={clearAll}>
                                    {t("Browse catalog")}
                                </Button>
                            }
                        />
                    )}
                </section>
            </div>
        </div>
    );
}
