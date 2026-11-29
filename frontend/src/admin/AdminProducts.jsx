import { useCallback, useEffect, useState } from "react";
import {
    Bot,
    ImagePlus,
    Pencil,
    Plus,
    Search,
    Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import api from "@/api/axios";
import {
    AdminTable,
    EmptyState,
    Field,
    FilterBar,
    Loading,
    Notice,
    PageHeading,
    Pagination,
    Panel,
} from "./AdminShared";
import { formatPrice } from "./AdminFormat";

const blankProduct = {
    name: "",
    description: "",
    price: "",
    discount_price: "",
    stock: "3",
    category_id: "",
};

const noSelectionValue = "__none__";
const cellClassName = "px-3 py-3 sm:px-4";

function StockBadge({ stock }) {
    const quantity = Number(stock ?? 0);

    if (quantity <= 0) {
        return (
            <Badge
                variant="outline"
                className="border-destructive/30 bg-destructive/10 text-destructive"
            >
                Out of stock
            </Badge>
        );
    }

    if (quantity <= 5) {
        return (
            <Badge
                variant="outline"
                className="border-warning/30 bg-warning/10 text-warning-foreground dark:text-warning"
            >
                Low stock
            </Badge>
        );
    }

    return (
        <Badge
            variant="outline"
            className="border-success/30 bg-success/10 text-success"
        >
            In stock
        </Badge>
    );
}

function messageFrom(error, fallback) {
    const validationMessage = Object.values(error.response?.data?.errors ?? {})
        .flat()
        .at(0);
    return validationMessage || error.response?.data?.message || fallback;
}

export default function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [filters, setFilters] = useState({ search: "", category_id: "", stock: "" });
    const [applied, setApplied] = useState({ search: "", category_id: "", stock: "" });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [draft, setDraft] = useState(blankProduct);
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [saving, setSaving] = useState(false);
    const [generatingDescription, setGeneratingDescription] = useState(false);

    const loadProducts = useCallback(async (signal) => {
        try {
            const response = await api.get("/admin/products", {
                params: { ...applied, page },
                signal,
            });
            setProducts(response.data.data ?? []);
            setMeta(response.data.meta ?? null);
        } catch (requestError) {
            if (!signal?.aborted) {
                setError(
                    requestError.response?.data?.message ||
                        "Products could not be loaded.",
                );
            }
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, [applied, page]);

    useEffect(() => {
        const controller = new AbortController();
        void Promise.resolve().then(() => {
            if (!controller.signal.aborted) loadProducts(controller.signal);
        });
        return () => controller.abort();
    }, [loadProducts]);

    useEffect(() => {
        const controller = new AbortController();
        api.get("/admin/categories", { params: { page: 1 }, signal: controller.signal })
            .then((response) => setCategories(response.data.data ?? []))
            .catch((requestError) => {
                if (!controller.signal.aborted) {
                    setError(
                        requestError.response?.data?.message ||
                            "Categories could not be loaded.",
                    );
                }
            });
        return () => controller.abort();
    }, []);

    const startCreate = () => {
        setEditing(null);
        setDraft({ ...blankProduct, category_id: categories[0]?.id ?? "" });
        setImage(null);
        setImagePreview(null);
        setRemoveImage(false);
        setNotice("");
        setError("");
        setFormOpen(true);
    };

    const startEdit = (product) => {
        setEditing(product);
        setDraft({
            name: product.name,
            description: product.description,
            price: product.price,
            discount_price: product.discount_price ?? "",
            stock: product.stock ?? 0,
            category_id: product.category?.id ?? "",
        });
        setImage(null);
        setImagePreview(product.image_url ?? null);
        setRemoveImage(false);
        setNotice("");
        setError("");
        setFormOpen(true);
    };

    const saveProduct = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");
        const data = new FormData();
        Object.entries(draft).forEach(([key, value]) => data.append(key, value));
        if (image) data.append("image", image);
        data.append("remove_image", removeImage ? "1" : "0");

        try {
            const endpoint = editing ? `/products/${editing.id}` : "/products";
            await api.post(endpoint, data, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setFormOpen(false);
            setNotice(editing ? "Product updated." : "Product created.");
            setLoading(true);
            await loadProducts();
        } catch (requestError) {
            setError(messageFrom(requestError, "The product could not be saved."));
        } finally {
            setSaving(false);
        }
    };

    const generateDescription = async () => {
        if (!draft.name.trim()) {
            setError("Enter a product name before generating a description.");
            return;
        }
        setGeneratingDescription(true);
        setError("");
        try {
            const response = await api.post("/ai/generate-description", {
                product_name: draft.name,
                features: draft.description,
                tone: "professional",
            });
            setDraft((current) => ({ ...current, description: response.data.description }));
        } catch (requestError) {
            setError(messageFrom(requestError, "A description could not be generated."));
        } finally {
            setGeneratingDescription(false);
        }
    };

    const selectImage = (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;

        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result !== "string") {
                setError("The selected image could not be previewed.");
                return;
            }
            setImage(file);
            setImagePreview(reader.result);
            setRemoveImage(false);
            setError("");
        };
        reader.onerror = () => setError("The selected image could not be read.");
        reader.readAsDataURL(file);
    };

    const clearImage = () => {
        setImage(null);
        setImagePreview(null);
        setRemoveImage(Boolean(editing?.image_url));
    };

    const undoImageRemoval = () => {
        setImagePreview(editing?.image_url ?? null);
        setRemoveImage(false);
    };

    const deleteProduct = async (product) => {
        if (!window.confirm(`Delete "${product.name}"?`)) return;
        setError("");
        setNotice("");
        try {
            await api.delete(`/products/${product.id}`);
            setNotice("Product deleted.");
            setLoading(true);
            await loadProducts();
        } catch (requestError) {
            setError(messageFrom(requestError, "The product could not be deleted."));
        }
    };

    const applyFilters = (event) => {
        event.preventDefault();
        setLoading(true);
        setPage(1);
        setApplied({ ...filters, search: filters.search.trim() });
    };

    const changePage = (nextPage) => {
        setLoading(true);
        setPage(nextPage);
    };

    return (
        <div className="min-w-0 space-y-6">
            <PageHeading
                title="Products"
                description="Manage product details, pricing, images, and inventory."
                action={
                    <Button type="button" onClick={startCreate}>
                        <Plus /> Add product
                    </Button>
                }
            />
            <Notice>{error}</Notice>
            <Notice variant="success">{notice}</Notice>

            {formOpen && (
                <Panel
                    title={editing ? "Edit product" : "Create product"}
                    description="Manage the details customers see for this product."
                    action={
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setFormOpen(false)}
                        >
                            Close
                        </Button>
                    }
                >
                    <form onSubmit={saveProduct} className="grid gap-x-5 gap-y-4 md:grid-cols-2">
                        <Field label="Product name" htmlFor="admin-product-name" required>
                            <Input
                                id="admin-product-name"
                                required
                                maxLength={255}
                                value={draft.name}
                                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                            />
                        </Field>
                        <Field label="Category" htmlFor="admin-product-category" required>
                            <Select
                                required
                                value={draft.category_id || noSelectionValue}
                                onValueChange={(value) =>
                                    setDraft({
                                        ...draft,
                                        category_id: value === noSelectionValue ? "" : value,
                                    })
                                }
                            >
                                <SelectTrigger id="admin-product-category" className="w-full">
                                    <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={noSelectionValue}>Select category</SelectItem>
                                    {categories.map((category) => (
                                        <SelectItem key={category.id} value={String(category.id)}>
                                            {category.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                        <Field label="Price (৳)" htmlFor="admin-product-price" required>
                            <Input
                                id="admin-product-price"
                                required
                                type="number"
                                min="0"
                                step="1"
                                value={draft.price}
                                onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                            />
                        </Field>
                        <Field
                            label="Discount price (৳, optional)"
                            htmlFor="admin-product-discount-price"
                            hint="Leave blank for no discount. Must not exceed the regular price."
                        >
                            <Input
                                id="admin-product-discount-price"
                                type="number"
                                min="0"
                                step="1"
                                max={draft.price || undefined}
                                value={draft.discount_price}
                                onChange={(event) =>
                                    setDraft({
                                        ...draft,
                                        discount_price: event.target.value,
                                    })
                                }
                            />
                        </Field>
                        <Field label="Stock quantity" htmlFor="admin-product-stock" required>
                            <Input
                                id="admin-product-stock"
                                required
                                type="number"
                                min="0"
                                step="1"
                                value={draft.stock}
                                onChange={(event) => setDraft({ ...draft, stock: event.target.value })}
                            />
                        </Field>
                        <div className="min-w-0 space-y-2 md:col-span-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <Label
                                    htmlFor="admin-product-description"
                                    className="text-small text-muted-foreground"
                                >
                                    Description <span className="text-cta">*</span>
                                </Label>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    loading={generatingDescription}
                                    onClick={generateDescription}
                                >
                                    {!generatingDescription && <Bot />}
                                    {generatingDescription
                                        ? "Generating description..."
                                        : "Generate description with Gemini"}
                                </Button>
                            </div>
                            <Textarea
                                id="admin-product-description"
                                required
                                rows={5}
                                value={draft.description}
                                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                            />
                        </div>
                        <section
                            aria-label="Product image"
                            className="min-w-0 space-y-3 rounded-2xl border border-border bg-muted/20 p-4 md:col-span-2"
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h4 className="text-small font-semibold">Product image</h4>
                                    <p className="mt-1 text-caption text-muted-foreground">
                                        Upload an image for this product.
                                    </p>
                                </div>
                                {(imagePreview || removeImage) && (
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        onClick={removeImage ? undoImageRemoval : clearImage}
                                    >
                                        <Trash2 />
                                        {removeImage ? "Undo image removal" : "Remove image"}
                                    </Button>
                                )}
                            </div>
                            <div className="flex min-w-0 flex-wrap items-start gap-4">
                                {imagePreview ? (
                                    <img
                                        src={imagePreview}
                                        alt={`${draft.name || "Product"} preview`}
                                        className="aspect-square w-32 max-w-full shrink-0 rounded-xl border border-border bg-background object-cover sm:w-36"
                                    />
                                ) : (
                                    <div className="grid aspect-square w-32 max-w-full shrink-0 place-items-center rounded-xl border border-dashed border-border bg-background p-4 text-center text-caption text-muted-foreground sm:w-36">
                                        <span>
                                            <ImagePlus aria-hidden="true" className="mx-auto mb-2 size-6" />
                                            No image selected
                                        </span>
                                    </div>
                                )}
                                <div className="min-w-0 flex-1 space-y-2">
                                    <Field
                                        label={image ? "Choose another image" : "Upload image"}
                                        htmlFor="admin-product-image"
                                    >
                                        <Input
                                            id="admin-product-image"
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            onChange={selectImage}
                                            className="h-auto min-h-10 cursor-pointer py-2 file:mr-3 file:h-8 file:rounded-md file:border-0 file:bg-secondary file:px-3 file:text-sm file:font-medium file:text-foreground"
                                        />
                                    </Field>
                                    {image && (
                                        <p className="break-all text-caption text-muted-foreground">
                                            {image.name} · {(image.size / 1024).toFixed(0)} KB
                                        </p>
                                    )}
                                    {removeImage && (
                                        <p className="text-caption text-warning-foreground dark:text-warning">
                                            The image will be removed when you save this product.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </section>
                        <div className="flex flex-wrap gap-2 pt-1 md:col-span-2">
                            <Button
                                type="submit"
                                variant="cta"
                                loading={saving}
                                disabled={categories.length === 0}
                            >
                                {saving ? "Saving..." : editing ? "Save changes" : "Create product"}
                            </Button>
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                Cancel
                            </Button>
                        </div>
                    </form>
                </Panel>
            )}

            <form onSubmit={applyFilters} className="min-w-0">
                <FilterBar>
                    <Field label="Search" htmlFor="admin-product-search">
                        <span className="relative block">
                            <Search
                                aria-hidden="true"
                                className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            />
                            <Input
                                id="admin-product-search"
                                value={filters.search}
                                onChange={(event) => setFilters({ ...filters, search: event.target.value })}
                                placeholder="Product name or description"
                                className="pl-9"
                            />
                        </span>
                    </Field>
                    <Field label="Category" htmlFor="admin-product-filter-category">
                        <Select
                            value={filters.category_id || noSelectionValue}
                            onValueChange={(value) =>
                                setFilters({
                                    ...filters,
                                    category_id: value === noSelectionValue ? "" : value,
                                })
                            }
                        >
                            <SelectTrigger id="admin-product-filter-category" className="w-full">
                                <SelectValue placeholder="All categories" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={noSelectionValue}>All categories</SelectItem>
                                {categories.map((category) => (
                                    <SelectItem key={category.id} value={String(category.id)}>
                                        {category.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>
                    <Field label="Inventory" htmlFor="admin-product-filter-stock">
                        <Select
                            value={filters.stock || noSelectionValue}
                            onValueChange={(value) =>
                                setFilters({
                                    ...filters,
                                    stock: value === noSelectionValue ? "" : value,
                                })
                            }
                        >
                            <SelectTrigger id="admin-product-filter-stock" className="w-full">
                                <SelectValue placeholder="All stock levels" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={noSelectionValue}>All stock levels</SelectItem>
                                <SelectItem value="low">Low stock (5 or fewer)</SelectItem>
                                <SelectItem value="in_stock">In stock</SelectItem>
                                <SelectItem value="out_of_stock">Out of stock</SelectItem>
                            </SelectContent>
                        </Select>
                    </Field>
                    <Button type="submit">Apply filters</Button>
                </FilterBar>
            </form>

            {loading ? (
                <Loading label="Loading products..." />
            ) : products.length ? (
                <AdminTable minWidthClass="min-w-[760px]">
                    <TableHeader className="bg-muted/70 text-xs uppercase text-muted-foreground">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className={`${cellClassName} font-semibold`}>Product</TableHead>
                            <TableHead className={`${cellClassName} font-semibold`}>Category</TableHead>
                            <TableHead className={`${cellClassName} font-semibold`}>Price</TableHead>
                            <TableHead className={`${cellClassName} font-semibold`}>Stock</TableHead>
                            <TableHead className={`${cellClassName} text-right font-semibold`}>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {products.map((product) => (
                            <TableRow key={product.id}>
                                <TableCell className={`${cellClassName} min-w-0`}>
                                    <div className="flex min-w-0 items-center gap-3">
                                        {product.image_url ? (
                                            <img
                                                src={product.image_url}
                                                alt=""
                                                className="aspect-square size-10 shrink-0 rounded-lg object-cover"
                                            />
                                        ) : (
                                            <div className="grid aspect-square size-10 shrink-0 place-items-center rounded-lg bg-muted">
                                                <ImagePlus aria-hidden="true" className="size-4 text-muted-foreground" />
                                            </div>
                                        )}
                                        <span className="block min-w-0 truncate font-medium" title={product.name}>
                                            {product.name}
                                        </span>
                                    </div>
                                </TableCell>
                                <TableCell className={cellClassName}>
                                    <span className="block max-w-[11rem] truncate text-muted-foreground" title={product.category?.name}>
                                        {product.category?.name}
                                    </span>
                                </TableCell>
                                <TableCell className={`${cellClassName} font-medium tabular-nums`}>
                                    {product.discount_price !== null &&
                                    product.discount_price !== undefined ? (
                                        <span className="flex flex-col">
                                            <span className="text-foreground">
                                                {formatPrice(product.discount_price)}
                                            </span>
                                            <span className="text-xs text-muted-foreground line-through">
                                                {formatPrice(product.price)}
                                            </span>
                                        </span>
                                    ) : (
                                        formatPrice(product.price)
                                    )}
                                </TableCell>
                                <TableCell className={cellClassName}>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-medium tabular-nums">{product.stock}</span>
                                        <StockBadge stock={product.stock} />
                                    </div>
                                </TableCell>
                                <TableCell className={`${cellClassName} text-right`}>
                                    <div className="flex justify-end gap-2">
                                        <Button type="button" variant="outline" size="sm" onClick={() => startEdit(product)}>
                                            <Pencil /> Edit
                                        </Button>
                                        <Button type="button" variant="destructive" size="sm" onClick={() => deleteProduct(product)}>
                                            <Trash2 /> Delete
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </AdminTable>
            ) : (
                <EmptyState>No products match these filters.</EmptyState>
            )}
            <Pagination meta={meta} page={page} setPage={changePage} />
        </div>
    );
}
