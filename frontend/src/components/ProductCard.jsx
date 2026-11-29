import { useState } from "react";
import { Link } from "react-router-dom";
import { PackageOpen } from "lucide-react";
import AddToCartButton from "@/components/AddToCartButton";
import PriceDisplay from "@/components/PriceDisplay";
import RatingStars from "@/components/RatingStars";
import { Badge } from "@/components/ui/badge";
import { t } from "@/i18n";

function ProductImage({ product, outOfStock }) {
    const [imageFailed, setImageFailed] = useState(false);
    const showImage = Boolean(product.image_url) && !imageFailed;

    return (
        <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-muted">
            {showImage ? (
                <img
                    src={product.image_url}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-200 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
                    onError={() => setImageFailed(true)}
                />
            ) : (
                <PackageOpen
                    className="size-12 text-muted-foreground/50"
                    aria-hidden="true"
                />
            )}
            {outOfStock && (
                <Badge
                    variant="secondary"
                    className="absolute bottom-2 left-2 max-w-[calc(100%-1rem)] shadow-soft"
                >
                    {t("Out of stock")}
                </Badge>
            )}
        </div>
    );
}

export default function ProductCard({ product, badge }) {
    const outOfStock = !(Number(product.stock) > 0);

    return (
        <article className="group flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-soft transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lift motion-reduce:transform-none motion-reduce:transition-none">
            <Link
                to={`/products/${product.id}`}
                className="flex min-w-0 flex-1 flex-col focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
                <div className="relative w-full min-w-0">
                    <ProductImage product={product} outOfStock={outOfStock} />
                    {badge && (
                        <Badge
                            variant="cta"
                            className="absolute top-2 left-2 max-w-[calc(100%-1rem)] truncate shadow-soft"
                        >
                            {badge}
                        </Badge>
                    )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2 p-3 sm:p-4">
                    {product.category?.name && (
                        <p className="truncate text-caption text-muted-foreground">
                            {t(product.category.name)}
                        </p>
                    )}
                    <h3 className="line-clamp-2 min-h-10 text-small font-semibold text-foreground sm:text-body">
                        {product.name}
                    </h3>
                    <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                        <PriceDisplay
                            price={product.discount_price ?? product.price}
                            oldPrice={product.price}
                            className="min-w-0"
                        />
                        <RatingStars
                            value={product.average_rating}
                            className="shrink-0"
                        />
                    </div>
                    <p
                        className={`text-caption ${
                            outOfStock
                                ? "font-medium text-destructive"
                                : "text-muted-foreground"
                        }`}
                    >
                        {outOfStock
                            ? t("Out of stock")
                            : t(":count in stock", { count: product.stock })}
                    </p>
                </div>
            </Link>
            <div className="mt-auto px-3 pb-3 sm:px-4 sm:pb-4">
                <AddToCartButton product={product} className="w-full" />
            </div>
        </article>
    );
}
