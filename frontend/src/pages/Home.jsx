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
    RefreshCw,
    ShieldCheck,
    ShoppingBag,
    Sparkles,
    Star,
    Truck,
} from "lucide-react";
import api from "@/api/axios";
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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

function SectionHeading({ id, eyebrow, title, description, href, linkLabel }) {
    return (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
                <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">
                    {eyebrow}
                </p>
                <h2
                    id={id}
                    className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                    {t(title)}
                </h2>
                {description && (
                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        {t(description)}
                    </p>
                )}
            </div>
            {href && (
                <Link
                    to={href}
                    className="inline-flex w-fit items-center gap-1 text-sm font-semibold text-primary hover:underline"
                >
                    {linkLabel}
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
            )}
        </div>
    );
}

function ProductGrid({ products, loading, error, emptyMessage, badge }) {
    if (loading) {
        return (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {Array.from({ length: 4 }, (_, index) => (
                    <div
                        key={index}
                        className="aspect-[4/5] animate-pulse rounded-2xl bg-secondary"
                    />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                {t(error)}
            </p>
        );
    }

    if (!products.length) {
        return (
            <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
                {emptyMessage}
            </p>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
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
    const activeReview = reviews[activeReviewIndex] ?? reviews[0];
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
        <div className="space-y-14 pb-8 sm:space-y-20">
            <section
                className="relative isolate overflow-hidden rounded-[2rem] border border-border bg-card shadow-sm"
                onMouseEnter={() => setHeroPaused(true)}
                onMouseLeave={() => setHeroPaused(false)}
                onFocus={() => setHeroPaused(true)}
                onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                        setHeroPaused(false);
                    }
                }}
            >
                <div className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full bg-primary/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-accent/10 blur-3xl" />
                <div className="relative grid gap-8 p-6 sm:p-9 lg:grid-cols-[0.85fr_1.35fr] lg:gap-10 lg:p-12">
                    <div className="flex flex-col justify-center">
                        <p className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-primary uppercase sm:text-xs">
                            <Sparkles className="size-4" aria-hidden="true" />
                            {t("Good finds, all in one place")}
                        </p>
                        <h1 className="max-w-lg text-4xl leading-[1.02] font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem]">
                            {t("Discover what you'll love.")}
                        </h1>
                        <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
                            {t("Explore everyday essentials across tech, home, beauty, books and outdoor gear.")}
                        </p>
                        <div className="mt-7 flex flex-wrap gap-3">
                            <Button
                                asChild
                                size="lg"
                                className="h-11 rounded-full px-6 text-sm shadow-sm transition-transform hover:-translate-y-0.5"
                            >
                                <Link to="/products" className="inline-flex items-center gap-2">
                                    {t("Shop now")}
                                    <ArrowRight className="size-4" aria-hidden="true" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="h-11 rounded-full px-6 text-sm"
                            >
                                <Link
                                    to={heroSlides[activeHeroSlide].to}
                                    className="inline-flex items-center gap-2"
                                >
                                    {t("Explore collection")}
                                    <ArrowRight className="size-4" aria-hidden="true" />
                                </Link>
                            </Button>
                        </div>
                        <div className="mt-8 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                            <span className="inline-flex items-center gap-2">
                                <Check className="size-4 text-primary" aria-hidden="true" />
                                {t("Curated picks, delivered nationwide")}
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                                {t("Secure digital payments")}
                            </span>
                        </div>
                    </div>

                    <div
                        className="group relative min-h-[22rem] overflow-hidden rounded-[1.5rem] border border-border bg-secondary shadow-sm sm:min-h-[28rem]"
                        role="region"
                        aria-roledescription="carousel"
                        aria-label={t("Featured collections")}
                    >
                        <Link
                            to={heroSlides[activeHeroSlide].to}
                            className="relative block size-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-primary"
                        >
                            <img
                                key={heroSlides[activeHeroSlide].id}
                                src={heroSlides[activeHeroSlide].image}
                                alt={heroSlides[activeHeroSlide].name}
                                className="size-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                                fetchPriority="high"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                            <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/90 px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm backdrop-blur-md">
                                <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
                                {t("Featured collection")}
                            </div>
                            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 text-white sm:p-6">
                                <div className="min-w-0">
                                    <p className="mb-1 text-[11px] font-semibold tracking-[0.16em] text-white/75 uppercase">
                                        {t(heroSlides[activeHeroSlide].category)}
                                    </p>
                                    <h2 className="line-clamp-2 text-xl font-semibold leading-snug sm:text-2xl">
                                        {t(heroSlides[activeHeroSlide].name)}
                                    </h2>
                                </div>
                                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15 backdrop-blur-md">
                                    <ArrowRight className="size-5" aria-hidden="true" />
                                </span>
                            </div>
                        </Link>
                        <div className="absolute top-4 right-4 flex items-center gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-9 rounded-full border border-white/40 bg-white/15 text-white backdrop-blur-md hover:bg-white/25 hover:text-white"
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
                            <div className="flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-2.5 py-2 backdrop-blur-md">
                                {heroSlides.map((slide, index) => (
                                    <button
                                        key={slide.id}
                                        type="button"
                                        className={`h-1.5 rounded-full transition-all motion-reduce:transition-none ${
                                            activeHeroSlide === index
                                                ? "w-5 bg-white"
                                                : "w-1.5 bg-white/50 hover:bg-white/80"
                                        }`}
                                        aria-label={t("Show product :number", {
                                            number: index + 1,
                                        })}
                                        aria-current={
                                            activeHeroSlide === index
                                                ? "true"
                                                : undefined
                                        }
                                        onClick={() => setActiveHeroSlide(index)}
                                    />
                                ))}
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-9 rounded-full border border-white/40 bg-white/15 text-white backdrop-blur-md hover:bg-white/25 hover:text-white"
                                aria-label={t("Next product")}
                                onClick={() =>
                                    setActiveHeroSlide(
                                        (current) => (current + 1) % heroSlides.length,
                                    )
                                }
                            >
                                <ChevronRight className="size-4" aria-hidden="true" />
                            </Button>
                        </div>
                    </div>
                </div>
            </section>

            <section className="grid gap-3 rounded-2xl border border-border bg-card px-4 py-4 text-sm sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
                {[
                    [Truck, "Nationwide delivery", "Across Bangladesh"],
                    [HeartHandshake, "Quality guarantee", "Trusted selection"],
                    [ShieldCheck, "Secure payments", "Protected checkout"],
                    [Sparkles, "Curated picks", "Everyday essentials"],
                ].map(([Icon, title, description]) => (
                    <div key={title} className="flex items-center gap-3">
                        <Icon className="size-5 shrink-0 text-accent" aria-hidden="true" />
                        <div>
                            <p className="text-xs font-semibold text-foreground">{t(title)}</p>
                            <p className="text-xs text-muted-foreground">{t(description)}</p>
                        </div>
                    </div>
                ))}
            </section>

            <section aria-labelledby="categories-heading">
                <SectionHeading
                    id="categories-heading"
                    eyebrow={t("Explore")}
                    title={t("Find your kind of thing")}
                    description={t("Browse the collections that make shopping a little easier.")}
                />
                {loading.categories ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        {Array.from({ length: 5 }, (_, index) => (
                            <div
                                key={index}
                                className="h-36 animate-pulse rounded-2xl bg-secondary"
                            />
                        ))}
                    </div>
                ) : errors.categories ? (
                    <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                        {errors.categories}
                    </p>
                ) : categories.length ? (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                        {categories.slice(0, 5).map((category, index) => {
                            const Icon =
                                categoryIcons.find(({ match }) =>
                                    match.test(category.name),
                                )?.icon ?? categoryIcons[index % categoryIcons.length].icon;
                            return (
                                <Link
                                    key={category.id}
                                    to={`/products?category_id=${category.id}`}
                                    className="group flex min-h-36 flex-col justify-between rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-orange-950/5 sm:p-5"
                                >
                                    <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                        <Icon
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="mt-4 flex items-center justify-between gap-2 text-sm font-semibold text-foreground sm:text-base">
                                        <span className="line-clamp-2">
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
                    <p className="rounded-xl border border-border bg-card p-5 text-sm text-muted-foreground">
                        {t("New collections are on the way. Check back soon.")}
                    </p>
                )}
            </section>

            <section aria-labelledby="bestsellers-heading">
                <SectionHeading
                    id="bestsellers-heading"
                    eyebrow={t("Customer favorites")}
                    title={t("Best sellers")}
                    description={t("Popular picks ranked by quantity in successfully paid orders.")}
                    href="/products?sort=best_selling"
                    linkLabel={t("Shop best sellers")}
                />
                <ProductGrid
                    products={bestSellers}
                    loading={loading.bestSellers}
                    error={errors.bestSellers}
                    emptyMessage={t("Our best sellers are coming soon. Explore the catalog to find your next favorite.")}
                    badge={(index) => (index === 0 ? t("Customer favorite") : null)}
                />
            </section>

            <section aria-labelledby="new-drops-heading">
                <SectionHeading
                    id="new-drops-heading"
                    eyebrow={t("Just arrived")}
                    title={t("New drops")}
                    description={t("The latest additions to the PonnoKini collection.")}
                    href="/products?sort=latest"
                    linkLabel={t("See all new arrivals")}
                />
                <ProductGrid
                    products={newDrops}
                    loading={loading.newDrops}
                    error={errors.newDrops}
                    emptyMessage={t("We're adding new products soon. In the meantime, take a look at the catalog.")}
                    badge={(index) => (index === 0 ? t("Just added") : null)}
                />
            </section>

            <section
                aria-labelledby="deals-heading"
                className="overflow-hidden rounded-3xl border border-border bg-secondary p-6 sm:p-9"
            >
                <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
                    <div className="max-w-2xl">
                        <p className="mb-2 text-sm font-semibold tracking-wide text-primary uppercase">
                            {t("Worth keeping an eye on")}
                        </p>
                        <h2
                            id="deals-heading"
                            className="text-2xl font-bold tracking-tight sm:text-3xl"
                        >
                            {t("Limited-time deals")}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                            {t("No active promotions right now. Browse the catalog and check back soon for upcoming offers.")}
                        </p>
                    </div>
                    <Button
                        asChild
                        variant="outline"
                        className="shrink-0 rounded-full border-border bg-card"
                    >
                        <Link
                            to="/products"
                            className="inline-flex items-center gap-2"
                        >
                            {t("Explore the catalog")}
                            <ArrowRight
                                className="size-4"
                                aria-hidden="true"
                            />
                        </Link>
                    </Button>
                </div>
            </section>

            <section
                aria-labelledby="benefits-heading"
                className="rounded-3xl bg-card px-5 py-8 ring-1 ring-border sm:px-8 sm:py-10"
            >
                <SectionHeading
                    id="benefits-heading"
                    eyebrow={t("Shop with confidence")}
                    title={t("A better way to shop")}
                    description={t("The little things that make every order feel easier.")}
                />
                <div className="grid gap-6 sm:grid-cols-3 sm:gap-5">
                    {customerBenefits.map(({ icon: Icon, title, description }) => (
                        <div key={title} className="flex items-start gap-4">
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                                <Icon className="size-6" aria-hidden="true" />
                            </span>
                            <div>
                                <h3 className="font-semibold text-foreground">
                                    {t(title)}
                                </h3>
                                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                                    {t(description)}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section aria-labelledby="reviews-heading">
                <SectionHeading
                    id="reviews-heading"
                    eyebrow={t("Kind words")}
                    title={t("What shoppers are saying")}
                    description={t("Thoughts shared by customers who have shopped with us.")}
                />
                {loading.reviews ? (
                    <div className="grid gap-4 md:grid-cols-3">
                        {Array.from({ length: 3 }, (_, index) => (
                            <div
                                key={index}
                                className="h-48 animate-pulse rounded-2xl bg-secondary"
                            />
                        ))}
                    </div>
                ) : errors.reviews ? (
                    <p className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                        {errors.reviews}
                    </p>
                ) : reviews.length ? (
                    <div
                        role="region"
                        aria-label={t("Customer reviews")}
                        className="mx-auto max-w-4xl"
                        aria-roledescription={t("carousel")}
                    >
                        <article
                            key={activeReview.id}
                            className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-9"
                            role="group"
                            aria-roledescription={t("slide")}
                            aria-label={t(":current of :total", {
                                current: activeReviewIndex + 1,
                                total: reviews.length,
                            })}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div
                                    className="flex gap-1 text-amber-400"
                                    aria-label={t("out of :count stars", {
                                        count: activeReview.rating,
                                    })}
                                >
                                    {Array.from({ length: 5 }, (_, index) => (
                                        <Star
                                            key={index}
                                            className={`size-4 ${index < activeReview.rating ? "fill-current" : "text-secondary"}`}
                                            aria-hidden="true"
                                        />
                                    ))}
                                </div>
                                <span className="text-sm text-muted-foreground">
                                    {activeReview.product?.name
                                        ? t("Reviewed :product", {
                                              product: activeReview.product.name,
                                          })
                                        : activeReview.created_at}
                                </span>
                            </div>
                            <blockquote className="mt-6 text-lg leading-relaxed text-foreground sm:text-2xl">
                                “{activeReview.comment}”
                            </blockquote>
                            <div className="mt-8 flex items-center gap-3 border-t border-border pt-6">
                                <Avatar className="size-12 ring-2 ring-background">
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
                                <div>
                                    <p className="font-semibold text-foreground">
                                        {reviewerName}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {t("Verified customer review")}
                                    </p>
                                </div>
                            </div>
                        </article>

                        <div className="mt-5 flex items-center justify-center gap-3">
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
                                <ChevronLeft
                                    className="cursor-pointer"
                                    aria-hidden="true"
                                />
                            </Button>
                            <div className="flex items-center gap-2">
                                {reviews.map((review, index) => (
                                    <button
                                        key={review.id}
                                        type="button"
                                        aria-label={t("Show review :number", {
                                            number: index + 1,
                                        })}
                                        aria-current={
                                            index === activeReviewIndex
                                                ? "true"
                                                : undefined
                                        }
                                        onClick={() => setActiveReviewIndex(index)}
                                        className={`size-2.5 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                                            index === activeReviewIndex
                                                ? "bg-primary"
                                                : "bg-border hover:bg-muted-foreground"
                                        }`}
                                    />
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
                                        (current) => (current + 1) % reviews.length,
                                    )
                                }
                            >
                                <ChevronRight
                                    className="cursor-pointer"
                                    aria-hidden="true"
                                />
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-2xl border border-border bg-card p-6 text-center">
                        <ShoppingBag
                            className="mx-auto size-8 text-primary"
                            aria-hidden="true"
                        />
                        <p className="mt-3 font-semibold text-foreground">
                            {t("Your experience could be the first story here.")}
                        </p>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {t("Shop a favorite and share what you think.")}
                        </p>
                        <Button
                            asChild
                            variant="outline"
                            className="mt-4 rounded-full"
                        >
                            <Link
                                to="/products"
                                className="inline-flex items-center gap-2"
                            >
                                {t("Explore products")}
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </Button>
                    </div>
                )}
            </section>
        </div>
    );
}
