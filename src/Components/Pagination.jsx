import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({
  page,
  totalItems,
  pageSize,
  onPageChange,
  darkMode,
  label = "items"
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);

  if (totalItems <= pageSize) {
    return null;
  }

  return (
    <div
      className={`flex flex-col gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:justify-between ${
        darkMode ? "border-slate-800" : "border-slate-100"
      }`}
    >
      <p className={`text-sm font-semibold ${darkMode ? "text-slate-400" : "text-slate-500"}`}>
        Showing {start}-{end} of {totalItems} {label}
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${
            darkMode
              ? "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
          aria-label="Previous page"
        >
          <ChevronLeft size={17} />
        </button>

        <span className={`rounded-lg px-3 py-2 text-sm font-bold ${darkMode ? "bg-slate-900 text-slate-200" : "bg-slate-100 text-slate-700"}`}>
          {page} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45 ${
            darkMode
              ? "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
          aria-label="Next page"
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
