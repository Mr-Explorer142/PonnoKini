import { useEffect, useRef, useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/useCartStore";
import { t } from "@/i18n";

export default function AddToCartButton({
    product,
    size = "default",
    className,
}) {
    const addItem = useCartStore((state) => state.addItem);
    const quantityInCart = useCartStore(
        (state) =>
            state.items.find((item) => item.product.id === product.id)
                ?.quantity ?? 0,
    );
    const [added, setAdded] = useState(false);
    const resetTimerRef = useRef(null);
    const stock = Number(product.stock) || 0;
    const unavailable = stock <= 0;
    const limitReached = quantityInCart >= stock;

    useEffect(
        () => () => window.clearTimeout(resetTimerRef.current),
        [],
    );

    const handleAdd = () => {
        if (unavailable || limitReached) return;
        addItem(product);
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
            <span aria-live="polite" aria-atomic="true" className="inline-flex min-w-0 items-center gap-2">
                {unavailable ? (
                    t("Out of stock")
                ) : limitReached ? (
                    t("Stock limit reached")
                ) : (
                    <>
                        {added ? (
                            <Check aria-hidden="true" />
                        ) : (
                            <ShoppingCart aria-hidden="true" />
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
