import React from "react";
import { AppIcon } from "./icons";
import { Button } from "./ui/button";

export interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
}

export function Pagination({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50, 100]
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);

  const startItem = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, totalItems);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (safePage > 3) pages.push("...");
      const start = Math.max(2, safePage - 1);
      const end = Math.min(totalPages - 1, safePage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (safePage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="pagination-container">
      <div className="pagination-info text-xs text-muted-foreground">
        <span>
          Hiển thị <strong className="text-foreground">{startItem}</strong> -{" "}
          <strong className="text-foreground">{endItem}</strong> trong tổng số{" "}
          <strong className="text-foreground">{totalItems}</strong> dòng
        </span>
      </div>

      <div className="pagination-controls flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="h-8 px-2.5 text-xs"
        >
          <AppIcon name="ChevronDown" size={14} style={{ transform: "rotate(90deg)" }} />
          Trước
        </Button>

        {getPageNumbers().map((p, idx) => {
          if (p === "...") {
            return (
              <span key={`dots-${idx}`} className="px-1.5 text-xs text-muted-foreground">
                ...
              </span>
            );
          }
          const pageNum = p as number;
          const isActive = pageNum === safePage;
          return (
            <Button
              key={pageNum}
              type="button"
              variant={isActive ? "default" : "outline"}
              size="sm"
              onClick={() => onPageChange(pageNum)}
              className="h-8 min-w-[30px] px-2 text-xs tabular-nums"
            >
              {pageNum}
            </Button>
          );
        })}

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="h-8 px-2.5 text-xs"
        >
          Sau
          <AppIcon name="ChevronDown" size={14} style={{ transform: "rotate(-90deg)" }} />
        </Button>
      </div>

      {onPageSizeChange && (
        <div className="pagination-size flex items-center gap-2 text-xs text-muted-foreground">
          <span>Số dòng / trang:</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="h-8 rounded-md border border-solid border-border bg-card px-2 text-xs font-semibold text-foreground outline-none focus:ring-2 focus:ring-ring"
          >
            {pageSizeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
