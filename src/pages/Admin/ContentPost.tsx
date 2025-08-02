import React, { useCallback, useEffect, useState } from 'react';
import {
  FileText,
  Edit3,
  Eye,
  Calendar,
  Search,
  Edit,
  Trash2,
  Heart,
  User,
  Tag,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { deletePost, getPosts, updateStatusPostById } from '../../services/PostService';
import axios from 'axios';
import ModalConfirm from '../../components/commons/ModalConfirm';
import { useNavigate } from 'react-router-dom';
import Toast from '../../components/commons/Toast';
import { useToast } from '../../components/commons/useToastHook';
import { getCategories } from '../../services/CategoryService';
import PostFormModal from '../../components/admin/posts/ModalPost';
import { createPost } from '../../services/PostService'
import { getInfoUser } from '../../services/AuthService';
interface Post {
  id: number;
  title: string;
  content: string;
  likeCount: number;
  imageUrl: string;
  status: string;
  nameAuthor: string;
  nameCategory: string;
  totalLikes: number;
  totalComments: number;
  createdAt: string;
}

interface Category {
  id: number;
  name: string;
}

const ContentPost: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [limit, setLimit] = useState(5);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const { toast, showToast, hideToast } = useToast();
  const navigate = useNavigate();
  const [deletePostId, setDeletePostId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'create' | 'update'>('create');
  const [initialData, setInitialData] = useState<any>(null);

  const closeModal = () => {
    setIsOpen(false);
    setInitialData(null);
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await getCategories();
        let categoriesData = [];
        if (response?.data?.data) {
          categoriesData = response.data.data;
        } else if (response?.data) {
          categoriesData = response.data;
        } else if (Array.isArray(response)) {
          categoriesData = response;
        } else {
          categoriesData = [];
        }
        setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      } catch (error) {
        setCategories([]);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const params: Record<string, string> = {
          page: String(currentPage),
          limit: String(limit),
          sort: "createdAt",
          keyword: search,
          status: status !== "all" ? status : "",
          category: category || "",
        };
        const res = await getPosts(params, controller.signal);
        const data = res.data.data;
        const fetchedPosts: Post[] = data.postResponses;
        setPosts(fetchedPosts);
        const totalPagesFromAPI = data.totalPage || 1;
        setTotalPages(totalPagesFromAPI);
        setAllPosts(fetchedPosts);
      } catch (err: any) {
        if (
          axios.isCancel?.(err) ||
          err.name === "AbortError" ||
          err.code === "ERR_CANCELED"
        ) return;
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
    return () => controller.abort();
  }, [currentPage, limit, search, status, category]);

  const handlePressDoubleRow = (postId: number) => {
    navigate(`/posts/${postId}`);
  };

  const handleStatusChange = useCallback(async (postId: number, newStatus: string) => {
    try {
      await updateStatusPostById(postId, newStatus);
      setPosts(prev => prev.map(post =>
        post.id === postId ? { ...post, status: newStatus } : post
      ));
      setAllPosts(prev => prev.map(post =>
        post.id === postId ? { ...post, status: newStatus } : post
      ));
      showToast(`success`, `Cập nhật trạng thái bài viết thành công`);
    } catch (err: any) {
      let errorMessage = "Cập nhật trạng thái bài viết thất bại";
      if (err.response) {
        const status = err.response.status;
        switch (status) {
          case 400: errorMessage = "Trạng thái không hợp lệ"; break;
          case 401: errorMessage = "Không có quyền cập nhật"; break;
          case 403: errorMessage = "Bị cấm cập nhật bài viết này"; break;
          case 404: errorMessage = "Không tìm thấy bài viết"; break;
          case 500: errorMessage = "Lỗi server khi cập nhật"; break;
        }
      } else if (err.request) {
        errorMessage = "Lỗi kết nối khi cập nhật";
      }
      showToast(`error`, errorMessage);
    }
  }, [showToast, posts]);

  const handleDelete = async (postId: number) => {
    try {
      await deletePost(postId);
      setPosts(prev => prev.filter(post => post.id !== postId));
      setAllPosts(prev => prev.filter(post => post.id !== postId));
      showToast("success", "Xoá thành công!");
    } catch (err: any) {
      let errorMessage = "Xoá thất bại!";
      if (err.response) {
        const status = err.response.status;
        const responseData = err.response.data;
        if (responseData && typeof responseData === 'object') {
          if (responseData.message) errorMessage = responseData.message;
          else if (responseData.error) errorMessage = responseData.error;
          else if (responseData.details) errorMessage = responseData.details;
          else {
            switch (status) {
              case 400: errorMessage = "Yêu cầu không hợp lệ"; break;
              case 401: errorMessage = "Không có quyền thực hiện"; break;
              case 403: errorMessage = "Bị cấm thực hiện thao tác này"; break;
              case 404: errorMessage = "Không tìm thấy bài viết"; break;
              case 500: errorMessage = "Lỗi server nội bộ - có thể bài viết đang được tham chiếu bởi dữ liệu khác"; break;
              default: errorMessage = `Lỗi ${status}: ${err.response.statusText || 'Unknown error'}`;
            }
          }
        }
      } else if (err.request) {
        errorMessage = "Lỗi kết nối mạng";
      } else {
        errorMessage = err.message || "Có lỗi không xác định xảy ra";
      }
      showToast("error", errorMessage);
    }
  };

  const handleDeleteClick = (postId: number) => {
    setDeletePostId(postId);
    setShowConfirmModal(true);
  };

  const handleClearFilter = useCallback(() => {
    setSearch("");
    setStatus("all");
    setCategory("");
    setCurrentPage(0);
  }, []);

  const handleFilterChange = useCallback(() => {
    setCurrentPage(0);
  }, []);

  const handleSearchChange = useCallback((value: string) => {
    setSearch(value);
    setCurrentPage(0);
  }, []);

  const handleCreatePost = () => {
    setMode('create');
    setInitialData(null);
    setIsOpen(true);
  };

  const handleCreateNewPost = async (formData: any, isDraft: boolean) => {
  try {
    if (mode === 'create') {
      const user = await getInfoUser();
      const submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('content', formData.content);
      submitData.append('categoryId', formData.categoryId);
      if (user && user.id) {
        submitData.append('userId', user.id.toString());
      }
      if (formData.image) {
        submitData.append('image', formData.image);
      }
      submitData.append('isDraft', isDraft ? 'true' : 'false');

      // Log kiểm tra
      for (let pair of submitData.entries()) {
        console.log(pair[0]+ ': ' + pair[1]);
      }

      await createPost(submitData);
      showToast("success", "Tạo bài viết thành công!");
    }
    closeModal();
    setCurrentPage(0);
  } catch (error: any) {
    console.error("Error creating/updating post:", error);
    showToast("error", "Có lỗi xảy ra, vui lòng thử lại!");
  }
};

  const handleEditPost = (postId: number) => {
    const postToEdit = posts.find(p => p.id === postId);
    if (postToEdit) {
      setMode('update');
      setInitialData(postToEdit);
      setIsOpen(true);
    }
  };

  const stats = {
    total: allPosts.length,
    approved: allPosts.filter(p => p.status === 'APPROVED').length,
    pending: allPosts.filter(p => p.status === 'PENDING_APPROVED').length,
    totalLikes: allPosts.reduce((sum, p) => sum + p.totalLikes, 0)
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {toast && (
        <Toast
          type={toast.type}
          message={toast.message}
          onClose={hideToast}
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        {[
          { title: "Tổng số bài viết", value: stats.total, icon: <FileText className="w-8 h-8 text-blue-600" /> },
          { title: "Bài viết đã duyệt", value: stats.approved, icon: <Eye className="w-8 h-8 text-green-600" /> },
          { title: "Bài viết chờ duyệt", value: stats.pending, icon: <Edit3 className="w-8 h-8 text-yellow-600" /> },
          { title: "Tổng số like", value: stats.totalLikes, icon: <Heart className="w-8 h-8 text-red-600" /> }
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              {stat.icon}
            </div>
          </div>
        ))}
      </div>
      {/* Header */}
      <div className="mb-6 flex justify-between items-center">
        <div className="flex gap-3 items-center">
          <div className="p-2 bg-blue-600 rounded-xl">
            <FileText className="text-white w-6 h-6" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900">Quản lý bài viết</h1>
        </div>
        <button
          onClick={handleCreatePost}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
        >
          <Edit3 className="w-4 h-4" />
          Thêm bài viết mới
        </button>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Tìm kiếm bài viết..."
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              handleFilterChange();
            }}
            className="px-4 py-2 border border-gray-200 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent">
            <option value="all">Tất cả trạng thái</option>
            <option value="DRAFT">Nháp</option>
            <option value="PENDING_APPROVED">Chờ duyệt</option>
            <option value="APPROVED">Đã duyệt</option>
            <option value="REJECTED">Bị từ chối</option>
            <option value="HIDDEN">Đã ẩn</option>
          </select>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              handleFilterChange();
            }}
            className="px-4 py-2 border border-gray-200 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="px-4 py-2 border border-gray-200 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={5}>5 bài/trang</option>
            <option value={10}>10 bài/trang</option>
            <option value={20}>20 bài/trang</option>
          </select>
          <button
            onClick={handleClearFilter}
            className="px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
          >
            Xóa bộ lọc
          </button>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Đang tải...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Bài viết
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Tác giả
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Danh mục
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Ngày tạo
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Thao tác
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {posts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      Không tìm thấy bài viết nào
                    </td>
                  </tr>
                ) : (
                  posts.map((post) => (
                    <tr
                      key={post.id}
                      className="hover:bg-gray-50 transition-colors cursor-pointer"
                      onDoubleClick={() => handlePressDoubleRow(post.id)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 text-gray-600 font-medium text-sm">
                            {currentPage * limit + posts.indexOf(post) + 1}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900 text-sm line-clamp-1">
                              {post.title}
                            </h3>
                            <p className="text-gray-600 text-xs mt-1 line-clamp-1">
                              {post.content}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-900"> {post.nameAuthor || "Không rõ"}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Tag className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-900">
                            {post.nameCategory}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={post.status}
                          onChange={(e) => handleStatusChange(post.id, e.target.value)}
                          className="text-xs px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white min-w-[120px]"
                        >
                          <option value="DRAFT">Nháp</option>
                          <option value="PENDING_APPROVED">Chờ duyệt</option>
                          <option value="APPROVED">Đã duyệt</option>
                          <option value="REJECTED">Bị từ chối</option>
                          <option value="HIDDEN">Đã ẩn</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-600">
                            {post.createdAt
                              ? new Date(post.createdAt).toLocaleDateString('vi-VN')
                              : "Không rõ"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditPost(post.id);
                            }}
                            className="p-2 hover:bg-blue-50 rounded-lg transition-colors text-blue-600"
                            title="Chỉnh sửa"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteClick(post.id)
                            }}
                            className="p-2 hover:bg-red-50 rounded-lg transition-colors text-red-600"
                            title="Xóa bài"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && posts.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Hiển thị {currentPage * limit + 1} - {Math.min((currentPage + 1) * limit, posts.length)} của tổng số bài viết
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(Math.max(0, currentPage - 1))}
                disabled={currentPage === 0}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentPage(i)}
                    className={`px-3 py-2 rounded-lg text-sm ${currentPage === i
                      ? 'bg-blue-600 text-white'
                      : 'border border-gray-200 hover:bg-gray-50'
                      }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages - 1, currentPage + 1))}
                disabled={currentPage === totalPages - 1}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      <PostFormModal
        isOpen={isOpen}
        onClose={closeModal}
        mode={mode}
        initialData={initialData}
        onSubmit={handleCreateNewPost}
      />
      {showConfirmModal && (
        <ModalConfirm
          type="delete"
          isOpen={showConfirmModal}
          onCancel={() => setShowConfirmModal(false)}
          onConfirm={() => {
            if (deletePostId !== null) {
              handleDelete(deletePostId);
            }
            setShowConfirmModal(false);
          }}
          title="Xác nhận xoá"
          message="Bạn có chắc chắn muốn xoá bài viết này?"
        />
      )}
    </div>
  );
};

// **Export với memo để tối ưu re-render giống bên user**
export default React.memo(ContentPost);
