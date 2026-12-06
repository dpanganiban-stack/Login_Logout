"use client";

import { clearTokens, getUserId } from "@/lib/auth";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus, RefreshCw, Trash2, Pencil } from "lucide-react";
import { useAuthGuard } from "@/app/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { CONFIG } from "@/lib/contig";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface Category {
  category_id: number;
  category_name: string;
  description?: string | null;
  created_at?: string;
  updated_at?: string;
}

interface Product {
  product_id: number;
  product_name: string;
  product_price: number;
  id?: number;
  category_id?: number;
  created_at?: string;
  updated_at?: string;
}

type Section = "categories" | "products";

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });

  const [section, setSection] = useState<Section>("categories");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<number | null>(null);
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");

  const [products, setProducts] = useState<Product[]>([]);
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [productName, setProductName] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productCategoryId, setProductCategoryId] = useState("");

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiClient<Category[]>(CONFIG.ENDPOINTS.CATEGORIES, {
        method: "GET",
        requiresAuth: true,
      });
      setCategories(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiClient<Product[]>(CONFIG.ENDPOINTS.PRODUCTS, {
        method: "GET",
        requiresAuth: true,
      });
      setProducts(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to fetch products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isChecking) return;
    if (section === "categories") fetchCategories();
    if (section === "products") fetchProducts();
  }, [isChecking, section, fetchCategories, fetchProducts]);

  const refresh = () => {
    setSuccess("");
    if (section === "categories") fetchCategories();
    if (section === "products") fetchProducts();
  };

  const openCategoryCreate = () => {
    setEditingCategoryId(null);
    setCategoryName("");
    setCategoryDescription("");
    setCategoryFormOpen(true);
  };

  const openCategoryEdit = (category: Category) => {
    setEditingCategoryId(category.category_id);
    setCategoryName(category.category_name);
    setCategoryDescription(category.description ?? "");
    setCategoryFormOpen(true);
  };

  const submitCategoryForm = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    try {
      const body = { category_name: categoryName, description: categoryDescription || null };
      if (editingCategoryId !== null) {
        await apiClient(`${CONFIG.ENDPOINTS.CATEGORIES}/${editingCategoryId}`, {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify(body),
        });
        setSuccess("Category updated successfully.");
      } else {
        await apiClient(CONFIG.ENDPOINTS.CATEGORIES, {
          method: "POST",
          body: JSON.stringify(body),
        });
        setSuccess("Category created successfully.");
      }
      setCategoryFormOpen(false);
      await fetchCategories();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Category operation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCategory = async (id: number) => {
    if (!window.confirm(`Delete category #${id}?`)) return;
    try {
      await apiClient(`${CONFIG.ENDPOINTS.CATEGORIES}/${id}`, { method: "DELETE", requiresAuth: true });
      setSuccess("Category deleted successfully.");
      await fetchCategories();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete category.");
    }
  };

  const openProductCreate = () => {
    setEditingProductId(null);
    setProductName("");
    setProductPrice("");
    setProductCategoryId("");
    setProductFormOpen(true);
  };

  const openProductEdit = (product: Product) => {
    setEditingProductId(product.product_id);
    setProductName(product.product_name ?? "");
    setProductPrice(product.product_price?.toString() ?? "");
    setProductCategoryId(product.category_id?.toString() ?? "");
    setProductFormOpen(true);
  };

  const submitProductForm = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");
    const userId = getUserId();
    try {
      const body = {
        product_name: productName,
        product_price: Number(productPrice),
        id: userId ?? undefined,
        category_id: productCategoryId ? Number(productCategoryId) : undefined,
      };
      if (editingProductId !== null) {
        await apiClient(`${CONFIG.ENDPOINTS.PRODUCTS}/${editingProductId}`, {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify(body),
        });
        setSuccess("Product updated successfully.");
      } else {
        await apiClient(CONFIG.ENDPOINTS.PRODUCTS, {
          method: "POST",
          requiresAuth: true,
          body: JSON.stringify(body),
        });
        setSuccess("Product created successfully.");
      }
      setProductFormOpen(false);
      await fetchProducts();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Product operation failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteProduct = async (id: number) => {
    if (!window.confirm(`Delete product #${id}?`)) return;
    try {
      await apiClient(`${CONFIG.ENDPOINTS.PRODUCTS}/${id}`, { method: "DELETE", requiresAuth: true });
      setSuccess("Product deleted successfully.");
      await fetchProducts();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to delete product.");
    }
  };

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  if (isChecking) {
    return <div className="flex min-h-screen items-center justify-center">Verifying session...</div>;
  }

  return (
    <div className="min-h-screen p-6 md:p-8 bg-background">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex justify-between items-center border-b pb-4">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-sm text-muted-foreground">Manage backend records</p>
          </div>
          <Button variant="destructive" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </header>

        <div className="flex gap-2">
          {(["categories", "products"] as Section[]).map((item) => (
            <Button
              key={item}
              variant={section === item ? "default" : "outline"}
              onClick={() => {
                setSection(item);
                setError("");
                setSuccess("");
              }}
              className="capitalize"
            >
              {item}
            </Button>
          ))}
        </div>

        {error && <div className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">{error}</div>}
        {success && <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">{success}</div>}

        {section === "categories" && (
          <>
            {categoryFormOpen && (
              <Card>
                <CardHeader><CardTitle>{editingCategoryId ? "Update Category" : "Create Category"}</CardTitle></CardHeader>
                <CardContent>
                  <form onSubmit={submitCategoryForm} className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="categoryName">Category Name</Label>
                      <Input id="categoryName" value={categoryName} onChange={(event) => setCategoryName(event.target.value)} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="categoryDescription">Description</Label>
                      <Input id="categoryDescription" value={categoryDescription} onChange={(event) => setCategoryDescription(event.target.value)} />
                    </div>
                    <div className="flex justify-end gap-2 md:col-span-2">
                      <Button type="button" variant="outline" onClick={() => setCategoryFormOpen(false)}>Cancel</Button>
                      <Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save"}</Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div><CardTitle>Categories</CardTitle></div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={refresh} disabled={loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh</Button>
                  <Button onClick={openCategoryCreate}><Plus className="mr-2 h-4 w-4" />Create</Button>
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Category Name</TableHead><TableHead>Description</TableHead><TableHead>Created At</TableHead><TableHead>Updated At</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {loading ? <TableRow><TableCell colSpan={6} className="h-24 text-center">Loading...</TableCell></TableRow> :
                    categories.length === 0 ? <TableRow><TableCell colSpan={6} className="h-24 text-center">No categories found.</TableCell></TableRow> :
                    categories.map((category) => (
                      <TableRow key={category.category_id}>
                        <TableCell>{category.category_id}</TableCell><TableCell>{category.category_name}</TableCell><TableCell>{category.description ?? "-"}</TableCell>
                        <TableCell>{category.created_at ? new Date(category.created_at).toLocaleString() : "-"}</TableCell><TableCell>{category.updated_at ? new Date(category.updated_at).toLocaleString() : "-"}</TableCell>
                        <TableCell className="text-right"><div className="flex justify-end gap-2"><Button variant="secondary" size="sm" onClick={() => openCategoryEdit(category)}><Pencil className="mr-1 h-4 w-4" />Edit</Button><Button variant="destructive" size="sm" onClick={() => deleteCategory(category.category_id)}><Trash2 className="mr-1 h-4 w-4" />Delete</Button></div></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </>
        )}

        {section === "products" && (
          <>
            {productFormOpen && (
              <Card><CardHeader><CardTitle>{editingProductId ? "Update Product" : "Create Product"}</CardTitle></CardHeader><CardContent>
                <form onSubmit={submitProductForm} className="grid gap-4 md:grid-cols-3">
                  <div className="space-y-2"><Label htmlFor="productName">Product Name</Label><Input id="productName" value={productName} onChange={(event) => setProductName(event.target.value)} required /></div>
                  <div className="space-y-2"><Label htmlFor="productPrice">Product Price</Label><Input id="productPrice" type="number" step="0.01" value={productPrice} onChange={(event) => setProductPrice(event.target.value)} required /></div>
                  <div className="space-y-2"><Label htmlFor="productCategoryId">Category ID</Label><Input id="productCategoryId" type="number" value={productCategoryId} onChange={(event) => setProductCategoryId(event.target.value)} /></div>
                  <div className="flex justify-end gap-2 md:col-span-3"><Button type="button" variant="outline" onClick={() => setProductFormOpen(false)}>Cancel</Button><Button type="submit" disabled={submitting}>{submitting ? "Saving..." : "Save"}</Button></div>
                </form>
              </CardContent></Card>
            )}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between"><div><CardTitle>Products</CardTitle></div><div className="flex gap-2"><Button variant="outline" onClick={refresh} disabled={loading}><RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />Refresh</Button><Button onClick={openProductCreate}><Plus className="mr-2 h-4 w-4" />Create</Button></div></CardHeader>
              <CardContent><Table><TableHeader><TableRow><TableHead>ID</TableHead><TableHead>Product Name</TableHead><TableHead>Price</TableHead><TableHead>User ID</TableHead><TableHead>Category ID</TableHead><TableHead>Created At</TableHead><TableHead>Updated At</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                <TableBody>{loading ? <TableRow><TableCell colSpan={8} className="h-24 text-center">Loading...</TableCell></TableRow> : products.length === 0 ? <TableRow><TableCell colSpan={8} className="h-24 text-center">No products found.</TableCell></TableRow> : products.map((product) => (
                  <TableRow key={product.product_id}><TableCell>{product.product_id}</TableCell><TableCell>{product.product_name ?? "-"}</TableCell><TableCell>{product.product_price ?? "-"}</TableCell><TableCell>{product.id ?? "-"}</TableCell><TableCell>{product.category_id ?? "-"}</TableCell><TableCell>{product.created_at ? new Date(product.created_at).toLocaleString() : "-"}</TableCell><TableCell>{product.updated_at ? new Date(product.updated_at).toLocaleString() : "-"}</TableCell><TableCell className="text-right"><div className="flex justify-end gap-2"><Button variant="secondary" size="sm" onClick={() => openProductEdit(product)}><Pencil className="mr-1 h-4 w-4" />Edit</Button><Button variant="destructive" size="sm" onClick={() => deleteProduct(product.product_id)}><Trash2 className="mr-1 h-4 w-4" />Delete</Button></div></TableCell></TableRow>
                ))}</TableBody></Table></CardContent>
            </Card>
          </>
        )}

      </div>
    </div>
  );
}
