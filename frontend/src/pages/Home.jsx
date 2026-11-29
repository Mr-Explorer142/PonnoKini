import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    BookOpen,
    Check,
    ChevronLeft,
    ChevronRight,
    Cpu,
    Dumbbell,
    HeartHandshake,
    House,
    PackageOpen,
    RefreshCw,
    ShieldCheck,
    Sparkles,
    Star,
    Truck,
} from "lucide-react";
import api from "@/api/axios";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import Section from "@/components/Section";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import ProductCard from "@/components/ProductCard";
import { t } from "@/i18n";

const CATEGORY_HERO_IMAGES = {
    electronics:
        "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1600&q=85",
    "home-kitchen":
        "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=1600&q=85",
    "beauty-personal-care":
        "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1600&q=85",
    "books-stationery":
        "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1600&q=85",
    "sports-outdoors":
        "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1600&q=85",
};

const fallbackHeroSlides = [
    ["electronics", "Electronics", 1],
    ["home-kitchen", "Home & Kitchen", 2],
    ["beauty-personal-care", "Beauty & Personal Care", 3],
    ["books-stationery", "Books & Stationery", 4],
    ["sports-outdoors", "Sports & Outdoors", 5],
].map(([slug, name, id]) => ({
    id: slug,
    name,
    category: name,
    image: CATEGORY_HERO_IMAGES[slug],
    to: `/products?category_id=${id}`,
}));

const categoryIcons = [
    { match: /electronics/, icon: Cpu },
    { match: /home|kitchen/, icon: House },
    { match: /beauty|personal|care/, icon: Sparkles },
    { match: /books|stationery/, icon: BookOpen },
    { match: /sports|outdoors/, icon: Dumbbell },
];

const customerBenefits = [
    {
        icon: Truck,
        title: "Nationwide delivery",
        description: "Reliable delivery to customers across Bangladesh.",
    },
    {
        icon: ShieldCheck,
        title: "Secure digital payments",
        description: "Checkout protected by trusted SSLCommerz payments.",
    },
    {
        icon: RefreshCw,
        title: "Returns & exchanges",
        description: "Our team is here to help if something is not right.",
    },
];

function SectionAction({ href, children }) {
    return (
        <Link
            to={href}
            className="inline-flex min-h-10 items-center gap-1 text-small font-semibold text-cta hover:text-cta-hover hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta"
        >
            {children}
            <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
        </Link>
    );
}

function ProductGrid({ products, loading, error, emptyMessage, badge }) {
    if (loading) {
        return (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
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

    if (error) {
        return (
            <ErrorState
                title={t("Something went wrong. Please try again.")}
                description={t(error)}
                className="py-8"
            />
        );
    }

    if (!products.length) {
        return (
            <EmptyState
                icon={PackageOpen}
                title={t("No products found")}
                description={emptyMessage}
                className="py-8"
            />
        );
    }

    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {products.slice(0, 4).map((product, index) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    badge={badge?.(index)}
                />
            ))}
        </div>
    );
}

export default function Home() {
    const [categories, setCategories] = useState([]);
    const [bestSellers, setBestSellers] = useState([]);
    const [newDrops, setNewDrops] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [activeReviewIndex, setActiveReviewIndex] = useState(0);
    const safeReviewIndex = reviews.length
        ? Math.min(activeReviewIndex, reviews.length - 1)
        : 0;
    const activeReview = reviews[safeReviewIndex];
    const reviewerName = activeReview?.user ?? t("PonnoKini customer");
    const [activeHeroSlide, setActiveHeroSlide] = useState(0);
    const [heroPaused, setHeroPaused] = useState(false);
    const [loading, setLoading] = useState({
        categories: true,
        bestSellers: true,
        newDrops: true,
        reviews: true,
    });
    const [errors, setErrors] = useState({});
    const categoryHeroSlides = categories
        .slice(0, fallbackHeroSlides.length)
        .map((category) => ({
            id: category.id,
            name: category.name,
            category: category.name,
            image:
                CATEGORY_HERO_IMAGES[category.slug] ??
                CATEGORY_HERO_IMAGES.electronics,
            to: `/products?category_id=${category.id}`,
        }));
    const heroSlides = categoryHeroSlides.length
        ? categoryHeroSlides
        : fallbackHeroSlides;
    const showReviews = loading.reviews || reviews.length > 0;

    useEffect(() => {
        if (
            heroPaused ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
            return undefined;
        }

        const interval = window.setInterval(() => {
            setActiveHeroSlide((current) => (current + 1) % heroSlides.length);
        }, 5500);
        return () => window.clearInterval(interval);
    }, [heroPaused, heroSlides.length]);

    useEffect(() => {
        const controller = new AbortController();
        const sections = [
            {
                key: "categories",
                label: "categories",
                request: () => api.get("/categories", { signal: controller.signal }),
                setData: setCategories,
            },
            {
                key: "bestSellers",
                label: "best sellers",
                request: () =>
                    api.get("/products", {
                        params: { sort: "best_selling" },
                        signal: controller.signal,
                    }),
                setData: setBestSellers,
            },
            {
                key: "newDrops",
                label: "new arrivals",
                request: () =>
                    api.get("/products", {
                        params: { sort: "latest" },
                        signal: controller.signal,
                    }),
                setData: setNewDrops,
            },
            {
                key: "reviews",
                label: "customer reviews",
                request: () => api.get("/reviews", { signal: controller.signal }),
                setData: setReviews,
            },
        ];

        Promise.allSettled(sections.map((section) => section.request())).then(
            (results) => {
                if (controller.signal.aborted) return;

                const nextErrors = {};
                results.forEach((result, index) => {
                    const section = sections[index];
                    if (result.status === "fulfilled") {
                        section.setData(result.value.data.data ?? []);
                    } else {
                        console.error(
                            `Unable to load homepage ${section.label}:`,
                            result.reason,
                        );
                        nextErrors[section.key] =
                            t(
                                "We couldn't load :section. Please refresh the page to try again.",
                                { section: t(section.label) },
                            );
                    }
                    setLoading((current) => ({
                        ...current,
                        [section.key]: false,
                    }));
                });
                setErrors(nextErrors);
            },
        );

        return () => controller.abort();
    }, []);

    return (
        <div className="min-w-0 pb-8">
            <section
                aria-labelledby="hero-heading"
                className="relative isolate overflow-hidden rounded-3xl border border-border bg-card shadow-soft"
                onMouseEnter={() => setHeroPaused(true)}
                onMouseLeave={() => setHeroPaused(false)}
                onFocus={() => setHeroPaused(true)}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        setHeroPaused(false);
                    }
                }}
            >
                <div className="grid min-w-0 gap-8 p-5 sm:p-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] lg:gap-10 lg:p-10">
                    <div className="flex min-w-0 flex-col justify-center">
                        <Badge
                            variant="secondary"
                            className="mb-4 h-auto w-fit gap-2 rounded-full border border-cta/20 bg-accent-soft px-3 py-1.5 text-caption font-semibold tracking-wide text-cta uppercase"
                        >
                            <Sparkles className="size-4" aria-hidden="true" />
                            {t("Good finds, all in one place")}
                        </Badge>
                        <h1
                            id="hero-heading"
                            className="max-w-xl text-display font-bold text-foreground"
                        >
                            {t("Discover what you'll love.")}
                        </h1>
                        <p className="mt-5 max-w-lg text-body leading-body text-muted-foreground sm:text-h4">
                            {t("Explore everyday essentials across tech, home, beauty, books and outdoor gear.")}
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Button
                                variant="cta"
                                size="lg"
                                nativeButton={false}
                                render={<Link to="/products" />}
                                className="min-h-11 rounded-full px-6 motion-safe:hover:-translate-y-0.5"
                            >
                                {t("Shop now")}
                                <ArrowRight className="size-4" aria-hidden="true" />
                            </Button>
                            <Button
                                variant="outline"
                                size="lg"
                                nativeButton={false}
                                render={
                                    <Link to={heroSlides[activeHeroSlide].to} />
                                }
                                className="min-h-11 rounded-full px-6"
                            >
                                {t("Explore collection")}
                                <ArrowRight className="size-4" aria-hidden="true" />
                            </Button>
                        </div>
                        <div className="mt-8 grid gap-3 text-small text-muted-foreground sm:grid-cols-2">
                            <span className="inline-flex min-w-0 items-center gap-2">
                                <Check
                                    className="size-4 shrink-0 text-primary"
                                    aria-hidden="true"
                                />
                                <span className="truncate">
                                    {t("Curated picks, delivered nationwide")}
                                </span>
                            </span>
                            <span className="inline-flex min-w-0 items-center gap-2">
                                <ShieldCheck
                                    className="size-4 shrink-0 text-primary"
                                    aria-hidden="true"
                                />
                                <span className="truncate">
                                    {t("Secure digital payments")}
                                </span>
                            </span>
                        </div>
                    </div>

                    <div
                        className="group relative min-w-0 overflow-hidden rounded-3xl border border-border bg-secondary shadow-soft"
                        role="region"
                        aria-roledescription="carousel"
                        aria-label={t("Featured collections")}
                    >
                        <Link
                            to={heroSlides[activeHeroSlide].to}
                            aria-label={t(heroSlides[activeHeroSlide].name)}
                            className="relative block aspect-[4/5] w-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-cta sm:aspect-[16/10]"
                        >
                            <img
                                key={heroSlides[activeHeroSlide].id}
                                src={heroSlides[activeHeroSlide].image}
                                alt={heroSlides[activeHeroSlide].name}
                                className="size-full object-cover motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-105"
                                fetchPriority="high"
                            />
                            <span
                                className="absolute inset-0 bg-black/55"
                                aria-hidden="true"
                            />
                            <Badge
                                variant="secondary"
                                className="absolute top-4 left-4 h-auto max-w-[calc(100%-2rem)] gap-2 rounded-full bg-card px-3 py-1.5 text-caption font-semibold text-foreground shadow-soft"
                            >
                                <Sparkles
                                    className="size-3.5 shrink-0 text-cta"
                                    aria-hidden="true"
                                />
                                <span className="truncate">
                                    {t("Featured collection")}
                                </span>
                            </Badge>
                            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white sm:p-6">
                                <div className="min-w-0">
                                    <p className="mb-1 truncate text-caption font-semibold tracking-[0.16em] text-white/75 uppercase">
                                        {t(heroSlides[activeHeroSlide].category)}
                                    </p>
                                    <h2 className="line-clamp-2 text-h3 font-semibold leading-snug sm:text-h2">
                                        {t(heroSlides[activeHeroSlide].name)}
                                    </h2>
                                </div>
                                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15">
                                    <ArrowRight className="size-5" aria-hidden="true" />
                                </span>
                            </div>
                        </Link>
                        <div className="absolute inset-x-0 bottom-24 flex items-center justify-center gap-1.5 sm:inset-x-auto sm:top-4 sm:right-4 sm:bottom-auto sm:justify-end">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-10 rounded-full border border-white/30 bg-black/45 text-white hover:bg-black/60 hover:text-white focus-visible:ring-cta/60"
                                aria-label={t("Previous product")}
                                onClick={() =>
                                    setActiveHeroSlide(
                                        (current) =>
                                            (current - 1 + heroSlides.length) %
                                            heroSlides.length,
                                    )
                                }
                            >
                                <ChevronLeft className="size-4" aria-hidden="true" />
                            </Button>
                            <span className="inline-flex h-10 items-center rounded-full border border-white/30 bg-black/45 px-3 text-small text-white sm:hidden">
                                {t(":current of :total", {
                                    current: activeHeroSlide + 1,
                                    total: heroSlides.length,
                                })}
                            </span>
                            <div className="hidden items-center gap-0.5 rounded-full border border-white/30 bg-black/45 px-1.5 py-1 sm:flex">
                                {heroSlides.map((slide, index) => (
                                    <button
                                        key={slide.id}
                                        type="button"
                                        className="grid size-10 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cta"
                                        aria-label={t("Show product :number", {
                                            number: index + 1,
                                        })}
                                        aria-current={
                                            activeHeroSlide === index
                                                ? "true"
                                                : undefined
                                        }
                                        onClick={() => setActiveHeroSlide(index)}
                                    >
                                        <span
                                            className={`block h-1.5 rounded-full motion-safe:transition-all ${
                                                activeHeroSlide === index
                                                    ? "w-5 bg-cta"
                                                    : "w-1.5 bg-white/60 hover:bg-white"
                                            }`}
                                        />
                                    </button>
                                ))}
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-10 rounded-full border border-white/30 bg-black/45 text-white hover:bg-black/60 hover:text-white focus-visible:ring-cta/60"
                                aria-label={t("Next product")}
                                onClick={() =>
                                    setActiveHeroSlide(
                                        (current) =>
                                            (current + 1) % heroSlides.length,
                                    )
                                }
                            >
                                <ChevronRight className="size-4" aria-hidden="true" />
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <Section
                as="div"
                spacing="compact"
                aria-label={t("Customer benefits")}
            >
                <div className="grid gap-4 rounded-2xl border border-border bg-card px-4 py-4 text-small shadow-soft sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                    {[
                        [Truck, "Nationwide delivery", "Across Bangladesh"],
                        [HeartHandshake, "Quality guarantee", "Trusted selection"],
                        [ShieldCheck, "Secure payments", "Protected checkout"],
                        [Sparkles, "Curated picks", "Everyday essentials"],
                    ].map(([Icon, title, description]) => (
                        <div key={title} className="flex min-w-0 items-center gap-3">
                            <Icon
                                className="size-5 shrink-0 text-accent"
                                aria-hidden="true"
                            />
                            <div className="min-w-0">
                                <p className="truncate text-caption font-semibold text-foreground">
                                    {t(title)}
                                </p>
                                <p className="truncate text-caption text-muted-foreground">
                                    {t(description)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </Section>

            <Section
                aria-labelledby="categories-heading"
                eyebrow={t("Explore")}
                title={
                    <span id="categories-heading">
                        {t("Find your kind of thing")}
                    </span>
                }
                description={t("Browse the collections that make shopping a little easier.")}
                action={<SectionAction href="/products">{t("Browse products")}</SectionAction>}
            >
                {loading.categories ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                        {Array.from({ length: 5 }, (_, index) => (
                            <Skeleton
                                key={index}
                                className="h-36 rounded-2xl"
                                aria-hidden="true"
                            />
                        ))}
                    </div>
                ) : errors.categories ? (
                    <ErrorState
                        title={t("Something went wrong. Please try again.")}
                        description={errors.categories}
                        className="py-8"
                    />
                ) : categories.length ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                        {categories.slice(0, 5).map((category, index) => {
                            const Icon =
                                categoryIcons.find(({ match }) =>
                                    match.test(category.name),
                                )?.icon ??
                                categoryIcons[index % categoryIcons.length].icon;
                            return (
                                <Link
                                    key={category.id}
                                    to={`/products?category_id=${category.id}`}
                                    className="group flex min-h-36 min-w-0 flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-soft transition-[transform,box-shadow,border-color] hover:border-cta/40 focus-visible:border-cta focus-visible:ring-3 focus-visible:ring-cta/30 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lift sm:p-5"
                                >
                                    <span className="grid size-11 place-items-center rounded-xl bg-secondary text-foreground transition-colors motion-reduce:transition-none group-hover:bg-cta group-hover:text-cta-foreground">
                                        <Icon
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="mt-4 flex min-w-0 items-center justify-between gap-2 text-small font-semibold text-foreground sm:text-body">
                                        <span className="line-clamp-2 min-w-0">
                                            {t(category.name)}
                                        </span>
                                        <ChevronRight
                                            className="size-4 shrink-0 text-muted-foreground"
                                            aria-hidden="true"
                                        />
                                    </span>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <EmptyState
                        icon={PackageOpen}
                        title={t("Explore categories")}
                        description={t("New collections are on the way. Check back soon.")}
                        className="py-8"
                    />
                )}
            </Section>

            <Section
                aria-labelledby="bestsellers-heading"
                eyebrow={t("Customer favorites")}
                title={
                    <span id="bestsellers-heading">{t("Best sellers")}</span>
                }
                description={t("Popular picks ranked by quantity in successfully paid orders.")}
                action={
                    <SectionAction href="/products?sort=best_selling">
                        {t("Shop best sellers")}
                    </SectionAction>
                }
            >
                <ProductGrid
                    products={bestSellers}
                    loading={loading.bestSellers}
                    error={errors.bestSellers}
                    emptyMessage={t("Our best sellers are coming soon. Explore the catalog to find your next favorite.")}
                    badge={(index) => (index === 0 ? t("Customer favorite") : null)}
                />
            </Section>

            <Section
                aria-labelledby="new-drops-heading"
                eyebrow={t("Just arrived")}
                title={<span id="new-drops-heading">{t("New drops")}</span>}
                description={t("The latest additions to the PonnoKini collection.")}
                action={
                    <SectionAction href="/products?sort=latest">
                        {t("See all new arrivals")}
                    </SectionAction>
                }
            >
                <ProductGrid
                    products={newDrops}
                    loading={loading.newDrops}
                    error={errors.newDrops}
                    emptyMessage={t("We're adding new products soon. In the meantime, take a look at the catalog.")}
                    badge={(index) => (index === 0 ? t("Just added") : null)}
                />
            </Section>

            <Section aria-labelledby="deals-heading">
                <div className="flex min-w-0 flex-col items-start justify-between gap-5 rounded-3xl border border-border bg-secondary p-6 shadow-soft sm:flex-row sm:items-center sm:p-9">
                    <div className="min-w-0 max-w-2xl">
                        <p className="mb-2 text-small font-semibold tracking-wide text-cta uppercase">
                            {t("Worth keeping an eye on")}
                        </p>
                        <h2
                            id="deals-heading"
                            className="text-h2 font-bold tracking-tight text-foreground"
                        >
                            {t("Limited-time deals")}
                        </h2>
                        <p className="mt-2 max-w-xl text-small leading-body text-muted-foreground sm:text-body">
                            {t("No active promotions right now. Browse the catalog and check back soon for upcoming offers.")}
                        </p>
                    </div>
                    <Button
                        variant="outline"
                        nativeButton={false}
                        render={<Link to="/products" />}
                        className="min-h-10 shrink-0 rounded-full border-border bg-card"
                    >
                        {t("Explore the catalog")}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                </div>
            </Section>

            <Section
                aria-labelledby="benefits-heading"
                eyebrow={t("Shop with confidence")}
                title={
                    <span id="benefits-heading">{t("A better way to shop")}</span>
                }
                description={t("The little things that make every order feel easier.")}
            >
                <div className="grid gap-6 sm:grid-cols-3 sm:gap-5">
                    {customerBenefits.map(({ icon: Icon, title, description }) => (
                        <div
                            key={title}
                            className="flex min-w-0 items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft"
                        >
                            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-secondary text-primary">
                                <Icon className="size-6" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <h3 className="text-h4 font-semibold text-foreground">
                                    {t(title)}
                                </h3>
                                <p className="mt-1 text-small leading-body text-muted-foreground">
                                    {t(description)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </Section>

            {showReviews && (
                <Section
                    aria-labelledby="reviews-heading"
                    eyebrow={t("Kind words")}
                    title={
                        <span id="reviews-heading">
                            {t("What shoppers are saying")}
                        </span>
                    }
                    description={t("Thoughts shared by customers who have shopped with us.")}
                >
                    {loading.reviews ? (
                        <div className="grid gap-4 md:grid-cols-3">
                            {Array.from({ length: 3 }, (_, index) => (
                                <Skeleton
                                    key={index}
                                    className="h-48 rounded-2xl"
                                    aria-hidden="true"
                                />
                            ))}
                        </div>
                    ) : (
                        <div
                            role="region"
                            aria-label={t("Customer reviews")}
                            className="mx-auto min-w-0 max-w-4xl"
                            aria-roledescription={t("carousel")}
                        >
                            <article
                                key={activeReview.id}
                                className="min-w-0 rounded-3xl border border-border bg-card p-6 shadow-soft sm:p-9"
                                role="group"
                                aria-roledescription={t("slide")}
                                aria-label={t(":current of :total", {
                                    current: safeReviewIndex + 1,
                                    total: reviews.length,
                                })}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div
                                        className="flex gap-1 text-accent"
                                        aria-label={t("out of :count stars", {
                                            count: activeReview.rating,
                                        })}
                                    >
                                        {Array.from({ length: 5 }, (_, index) => (
                                            <Star
                                                key={index}
                                                className={`size-4 ${
                                                    index < activeReview.rating
                                                        ? "fill-current"
                                                        : "text-border"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                    <span className="min-w-0 truncate text-small text-muted-foreground">
                                        {activeReview.product?.name
                                            ? t("Reviewed :product", {
                                                  product: activeReview.product.name,
                                              })
                                            : activeReview.created_at}
                                    </span>
                                </div>
                                <blockquote className="mt-6 line-clamp-5 text-h4 leading-body text-foreground sm:text-h3">
                                    “{activeReview.comment}”
                                </blockquote>
                                <div className="mt-8 flex min-w-0 items-center gap-3 border-t border-border pt-6">
                                    <Avatar className="size-12 shrink-0 ring-2 ring-background">
                                        <AvatarImage
                                            src={activeReview.user_avatar ?? undefined}
                                            alt={reviewerName}
                                        />
                                        <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
                                            {reviewerName
                                                .split(/\s+/)
                                                .filter(Boolean)
                                                .slice(0, 2)
                                                .map((part) => part[0]?.toUpperCase())
                                                .join("")}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="min-w-0">
                                        <p className="truncate font-semibold text-foreground">
                                            {reviewerName}
                                        </p>
                                        <Badge
                                            variant="secondary"
                                            className="mt-1 h-auto text-caption font-medium text-muted-foreground"
                                        >
                                            {t("Verified customer review")}
                                        </Badge>
                                    </div>
                                </div>
                            </article>

                            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    aria-label={t("Previous review")}
                                    disabled={reviews.length < 2}
                                    onClick={() =>
                                        setActiveReviewIndex(
                                            (current) =>
                                                (current - 1 + reviews.length) %
                                                reviews.length,
                                        )
                                    }
                                >
                                    <ChevronLeft aria-hidden="true" />
                                </Button>
                                <div className="flex max-w-full flex-wrap items-center justify-center gap-0.5">
                                    {reviews.map((review, index) => (
                                        <button
                                            key={review.id}
                                            type="button"
                                            className="grid size-10 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta"
                                            aria-label={t("Show review :number", {
                                                number: index + 1,
                                            })}
                                            aria-current={
                                                index === safeReviewIndex
                                                    ? "true"
                                                    : undefined
                                            }
                                            onClick={() => setActiveReviewIndex(index)}
                                        >
                                            <span
                                                className={`size-2.5 rounded-full motion-safe:transition-colors ${
                                                    index === safeReviewIndex
                                                        ? "bg-cta"
                                                        : "bg-border hover:bg-muted-foreground"
                                                }`}
                                            />
                                        </button>
                                    ))}
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    aria-label={t("Next review")}
                                    disabled={reviews.length < 2}
                                    onClick={() =>
                                        setActiveReviewIndex(
                                            (current) =>
                                                (current + 1) % reviews.length,
                                        )
                                    }
                                >
                                    <ChevronRight aria-hidden="true" />
                                </Button>
                            </div>
                        </div>
                    )}
                </Section>
            )}
        </div>
    );
}
