import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Check,
    MessageCircleQuestion,
    PackageOpen,
    Send,
    ShoppingBag,
    Sparkles,
    Star,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import PriceDisplay from "@/components/PriceDisplay";
import QuantityStepper from "@/components/QuantityStepper";
import RatingStars from "@/components/RatingStars";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import api from "@/api/axios";
import { t } from "@/i18n";
import { useAuthStore } from "@/store/useAuthStore";
import { useCartStore } from "@/store/useCartStore";

function getProductImages(product) {
    const source = Array.isArray(product.images)
        ? product.images
        : Array.isArray(product.image_urls)
            ? product.image_urls
            : null;

    const images = source
        ? source
              .map((image) =>
                  typeof image === "string" ? image : image?.url,
              )
              .filter(Boolean)
        : [];

    if (images.length === 0 && product.image_url) images.push(product.image_url);
    return images;
}

function formatSpecValue(value) {
    if (value === null || value === undefined) return "";
    return typeof value === "object" ? JSON.stringify(value) : String(value);
}

function getProductSpecs(product) {
    const source = product.specifications ?? product.specs;
    if (Array.isArray(source)) {
        return source
            .filter((spec) => spec && (spec.label || spec.name))
            .map((spec) => ({
                label: spec.label ?? spec.name,
                value: formatSpecValue(spec.value),
            }));
    }
    if (source && typeof source === "object") {
        return Object.entries(source).map(([label, value]) => ({
            label,
            value: formatSpecValue(value),
        }));
    }
    return [];
}

function ProductImageFrame({ src, alt, className, ...props }) {
    const [imageFailed, setImageFailed] = useState(false);

    return (
        <div
            className={`flex items-center justify-center overflow-hidden bg-muted ${className ?? ""}`}
        >
            {src && !imageFailed ? (
                <img
                    src={src}
                    alt={alt}
                    className="size-full object-cover"
                    onError={() => setImageFailed(true)}
                    {...props}
                />
            ) : (
                <PackageOpen
                    className="size-16 text-muted-foreground/40"
                    aria-hidden="true"
                />
            )}
        </div>
    );
}

function ProductGallery({ product }) {
    const images = getProductImages(product);
    const [activeIndex, setActiveIndex] = useState(0);
    const hasMultipleImages = images.length > 1;
    const activeImage = images[Math.min(activeIndex, images.length - 1)];

    return (
        <div className="mx-auto w-full min-w-0 max-w-[34rem] lg:mx-0">
            <ProductImageFrame
                src={activeImage}
                alt={product.name}
                className="aspect-square w-full rounded-2xl border border-border"
            />
            {hasMultipleImages && (
                <div
                    role="group"
                    aria-label={t("Product images")}
                    className="mt-3 flex gap-2 overflow-x-auto pb-1"
                >
                    {images.map((image, index) => (
                        <button
                            key={`${image}-${index}`}
                            type="button"
                            aria-label={t("Show product :number", {
                                number: index + 1,
                            })}
                            aria-pressed={index === activeIndex}
                            onClick={() => setActiveIndex(index)}
                            className={`size-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border-2 transition-colors focus-visible:ring-3 focus-visible:ring-cta/30 ${
                                index === activeIndex
                                    ? "border-cta"
                                    : "border-border hover:border-accent"
                            }`}
                        >
                            <ProductImageFrame src={image} alt="" className="size-full" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

function AddToCartControl({ product, quantity, size = "lg", className }) {
    const addItem = useCartStore((state) => state.addItem);
    const quantityInCart = useCartStore(
        (state) =>
            state.items.find((item) => item.product.id === product.id)?.quantity ??
            0,
    );
    const [added, setAdded] = useState(false);
    const resetTimerRef = useRef(null);
    const stock = Number(product.stock) || 0;
    const unavailable = stock <= 0;
    const limitReached = !unavailable && quantityInCart >= stock;
    const amount = Math.max(1, Math.min(quantity, stock - quantityInCart));

    useEffect(() => () => window.clearTimeout(resetTimerRef.current), []);

    const handleAdd = () => {
        if (unavailable || limitReached) return;
        for (let index = 0; index < amount; index += 1) addItem(product);
        setAdded(true);
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = window.setTimeout(() => setAdded(false), 1200);
    };

    return (
        <Button
            type="button"
            variant="cta"
            size={size}
            className={className}
            onClick={handleAdd}
            disabled={unavailable || limitReached}
        >
            <span
                aria-live="polite"
                aria-atomic="true"
                className="inline-flex min-w-0 items-center gap-2"
            >
                {unavailable ? (
                    t("Out of stock")
                ) : limitReached ? (
                    t("Stock limit reached")
                ) : (
                    <>
                        {added ? (
                            <Check aria-hidden="true" />
                        ) : (
                            <ShoppingBag aria-hidden="true" />
                        )}
                        <span className="truncate">
                            {t(added ? "Added to cart" : "Add to Cart")}
                        </span>
                    </>
                )}
            </span>
        </Button>
    );
}

function ReviewList({ reviews }) {
    if (!reviews.length) {
        return (
            <EmptyState
                icon={Star}
                title={t("No reviews yet. Be the first to share your experience.")}
            />
        );
    }

    return (
        <div className="space-y-3">
            {reviews.map((review) => (
                <article
                    key={review.id}
                    className="min-w-0 rounded-xl border border-border bg-card p-5"
                >
                    <div className="flex min-w-0 items-center justify-between gap-3">
                        <p className="truncate font-semibold">{review.user}</p>
                        <time className="shrink-0 text-xs text-muted-foreground">
                            {review.created_at}
                        </time>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                        <RatingStars value={review.rating} showValue={false} />
                        <span
                            className="text-small text-muted-foreground"
                            aria-label={t("out of :count stars", {
                                count: review.rating,
                            })}
                        >
                            {review.rating}/5
                        </span>
                    </div>
                    {review.comment && (
                        <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                            {review.comment}
                        </p>
                    )}
                </article>
            ))}
        </div>
    );
}

export default function ProductDetail() {
    const { id } = useParams();
    const [productResult, setProductResult] = useState(null);
    const [recommendationResult, setRecommendationResult] = useState(null);
    const [rating, setRating] = useState("5");
    const [reviewComment, setReviewComment] = useState("");
    const [questionText, setQuestionText] = useState("");
    const [quantityState, setQuantityState] = useState({ id, value: 1 });
    const [reviewSubmitting, setReviewSubmitting] = useState(false);
    const [questionSubmitting, setQuestionSubmitting] = useState(false);
    const [reviewError, setReviewError] = useState("");
    const [questionError, setQuestionError] = useState("");
    const [reviewNotice, setReviewNotice] = useState("");
    const [questionNotice, setQuestionNotice] = useState("");
    const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
    const user = useAuthStore((state) => state.user);

    useEffect(() => {
        const controller = new AbortController();

        const loadProduct = async () => {
            try {
                const response = await api.get(`/product/${id}`, {
                    signal: controller.signal,
                });
                if (controller.signal.aborted) return;

                setProductResult({
                    id,
                    product: response.data.data ?? response.data,
                    error: "",
                });

                try {
                    const recommendationResponse = await api.post(
                        `/products/${id}/recommendations`,
                        {},
                        { signal: controller.signal },
                    );
                    if (!controller.signal.aborted) {
                        setRecommendationResult({
                            id,
                            recommendations:
                                recommendationResponse.data.data ?? [],
                            error: "",
                        });
                    }
                } catch (requestError) {
                    if (controller.signal.aborted) return;
                    console.error(
                        "Unable to load product recommendations:",
                        requestError,
                    );
                    if (!controller.signal.aborted) {
                        setRecommendationResult({
                            id,
                            recommendations: [],
                            error: "Recommendations are temporarily unavailable.",
                        });
                    }
                }
            } catch (requestError) {
                if (controller.signal.aborted) return;
                console.error("Unable to load product details:", requestError);
                setProductResult({
                    id,
                    product: null,
                    error:
                        requestError.response?.status === 404
                            ? "This product could not be found."
                            : "We couldn't load this product. Please try again.",
                });
            }
        };

        loadProduct();

        return () => controller.abort();
    }, [id]);

    if (quantityState.id !== id) {
        setQuantityState({ id, value: 1 });
    }
    const quantity = quantityState.id === id ? quantityState.value : 1;
    const setQuantity = (value) =>
        setQuantityState({
            id,
            value: Math.min(99, Math.max(1, Number(value) || 1)),
        });

    const productState = productResult?.id === id ? productResult : null;
    const recommendationState =
        recommendationResult?.id === id ? recommendationResult : null;
    const loading = !productState;
    const product = productState?.product;
    const error = productState?.error;
    const recommendationsLoading = Boolean(product && !recommendationState);
    const recommendations = recommendationState?.recommendations ?? [];
    const recommendationsError = recommendationState?.error;
    const reviews = product?.reviews ?? [];
    const questions = product?.questions ?? [];
    const specs = product ? getProductSpecs(product) : [];
    const hasDescription = Boolean(product?.description?.trim());
    const hasSpecs = specs.length > 0;
    const hasReviews = reviews.length > 0;
    const tabCount = [hasDescription, hasSpecs, hasReviews].filter(Boolean).length;
    const inStock = Number(product?.stock) > 0;
    const maxQuantity = Math.min(99, Math.max(1, Number(product?.stock) || 1));
    const cartPrice = product?.discount_price ?? product?.price;

    const submitReview = async (event) => {
        event.preventDefault();
        setReviewSubmitting(true);
        setReviewError("");
        setReviewNotice("");

        try {
            const response = await api.post(`/products/${id}/reviews`, {
                rating: Number(rating),
                comment: reviewComment.trim() || null,
            });
            const submittedReview = response.data.review;

            setProductResult((current) => {
                if (!current || current.id !== id) return current;

                const nextReviews = [
                    submittedReview,
                    ...(current.product.reviews ?? []).filter(
                        (review) => review.id !== submittedReview.id,
                    ),
                ];

                return {
                    ...current,
                    product: {
                        ...current.product,
                        reviews: nextReviews,
                        average_rating: (
                            nextReviews.reduce(
                                (total, review) => total + Number(review.rating),
                                0,
                            ) / nextReviews.length
                        ).toFixed(1),
                    },
                };
            });
            setReviewComment("");
            setReviewNotice(t("Your review has been published."));
        } catch (requestError) {
            setReviewError(
                requestError.response?.data?.message ||
                    t("Your review could not be submitted. Please try again."),
            );
        } finally {
            setReviewSubmitting(false);
        }
    };

    const submitQuestion = async (event) => {
        event.preventDefault();
        if (!questionText.trim()) {
            setQuestionError(t("Please enter a question."));
            return;
        }

        setQuestionSubmitting(true);
        setQuestionError("");
        setQuestionNotice("");

        try {
            const response = await api.post(`/products/${id}/questions`, {
                question: questionText.trim(),
            });
            const submittedQuestion = response.data.question;

            setProductResult((current) => {
                if (!current || current.id !== id) return current;
                return {
                    ...current,
                    product: {
                        ...current.product,
                        questions: [
                            submittedQuestion,
                            ...(current.product.questions ?? []),
                        ],
                    },
                };
            });
            setQuestionText("");
            setQuestionNotice(t("Your question has been sent to the team."));
        } catch (requestError) {
            setQuestionError(
                requestError.response?.data?.message ||
                    t("Your question could not be submitted. Please try again."),
            );
        } finally {
            setQuestionSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="mx-auto max-w-6xl space-y-6">
                <Skeleton className="h-10 w-40" />
                <div className="grid gap-8 lg:grid-cols-2">
                    <Skeleton className="aspect-square w-full rounded-2xl" />
                    <div className="space-y-4 py-4">
                        <Skeleton className="h-8 w-3/4" />
                        <Skeleton className="h-7 w-1/3" />
                        <Skeleton className="h-24 w-full" />
                        <Skeleton className="h-11 w-full" />
                    </div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <ErrorState
                title={t("Product unavailable")}
                description={t(error || "This product could not be found.")}
                action={
                    <Button asChild variant="cta" className="mt-5 gap-2 px-4">
                        <Link to="/products" className="inline-flex items-center gap-2">
                            <ArrowLeft aria-hidden="true" />
                            {t("Back to catalog")}
                        </Link>
                    </Button>
                }
            />
        );
    }

    const descriptionContent = hasDescription ? (
        <p className="max-w-3xl leading-relaxed whitespace-pre-line text-muted-foreground">
            {product.description}
        </p>
    ) : null;
    const specsContent = hasSpecs ? (
        <dl className="max-w-3xl divide-y divide-border rounded-xl border border-border">
            {specs.map((spec, index) => (
                <div
                    key={`${spec.label}-${index}`}
                    className="flex min-w-0 flex-wrap gap-x-4 gap-y-1 p-3 text-sm"
                >
                    <dt className="min-w-0 shrink-0 font-medium">
                        {spec.label}
                    </dt>
                    <dd className="min-w-0 break-words text-muted-foreground">
                        {spec.value}
                    </dd>
                </div>
            ))}
        </dl>
    ) : null;

    return (
        <div className="min-w-0 space-y-12 pb-24 md:space-y-14 md:pb-10">
            <Button
                asChild
                variant="outline"
                className="gap-2 px-4"
            >
                <Link to="/products" className="inline-flex items-center gap-2">
                    <ArrowLeft aria-hidden="true" />
                    {t("Back to catalog")}
                </Link>
            </Button>

            <section className="grid min-w-0 items-start gap-8 lg:grid-cols-2 lg:gap-12">
                <ProductGallery key={product.id} product={product} />

                <div className="min-w-0 space-y-4 lg:py-2">
                    {product.category?.name && (
                        <Badge variant="secondary" className="max-w-full truncate">
                            {t(product.category.name)}
                        </Badge>
                    )}
                    <h1 className="text-h2 font-bold tracking-tight break-words text-foreground sm:text-h1">
                        {product.name}
                    </h1>

                    <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2">
                        <PriceDisplay
                            price={cartPrice}
                            oldPrice={product.price}
                            size="lg"
                        />
                        {Number(product.average_rating) > 0 && (
                            <RatingStars
                                value={product.average_rating}
                                count={product.reviews?.length}
                            />
                        )}
                    </div>

                    <Badge
                        variant={inStock ? "secondary" : "destructive"}
                        className="w-fit"
                    >
                        {inStock
                            ? t(":count in stock", { count: product.stock })
                            : t("Out of stock")}
                    </Badge>

                    <div className="space-y-2 border-t border-border pt-5">
                        <p className="text-small font-medium">{t("Quantity")}</p>
                        <QuantityStepper
                            value={quantity}
                            onChange={setQuantity}
                            min={1}
                            max={maxQuantity}
                            disabled={!inStock}
                        />
                    </div>

                    <div className="flex min-w-0 flex-wrap gap-3">
                        <AddToCartControl
                            product={product}
                            quantity={quantity}
                            className="w-full sm:w-auto"
                        />
                        <Button asChild size="lg" variant="outline" className="gap-2 px-4">
                            <Link
                                to="/products"
                                className="inline-flex items-center gap-2"
                            >
                                <ShoppingBag aria-hidden="true" />
                                {t("Continue shopping")}
                            </Link>
                        </Button>
                    </div>
                </div>
            </section>

            {tabCount >= 2 ? (
                <Tabs defaultValue={hasDescription ? "description" : hasSpecs ? "specs" : "reviews"}>
                    <TabsList className="h-10! w-full! justify-start overflow-x-auto">
                        {hasDescription && (
                            <TabsTrigger value="description" className="min-h-10 px-3 data-[active]:text-cta">
                                {t("Description")}
                            </TabsTrigger>
                        )}
                        {hasSpecs && (
                            <TabsTrigger value="specs" className="min-h-10 px-3 data-[active]:text-cta">
                                {t("Specifications")}
                            </TabsTrigger>
                        )}
                        {hasReviews && (
                            <TabsTrigger value="reviews" className="min-h-10 px-3 data-[active]:text-cta">
                                {t(":count reviews", { count: reviews.length })}
                            </TabsTrigger>
                        )}
                    </TabsList>
                    {hasDescription && (
                        <TabsContent value="description" className="pt-5">
                            {descriptionContent}
                        </TabsContent>
                    )}
                    {hasSpecs && (
                        <TabsContent value="specs" className="pt-5">
                            {specsContent}
                        </TabsContent>
                    )}
                    {hasReviews && (
                        <TabsContent value="reviews" className="pt-5">
                            <ReviewList reviews={reviews} />
                        </TabsContent>
                    )}
                </Tabs>
            ) : (
                <div className="min-w-0 space-y-6">
                    {hasDescription && (
                        <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-card p-5">
                            <h2 className="text-h3 font-semibold">
                                {t("Product details")}
                            </h2>
                            {descriptionContent}
                        </section>
                    )}
                    {hasSpecs && (
                        <section className="min-w-0 space-y-3 rounded-2xl border border-border bg-card p-5">
                            <h2 className="text-h3 font-semibold">
                                {t("Specifications")}
                            </h2>
                            {specsContent}
                        </section>
                    )}
                    {hasReviews && <ReviewList reviews={reviews} />}
                </div>
            )}

            <section className="grid min-w-0 gap-8 lg:grid-cols-2">
                <section aria-labelledby="reviews-heading" className="min-w-0 space-y-5">
                    <div className="flex min-w-0 items-start gap-3">
                        <Star
                            className="mt-1 size-5 shrink-0 fill-accent text-accent"
                            aria-hidden="true"
                        />
                        <div className="min-w-0">
                            <h2
                                id="reviews-heading"
                                className="text-h3 font-bold tracking-tight"
                            >
                                {t("Customer reviews")}
                            </h2>
                            <p className="mt-1 text-small text-muted-foreground">
                                {t(":count reviews", { count: reviews.length })}
                            </p>
                        </div>
                    </div>

                    {isAuthenticated ? user?.email_verified_at ? (
                        <form
                            onSubmit={submitReview}
                            className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-5"
                        >
                            <h3 className="font-semibold">
                                {t("Share your experience")}
                            </h3>
                            <fieldset className="space-y-2">
                                <legend className="text-small font-medium">
                                    {t("Your rating")}
                                </legend>
                                <div className="flex items-center gap-1">
                                    {[1, 2, 3, 4, 5].map((value) => (
                                        <span key={value}>
                                            <input
                                                id={`rating-${id}-${value}`}
                                                className="peer sr-only"
                                                type="radio"
                                                name={`rating-${id}`}
                                                value={value}
                                                checked={Number(rating) === value}
                                                onChange={(event) =>
                                                    setRating(event.target.value)
                                                }
                                                aria-label={t(":count stars", {
                                                    count: value,
                                                })}
                                            />
                                            <label
                                                htmlFor={`rating-${id}-${value}`}
                                                className="inline-flex min-h-10 cursor-pointer items-center rounded-sm p-1 text-muted-foreground transition-colors hover:text-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring"
                                            >
                                                <Star
                                                    className={`size-7 ${Number(rating) >= value ? "fill-accent text-accent" : ""}`}
                                                    aria-hidden="true"
                                                />
                                            </label>
                                        </span>
                                    ))}
                                </div>
                            </fieldset>
                            <label className="flex min-w-0 flex-col gap-2 text-small font-medium">
                                {t("Review (optional)")}
                                <Textarea
                                    maxLength={1000}
                                    rows={3}
                                    value={reviewComment}
                                    onChange={(event) =>
                                        setReviewComment(event.target.value)
                                    }
                                />
                            </label>
                            {reviewError && (
                                <p role="alert" className="text-small text-destructive">
                                    {reviewError}
                                </p>
                            )}
                            {reviewNotice && (
                                <p role="status" className="text-small text-success">
                                    {reviewNotice}
                                </p>
                            )}
                            <Button
                                type="submit"
                                variant="cta"
                                loading={reviewSubmitting}
                            >
                                <Send aria-hidden="true" />
                                {reviewSubmitting
                                    ? t("Submitting...")
                                    : t("Submit review")}
                            </Button>
                            <p className="text-xs text-muted-foreground">
                                {t("Only customers who purchased this product can review it.")}
                            </p>
                        </form>
                    ) : (
                        <p className="rounded-xl border border-border bg-card p-4 text-small text-muted-foreground">
                            {t("Verify your email before submitting a review or question.")}{" "}
                            <Link
                                className="inline-flex min-h-10 items-center font-medium text-cta hover:text-cta-hover underline"
                                to="/verify-email"
                            >
                                {t("Verify email")}
                            </Link>
                        </p>
                    ) : (
                        <p className="rounded-xl border border-border bg-card p-4 text-small text-muted-foreground">
                            <Link
                                className="inline-flex min-h-10 items-center font-medium text-cta hover:text-cta-hover underline"
                                to="/login"
                            >
                                {t("Log in")}
                            </Link>
                            {" "}{t("to submit a review.")}
                        </p>
                    )}
                    {!hasReviews && (
                        <p className="rounded-xl border border-border bg-card p-4 text-small text-muted-foreground">
                            {t("No reviews yet. Be the first to share your experience.")}
                        </p>
                    )}
                </section>

                <section
                    aria-labelledby="questions-heading"
                    className="min-w-0 space-y-5"
                >
                    <div className="flex min-w-0 items-start gap-3">
                        <MessageCircleQuestion
                            className="mt-1 size-5 shrink-0 text-primary"
                            aria-hidden="true"
                        />
                        <div className="min-w-0">
                            <h2
                                id="questions-heading"
                                className="text-h3 font-bold tracking-tight"
                            >
                                {t("Questions & answers")}
                            </h2>
                            <p className="mt-1 text-small text-muted-foreground">
                                {t("Ask our team about this product.")}
                            </p>
                        </div>
                    </div>

                    {isAuthenticated ? user?.email_verified_at ? (
                        <form
                            onSubmit={submitQuestion}
                            className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-5"
                        >
                            <label className="flex min-w-0 flex-col gap-2 text-small font-medium">
                                {t("Your question")}
                                <Textarea
                                    required
                                    maxLength={1000}
                                    rows={3}
                                    value={questionText}
                                    onChange={(event) =>
                                        setQuestionText(event.target.value)
                                    }
                                />
                            </label>
                            {questionError && (
                                <p role="alert" className="text-small text-destructive">
                                    {questionError}
                                </p>
                            )}
                            {questionNotice && (
                                <p role="status" className="text-small text-success">
                                    {questionNotice}
                                </p>
                            )}
                            <Button
                                type="submit"
                                variant="cta"
                                loading={questionSubmitting}
                            >
                                <Send aria-hidden="true" />
                                {questionSubmitting
                                    ? t("Sending...")
                                    : t("Send question")}
                            </Button>
                        </form>
                    ) : (
                        <p className="rounded-xl border border-border bg-card p-4 text-small text-muted-foreground">
                            {t("Verify your email before submitting a review or question.")}{" "}
                            <Link
                                className="inline-flex min-h-10 items-center font-medium text-cta hover:text-cta-hover underline"
                                to="/verify-email"
                            >
                                {t("Verify email")}
                            </Link>
                        </p>
                    ) : (
                        <p className="rounded-xl border border-border bg-card p-4 text-small text-muted-foreground">
                            <Link
                                className="inline-flex min-h-10 items-center font-medium text-cta hover:text-cta-hover underline"
                                to="/login"
                            >
                                {t("Log in")}
                            </Link>
                            {" "}{t("to ask a question.")}
                        </p>
                    )}

                    {questions.length ? (
                        <div className="space-y-3">
                            {questions.map((question) => (
                                <article
                                    key={question.id}
                                    className="min-w-0 space-y-3 rounded-xl border border-border bg-card p-5"
                                >
                                    <div className="flex min-w-0 items-center justify-between gap-3">
                                        <p className="truncate font-semibold">
                                            {question.user}
                                        </p>
                                        <time className="shrink-0 text-xs text-muted-foreground">
                                            {question.created_at}
                                        </time>
                                    </div>
                                    <p className="whitespace-pre-wrap text-small">
                                        {question.question}
                                    </p>
                                    {question.answer ? (
                                        <div className="min-w-0 rounded-lg bg-muted/50 p-4">
                                            <p className="text-xs font-semibold tracking-wide text-cta uppercase">
                                                {t("Answer from PonnoKini")}
                                            </p>
                                            <p className="mt-2 whitespace-pre-wrap text-small">
                                                {question.answer}
                                            </p>
                                            {question.answered_by && (
                                                <p className="mt-2 text-xs text-muted-foreground">
                                                    {t("Answered by :name", {
                                                        name: question.answered_by,
                                                    })}
                                                </p>
                                            )}
                                        </div>
                                    ) : (
                                        <p className="text-small text-muted-foreground">
                                            {t("Waiting for the team to answer.")}
                                        </p>
                                    )}
                                </article>
                            ))}
                        </div>
                    ) : (
                        <EmptyState
                            title={t("No questions yet. Ask the first question.")}
                        />
                    )}
                </section>
            </section>

            <section aria-labelledby="recommendations-heading" className="min-w-0">
                <div className="mb-6 flex min-w-0 items-start gap-3">
                    <Sparkles
                        className="mt-1 size-5 shrink-0 text-primary"
                        aria-hidden="true"
                    />
                    <div className="min-w-0">
                        <h2
                            id="recommendations-heading"
                            className="text-h3 font-bold tracking-tight"
                        >
                            {t("You might also like")}
                        </h2>
                        <p className="mt-1 text-small text-muted-foreground">
                            {t("Relevant picks selected for this product.")}
                        </p>
                    </div>
                </div>
                {recommendationsLoading ? (
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                        {Array.from({ length: 4 }, (_, index) => (
                            <Skeleton
                                key={index}
                                className="aspect-4/5 w-full rounded-2xl"
                            />
                        ))}
                    </div>
                ) : recommendationsError ? (
                    <div role="status">
                        <EmptyState
                            icon={PackageOpen}
                            title={t(recommendationsError)}
                        />
                    </div>
                ) : recommendations.length ? (
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                        {recommendations.map((recommendedProduct) => (
                            <ProductCard
                                key={recommendedProduct.id}
                                product={recommendedProduct}
                            />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        icon={PackageOpen}
                        title={t("There are no related products to show right now.")}
                    />
                )}
            </section>

            <div className="fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-card p-3 shadow-lift md:hidden">
                <div className="mx-auto flex w-full min-w-0 max-w-shell items-center gap-3">
                    <div className="min-w-0 flex-1 truncate">
                        <PriceDisplay
                            price={cartPrice}
                            size="sm"
                            showOldPrice={false}
                            discount={0}
                        />
                    </div>
                    <AddToCartControl
                        product={product}
                        quantity={quantity}
                        className="shrink-0"
                    />
                </div>
            </div>
        </div>
    );
}
