import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Search, Tag,
  ChevronLeft, ChevronRight, CheckCircle, XCircle, Plus, Edit
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { activeCategory, disableCategory, getCategoryPage } from "../../services/CategoryService";
import type { Category } from "../../models/Categories";
import ModalForm from "../../components/admin/categories/ModalForm";

const TableHeader = () => (
  <thead className="bg-gray-50 border-b border-gray-100">
    <tr>
      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">STT</th>
      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Tên danh mục</th>
      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Trạng thái</th>
      <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Hành động</th>
    </tr>
  </thead>
);

const SkeletonRow = () => (
  <tr>
    <td colSpan={4} className="py-4">
      <div className="animate-pulse flex space-x-4">
        <div className="flex-1 space-y-4 py-1">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    </td>
  </tr>
);

const EmptyRow = () => (
  <tr><td colSpan={4} className="text-center py-10">Không có danh mục nào.</td></tr>
);

const CategoryRow = ({
  category, index, currentPage, limit, onToggleStatus, onEdit
}: {
  category: Category;
  index: number;
  currentPage: number;
  limit: number;
  onToggleStatus: (category: Category) => void;
  onEdit: (category: Category) => void;
}) => (
  <tr>
    <td className="px-4 py-2">{currentPage * limit + index + 1}</td>
    <td className="px-4 py-2">{category.name}</td>
    <td className="px-4 py-2">
      <span className={`px-2 py-1 rounded text-xs font-semibold ${category.status ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
        {category.status ? "Hoạt động" : "Tạm khóa"}
      </span>
    </td>
    <td className="px-4 py-2 flex gap-2">
      <button
        onClick={() => onEdit(category)}
        className="text-blue-600 flex items-center gap-1"
        title="Chỉnh sửa"
      >
        <Edit className="w-4 h-4" /> Sửa
      </button>
      <button
        onClick={() => onToggleStatus(category)}
        className={category.status ? "text-red-600 flex items-center gap-1" : "text-green-600 flex items-center gap-1"}
        title={category.status ? "Khóa" : "Mở lại"}
      >
        {category.status ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
        {category.status ? "Khóa" : "Mở lại"}
      </button>
    </td>
  </tr>
);

const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

const ContentCategories: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [totalPage, setTotalPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [localSearch, setLocalSearch] = useState(searchParams.get("keyword") || "");
  const debouncedSearch = useDebounce(localSearch, 500);
  const currentPage = parseInt(searchParams.get("page") || "0", 10);
  const limit = parseInt(searchParams.get("limit") || "5", 10);
  const status = searchParams.get("status") || "all";
  const [modalState, setModalState] = useState<{mode: "create"|"update", open: boolean, data?: Category | null}>({mode:"create", open:false});

  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {
        page: currentPage,
        limit,
        keyword: debouncedSearch,
      };
      if (status !== "all") {
        params.status = status === "active";
      }
      const res = await getCategoryPage(params);
      setCategories(res.categoryList || []);
      setTotalPage(res.totalPage || 1);
      setTotalItems(res.totalItems || 0);
    } catch {
      setCategories([]);
      setTotalPage(1);
      setTotalItems(0);
    } finally {
      setLoading(false);
    }
  }, [currentPage, limit, status, debouncedSearch]);

  // Reset về page 0 khi filter/search đổi
  useEffect(() => {
    setSearchParams({ page: "0", limit: String(limit), keyword: debouncedSearch, status });
    // eslint-disable-next-line
  }, [debouncedSearch, status, limit]);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleFilterChange = (key: string, value: string) => {
    if (key === "keyword") setLocalSearch(value);
    else setSearchParams({ page: "0", limit: String(limit), keyword: debouncedSearch, status: value });
  };

  const handleLimitChange = (value: number) => {
    setSearchParams({ page: "0", limit: String(value), keyword: debouncedSearch, status });
  };

  const handlePageChange = (page: number) => {
    setSearchParams({ page: String(page), limit: String(limit), keyword: debouncedSearch, status });
  };

  const handleClearFilters = () => {
    setLocalSearch("");
    setSearchParams({ page: "0", limit: "5", keyword: "", status: "all" });
  };

  // Action handlers
  const handleToggleStatus = async (category: Category) => {
    if (!window.confirm(`Bạn có chắc muốn ${category.status ? "khóa" : "mở lại"} danh mục này?`)) return;
    try {
      if (category.status) await disableCategory(category.id);
      else await activeCategory(category.id);
      fetchCategories();
    } catch {
      alert("Có lỗi khi cập nhật trạng thái!");
    }
  };

  const handleEdit = (category: Category) => {
    setModalState({mode:"update", open:true, data:category});
  };

  return (
    <div className="p-6">
      <div className="mb-6 flex justify-between items-center">
        <div className="flex gap-3 items-center">
          <div className="p-2 bg-blue-600 rounded">
            <Tag className="text-white w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold">Danh mục bài viết</h1>
        </div>
        <button
          onClick={() => setModalState({mode:"create", open:true, data:null})}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" /> Thêm danh mục
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
        <div className="flex gap-4 flex-wrap">
          <div className="relative w-full md:w-1/4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Tìm kiếm..."
              value={localSearch}
              onChange={e => handleFilterChange("keyword", e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            className="px-7 py-2 border border-gray-200 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={status}
            onChange={e => handleFilterChange("status", e.target.value)}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Tạm khóa</option>
          </select>
          <select
            className="px-5 py-2 border border-gray-200 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={limit}
            onChange={e => handleLimitChange(Number(e.target.value))}
          >
            <option value={5}>Hiển thị 5</option>
            <option value={10}>Hiển thị 10</option>
            <option value={15}>Hiển thị 15</option>
            <option value={20}>Hiển thị 20</option>
          </select>
          <button
            className="px-8 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
            onClick={handleClearFilters}
          >
            Xóa bộ lọc
          </button>
        </div>
      </div>

      <div className="bg-white border rounded overflow-x-auto">
        <table className="min-w-full table-auto divide-y divide-gray-200">
          <TableHeader />
          <tbody>
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
              : categories.length === 0
                ? <EmptyRow />
                : categories.map((cat, idx) => (
                  <CategoryRow
                    key={cat.id}
                    category={cat}
                    index={idx}
                    currentPage={currentPage}
                    limit={limit}
                    onToggleStatus={handleToggleStatus}
                    onEdit={handleEdit}
                  />
                ))}
          </tbody>
        </table>

        {/* Pagination */}
        {!loading && categories.length > 0 && (
          <div className="px-6 py-4 flex items-center justify-between">
            <span className="text-sm text-gray-700">
              Hiển thị {currentPage * limit + 1} - {Math.min((currentPage + 1) * limit, totalItems)} / {totalItems} danh mục
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
                aria-label="Trang trước"
                className="p-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPage }, (_, i) => (
                <button
                  key={i}
                  onClick={() => handlePageChange(i)}
                  aria-label={`Trang ${i + 1}`}
                  className={`px-3 py-2 rounded text-sm transition-colors ${
                    currentPage === i
                      ? 'bg-blue-600 text-white'
                      : 'border hover:bg-gray-50'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => handlePageChange(Math.min(totalPage - 1, currentPage + 1))}
                disabled={currentPage === totalPage - 1}
                aria-label="Trang sau"
                className="p-2 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      {/* MODAL */}
      {modalState.open && (
        <ModalForm
          mode={modalState.mode}
          onClose={() => setModalState(ms => ({ ...ms, open: false }))}
          onSuccess={() => { setModalState(ms => ({ ...ms, open: false })); fetchCategories(); }}
          initialData={modalState.mode === "update" ? modalState.data : null}
        />
      )}
    </div>
  );
};

export default ContentCategories;
