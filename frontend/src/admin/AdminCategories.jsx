import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
    Loading,
    Notice,
    PageHeading,
    Pagination,
    Panel,
} from "./AdminShared";

const cellClassName = "px-3 py-3 sm:px-4";

export default function AdminCategories() {
    const [categories, setCategories] = useState([]);
    const [meta, setMeta] = useState(null);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [editing, setEditing] = useState(null);
    const [name, setName] = useState("");

    const loadCategories = useCallback(async (signal) => {
        try {
            const response = await api.get("/admin/categories", {
                params: { page },
                signal,
            });
            setCategories(response.data.data ?? []);
            setMeta(response.data.meta ?? null);
            setError("");
        } catch (requestError) {
            if (!signal?.aborted) {
                setError(
                    requestError.response?.data?.message ||
                        "Categories could not be loaded.",
                );
            }
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        const controller = new AbortController();
        void Promise.resolve().then(() => {
            if (!controller.signal.aborted) loadCategories(controller.signal);
        });
        return () => controller.abort();
    }, [loadCategories]);

    const resetForm = () => {
        setEditing(null);
        setName("");
    };

    const saveCategory = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError("");
        setNotice("");
        try {
            setLoading(true);
            if (editing) {
                await api.put(`/categories/${editing.id}`, { name });
                setNotice("Category updated.");
            } else {
                await api.post("/categories", { name });
                setNotice("Category created.");
                setPage(1);
            }
            resetForm();
            await loadCategories();
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    "The category could not be saved.",
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteCategory = async (category) => {
        if (!window.confirm(`Delete "${category.name}"?`)) return;
        setError("");
        setNotice("");
        try {
            await api.delete(`/categories/${category.id}`);
            setNotice("Category deleted.");
            setLoading(true);
            await loadCategories();
        } catch (requestError) {
            setError(
                requestError.response?.data?.message ||
                    "The category could not be deleted.",
            );
        }
    };

    return (
        <div className="min-w-0 space-y-6">
            <PageHeading
                title="Categories"
                description="Organize products into storefront categories."
            />
            <Notice>{error}</Notice>
            <Notice variant="success">{notice}</Notice>
            <Panel
                title={editing ? "Edit category" : "Add a category"}
                description="Categories group products on the storefront."
            >
                <form onSubmit={saveCategory} className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end">
                    <Field
                        label="Category name"
                        htmlFor="admin-category-name"
                        required
                        className="min-w-0 flex-1 sm:max-w-sm"
                    >
                        <Input
                            id="admin-category-name"
                            required
                            maxLength={255}
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Category name"
                            aria-label="Category name"
                        />
                    </Field>
                    <div className="flex flex-wrap gap-2 sm:shrink-0">
                        <Button type="submit" variant="cta" loading={saving}>
                            {editing ? <Pencil /> : <Plus />}
                            {saving ? "Saving..." : editing ? "Save category" : "Add category"}
                        </Button>
                        {editing && (
                            <Button type="button" variant="outline" onClick={resetForm}>
                                Cancel
                            </Button>
                        )}
                    </div>
                </form>
            </Panel>

            {loading ? (
                <Loading label="Loading categories..." />
            ) : categories.length ? (
                <AdminTable minWidthClass="min-w-[520px]">
                    <TableHeader className="bg-muted/70 text-xs uppercase text-muted-foreground">
                        <TableRow className="hover:bg-transparent">
                            <TableHead className={`${cellClassName} font-semibold`}>Category</TableHead>
                            <TableHead className={`${cellClassName} font-semibold`}>Products</TableHead>
                            <TableHead className={`${cellClassName} text-right font-semibold`}>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {categories.map((category) => (
                            <TableRow key={category.id}>
                                <TableCell className={`${cellClassName} min-w-0`}>
                                    <span
                                        className="block min-w-0 truncate font-medium"
                                        title={category.name}
                                    >
                                        {category.name}
                                    </span>
                                </TableCell>
                                <TableCell className={cellClassName}>
                                    <div className="flex items-center gap-2">
                                        <span className="tabular-nums text-muted-foreground">
                                            {category.products_count}
                                        </span>
                                        {category.products_count === 0 && (
                                            <Badge variant="outline">Empty</Badge>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className={`${cellClassName} text-right`}>
                                    <div className="flex justify-end gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => {
                                                setEditing(category);
                                                setName(category.name);
                                            }}
                                        >
                                            <Pencil /> Edit
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            disabled={category.products_count > 0}
                                            title={category.products_count ? "Remove or move its products first" : undefined}
                                            onClick={() => deleteCategory(category)}
                                        >
                                            <Trash2 /> Delete
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </AdminTable>
            ) : (
                <EmptyState>No categories have been created.</EmptyState>
            )}
            <Pagination
                meta={meta}
                page={page}
                setPage={(nextPage) => {
                    setLoading(true);
                    setPage(nextPage);
                }}
            />
        </div>
    );
}
