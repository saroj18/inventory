import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { ErrorState } from "@/components/common/error-state";
import { FormField } from "@/components/common/form-field";
import { PageLoader, Spinner } from "@/components/common/loading";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateProduct,
  useProduct,
  useProductCategories,
  useUpdateProduct,
} from "@/hooks/use-products";
import { getErrorMessage } from "@/lib/utils";
import type { ProductInput } from "@/types/product";
import { productFormSchema, type ProductFormValues } from "@/features/wholesaler/schemas";

const DEFAULT_VALUES: ProductFormValues = {
  name: "",
  sku: "",
  category: "",
  description: "",
  price: 0,
  stock: 0,
};

export function WholesalerProductFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const productQuery = useProduct(isEditing ? id : undefined);
  const categoriesQuery = useProductCategories();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: DEFAULT_VALUES,
  });

  useEffect(() => {
    if (!isEditing || !productQuery.data) return;
    const product = productQuery.data;
    reset({
      name: product.name,
      sku: product.sku,
      category: product.category,
      description: product.description ?? "",
      price: product.price,
      stock: product.stock ?? 0,
    });
  }, [isEditing, productQuery.data, reset]);

  const isSubmitting = createProduct.isPending || updateProduct.isPending;

  const onSubmit = handleSubmit(async (values) => {
    const input: ProductInput = {
      name: values.name,
      sku: values.sku,
      category: values.category,
      description: values.description ?? "",
      price: values.price,
      stock: values.stock,
    };

    try {
      if (isEditing && id) {
        await updateProduct.mutateAsync({ id, input });
        toast.success("Product updated");
      } else {
        await createProduct.mutateAsync(input);
        toast.success("Product created");
      }
      navigate("/wholesaler/products");
    } catch (submitError) {
      toast.error(getErrorMessage(submitError, "Unable to save product."));
    }
  });

  if (isEditing && productQuery.isLoading) {
    return <PageLoader label="Loading product…" />;
  }

  if (isEditing && (productQuery.isError || !productQuery.data)) {
    return (
      <div className="space-y-5">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-2">
          <ArrowLeft />
          Back
        </Button>
        <ErrorState
          message={getErrorMessage(productQuery.error, "Unable to load this product.")}
          onRetry={() => void productQuery.refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEditing ? "Edit product" : "Add product"}
        description={
          isEditing
            ? "Update product information and pricing."
            : "Create a new product to sell in your store."
        }
      />

      <form onSubmit={onSubmit} className="space-y-6" noValidate>
        <Card>
          <CardHeader>
            <CardTitle>Product information</CardTitle>
            <CardDescription>Core details shown to customers.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Product name" htmlFor="name" error={errors.name?.message} required>
                <Input
                  id="name"
                  placeholder="e.g. Organic cotton t-shirt"
                  aria-invalid={Boolean(errors.name)}
                  {...register("name")}
                />
              </FormField>

              <FormField label="SKU" htmlFor="sku" error={errors.sku?.message} required>
                <Input
                  id="sku"
                  placeholder="e.g. SKU-1024"
                  aria-invalid={Boolean(errors.sku)}
                  {...register("sku")}
                />
              </FormField>

              <FormField
                label="Category"
                htmlFor="category"
                error={errors.category?.message}
                description="Pick an existing category or type a new one."
                required
              >
                <Input
                  id="category"
                  list="product-category-options"
                  placeholder="e.g. Apparel"
                  aria-invalid={Boolean(errors.category)}
                  {...register("category")}
                />
                <datalist id="product-category-options">
                  {(categoriesQuery.data ?? []).map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </FormField>

              <FormField label="Price" htmlFor="price" error={errors.price?.message} required>
                <Input
                  id="price"
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="0.00"
                  aria-invalid={Boolean(errors.price)}
                  {...register("price", { valueAsNumber: true })}
                />
              </FormField>

              <FormField
                label="Stock"
                htmlFor="stock"
                error={errors.stock?.message}
                description={
                  isEditing
                    ? "Set the current stock quantity for this product."
                    : "Starting stock for this product."
                }
              >
                <Input
                  id="stock"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  aria-invalid={Boolean(errors.stock)}
                  {...register("stock", { valueAsNumber: true })}
                />
              </FormField>

            </div>

            <FormField
              label="Description"
              htmlFor="description"
              error={errors.description?.message}
            >
              <Textarea
                id="description"
                rows={4}
                placeholder="Describe the product, materials, sizing, etc."
                aria-invalid={Boolean(errors.description)}
                {...register("description")}
              />
            </FormField>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/wholesaler/products")}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Spinner /> : <Save />}
            {isEditing ? "Save changes" : "Create product"}
          </Button>
        </div>
      </form>
    </div>
  );
}