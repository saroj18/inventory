import { FC, useState } from "react";
import { Category } from "@/types/category";
import { DeleteIcon, EditIcon } from "lucide-react";
import { Table, TableHeader, TableRow, TableCell, TableBody } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface CategoriesTableProps {
  categories: Category[];
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  onRetry: () => void;
  onRowClick?: (category: Category) => void;
}

export const CategoriesTable: FC<CategoriesTableProps> = ({
  categories,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  onRowClick,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);

  const rowElements: JSX.Element[] = [];
  categories.map((category) => {
    const isSelected = selectedCategory?._id === category._id;
    rowElements.push(
      <TableRow
        key={category._id}
        onClick={() => onRowClick?.(category)}
        className={isSelected ? "bg-accent/20" : undefined}
      >
        <TableCell>{category.name}</TableCell>
        <TableCell>
          {category.parentId ? (
            <span>Subcategory</span>
          ) : (
            <span>Root category</span>
          )}
        </TableCell>
        <TableCell>
          <Badge
            variant={category.isActive ? "default" : "destructive"}
            size="sm"
          >
            {category.isActive ? "Active" : "Inactive"}
          </Badge>
        </TableCell>
        <TableCell className="flex gap-2">
          <Button
            size="icon"
            aria-label="Edit category"
            onClick={() => setSelectedCategory(category)}
          >
            <EditIcon />
          </Button>
          <Button
            size="icon"
            aria-label="Delete category"
            onClick={() => setSelectedCategory(category)}
            destructive
          >
            <DeleteIcon />
          </Button>
        </TableCell>
      </TableRow>
    );
    return rows;
  });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableCell>Name</TableCell>
          <TableCell>Parent</TableCell>
          <TableCell>Status</TableCell>
          <TableCell className="flex">Actions</TableCell>
        </TableRow>
      </TableHeader>
      <TableBody>
        {isLoading ? (
          <TableRow>
            <TableCell colSpan={4}>Loading...</TableCell>
          </TableBody>
        ) : null}
        {isError ? (
          <TableRow>
            <TableCell colSpan={4} className="text-error">
              {errorMessage}
            </TableBody>
        ) : null}
        {rows}
      </TableBody>
    </Table>
  );
};