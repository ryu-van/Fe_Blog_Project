import React, { useEffect, useRef, useState } from "react";
import { createCategory, updateCategory } from "../../../services/CategoryService";
import type { Category } from "../../../models/Categories";

interface ModalFormProps {
  mode: "create" | "update";
  onClose: () => void;
  onSuccess: () => void;
  initialData?: Category | null;
}

const ModalForm: React.FC<ModalFormProps> = ({ mode, onClose, onSuccess, initialData }) => {
  const [name, setName] = useState(initialData?.name || "");
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);
  useEffect(() => {
    if (mode === "update" && initialData) setName(initialData.name);
    if (mode === "create") setName("");
  }, [mode, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrMsg("");
    try {
      if (mode === "create") {
        const formData = new FormData();
        formData.append("name", name);
        await createCategory(formData);
      } else if (mode === "update" && initialData) {
        const formData = new FormData();
        formData.append("name", name);
        await updateCategory(initialData.id, formData);
      }
      onSuccess();
      onClose();
    } catch {
      setErrMsg("Có lỗi khi lưu danh mục.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed z-50 inset-0 bg-black bg-opacity-30 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
        <h2 className="text-xl font-bold mb-4">{mode === "create" ? "Tạo danh mục mới" : "Chỉnh sửa danh mục"}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block mb-1 font-medium">Tên danh mục</label>
            <input
              ref={inputRef}
              className="w-full border px-3 py-2 rounded focus:outline-none"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              disabled={loading}
            />
          </div>
          {errMsg && <div className="mb-2 text-red-500">{errMsg}</div>}
          <div className="flex gap-3 justify-end">
            <button
              type="button"
              className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
              onClick={onClose}
              disabled={loading}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
              disabled={loading || !name.trim()}
            >
              {loading ? "Đang lưu..." : (mode === "create" ? "Tạo mới" : "Lưu")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalForm;
