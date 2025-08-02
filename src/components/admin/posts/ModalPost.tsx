import * as React from 'react';
import { useState, useEffect } from 'react';
import { getCategories } from '../../../services/CategoryService';
import { getInfoUser } from '../../../services/AuthService'; // Thêm dòng này nếu có

interface PostFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    mode: 'create' | 'update';
    initialData?: {
        id?: number;
        title: string;
        content: string;
        image?: string | null;
        categoryId: string | number;
        isDraft?: boolean;
    };
    // Sửa lại kiểu onSubmit: object thường, không phải FormData
    onSubmit: (data: {
        title: string;
        content: string;
        categoryId: string | number;
        image?: File | null;
        id?: number;
    }, isDraft: boolean) => Promise<void>;
}

const PostFormModal: React.FC<PostFormModalProps> = ({
    isOpen,
    onClose,
    mode,
    initialData,
    onSubmit
}) => {
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        image: null as File | null,
        categoryId: ''
    });

    const [categories, setCategories] = useState<{ id: number, name: string }[]>([]);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [isDraft, setIsDraft] = useState(false);
    const [showImageViewer, setShowImageViewer] = useState(false);

    useEffect(() => {
        if (isOpen && initialData) {
            setFormData({
                title: initialData.title || '',
                content: initialData.content || '',
                image: null,
                categoryId: initialData.categoryId ? String(initialData.categoryId) : ''
            });
            setImagePreview(initialData.image || null);
        } else if (isOpen && !initialData) {
            setFormData({
                title: '',
                content: '',
                image: null,
                categoryId: ''
            });
            setImagePreview(null);
        }
    }, [isOpen, initialData]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await getCategories();
                setCategories(response.data || response);
            } catch (error) {
                console.error('Error fetching categories:', error);
            }
        };

        if (isOpen) {
            fetchCategories();
        }
    }, [isOpen]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setFormData(prev => ({
                ...prev,
                image: file
            }));

            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setFormData(prev => ({
            ...prev,
            image: null
        }));
        setImagePreview(null);
        const fileInput = document.getElementById('image') as HTMLInputElement;
        if (fileInput) {
            fileInput.value = '';
        }
    };

    const handleSubmit = async (e: React.FormEvent, draft = false) => {
        e.preventDefault();
        setIsDraft(draft);
        setShowConfirmModal(true);
    };

    const confirmSubmit = async () => {
        setIsLoading(true);
        try {
            const submitData = new FormData();
            submitData.append('title', formData.title);
            submitData.append('content', formData.content);
            submitData.append('category_id', formData.categoryId);


            submitData.append('isDraft', isDraft.toString());

            if (mode === 'update' && initialData?.id) {
                submitData.append('id', initialData.id.toString());
            }

            if (formData.image) {
                submitData.append('image', formData.image);
            }

            await onSubmit({
                title: formData.title,
                content: formData.content,
                categoryId: formData.categoryId,
                image: formData.image
            }, isDraft);

            setFormData({
                title: '',
                content: '',
                image: null,
                categoryId: ''
            });
            setImagePreview(null);
            setShowConfirmModal(false);
            onClose();
        } catch (error) {
            console.error('Error submitting post:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const resetForm = () => {
        if (mode === 'create') {
            setFormData({
                title: '',
                content: '',
                image: null,
                categoryId: ''
            });
            setImagePreview(null);
        } else if (initialData) {
            setFormData({
                title: initialData.title || '',
                content: initialData.content || '',
                image: null,
                categoryId: initialData.categoryId ? String(initialData.categoryId) : ''
            });
            setImagePreview(initialData.image || null);
        }
    };

    if (!isOpen) return null;

    const modalTitle = mode === 'create' ? 'Tạo bài viết mới' : 'Chỉnh sửa bài viết';
    const modalDescription = mode === 'create'
        ? 'Chia sẻ câu chuyện và kiến thức của bạn'
        : 'Cập nhật nội dung bài viết của bạn';

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
                {/* Header */}
                <div className="bg-blue-600 px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center">
                            <div className="bg-white/20 p-2 rounded-lg mr-4">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mode === 'create' ? "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" : "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"} />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-white">{modalTitle}</h1>
                                <p className="text-blue-100 text-sm">{modalDescription}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-lg transition-all duration-200"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Form Content */}
                <div className="p-8 max-h-[calc(90vh-200px)] overflow-y-auto">
                    <form className="space-y-8">
                        {/* Title Field */}
                        <div className="space-y-3">
                            <label htmlFor="title" className="block text-lg font-semibold text-gray-800">
                                Tiêu đề bài viết <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                required
                                className="w-full px-4 py-3 text-lg border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                                placeholder="Nhập tiêu đề hấp dẫn cho bài viết..."
                            />
                        </div>

                        {/* Category Field */}
                        <div className="space-y-3">
                            <label htmlFor="categoryId" className="block text-lg font-semibold text-gray-800">
                                Danh mục <span className="text-red-500">*</span>
                            </label>
                            <select
                                id="categoryId"
                                name="categoryId"
                                value={formData.categoryId}
                                onChange={handleInputChange}
                                required
                                className="w-full px-4 py-3 text-lg border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                            >
                                <option value="" className="text-gray-500">Chọn danh mục phù hợp</option>
                                {categories.map(category => (
                                    <option key={category.id} value={String(category.id)}>
                                        {category.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Image Upload Section */}
                        <div className="space-y-4">
                            <label className="block text-lg font-semibold text-gray-800">
                                Hình ảnh đại diện
                            </label>
                            {!imagePreview ? (
                                <div className="flex items-center justify-center w-full">
                                    <label htmlFor="image" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer bg-gray-50 hover:bg-gray-100 transition-all duration-300 group">
                                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                            <div className="bg-blue-100 p-6 rounded-full mb-6 group-hover:bg-blue-200 transition-colors duration-300">
                                                <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                </svg>
                                            </div>
                                            <p className="mb-2 text-lg text-gray-700 font-semibold group-hover:text-blue-600 transition-colors duration-300">
                                                Thêm ảnh vào bài viết
                                            </p>
                                            <p className="text-sm text-gray-500 text-center">
                                                Kéo thả hoặc nhấp để chọn ảnh<br />
                                                Hỗ trợ: JPEG, PNG, GIF (tối đa 10MB)
                                            </p>
                                        </div>
                                        <input
                                            id="image"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="hidden"
                                        />
                                    </label>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {/* Large Image Preview */}
                                    <div className="relative rounded-2xl overflow-hidden bg-gray-100 shadow-lg">
                                        <img
                                            src={imagePreview}
                                            alt="Preview"
                                            className="w-full h-64 object-contain cursor-pointer hover:opacity-95 transition-opacity duration-200 bg-white"
                                            onClick={() => setShowImageViewer(true)}
                                        />
                                        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-200 flex items-center justify-center opacity-0 hover:opacity-100">
                                            <div className="flex space-x-4">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowImageViewer(true)}
                                                    className="bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                                                    title="Xem ảnh phóng to"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                                                    </svg>
                                                </button>
                                                <label
                                                    htmlFor="image-replace"
                                                    className="bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-800 p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110 cursor-pointer"
                                                    title="Thay đổi ảnh"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                    </svg>
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={removeImage}
                                                    className="bg-red-500 bg-opacity-90 hover:bg-opacity-100 text-white p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                                                    title="Xóa ảnh"
                                                >
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                    <input
                                        id="image-replace"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                    <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl">
                                        <div className="flex items-center space-x-3">
                                            <div className="bg-green-100 p-2 rounded-lg">
                                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                </svg>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-800">Ảnh đã được tải lên</p>
                                                <p className="text-xs text-gray-500">Nhấp vào ảnh để xem phóng to</p>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setShowImageViewer(true)}
                                            className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:underline"
                                        >
                                            Xem chi tiết
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Content Field */}
                        <div className="space-y-3">
                            <label htmlFor="content" className="block text-lg font-semibold text-gray-800">
                                Nội dung bài viết <span className="text-red-500">*</span>
                            </label>
                            <textarea
                                id="content"
                                name="content"
                                value={formData.content}
                                onChange={handleInputChange}
                                required
                                rows={8}
                                className="w-full px-4 py-3 text-lg border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white resize-vertical"
                                placeholder="Viết nội dung bài viết của bạn tại đây..."
                            />
                        </div>
                    </form>
                </div>

                {/* Action Buttons */}
                <div className="px-8 py-6 bg-gray-50 border-t border-gray-200">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <button
                            type="button"
                            onClick={(e) => handleSubmit(e, false)}
                            disabled={isLoading}
                            className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            {isLoading && !isDraft ? (
                                <div className="flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                    {mode === 'create' ? 'Đang đăng...' : 'Đang cập nhật...'}
                                </div>
                            ) : (
                                <div className="flex items-center justify-center">
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mode === 'create' ? "M12 19l9 2-9-18-9 18 9-2zm0 0v-8" : "M5 13l4 4L19 7"} />
                                    </svg>
                                    {mode === 'create' ? 'Đăng bài viết' : 'Cập nhật bài viết'}
                                </div>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={(e) => handleSubmit(e, true)}
                            disabled={isLoading}
                            className="flex-1 bg-gradient-to-r from-gray-600 to-gray-700 text-white py-3 px-6 rounded-xl hover:from-gray-700 hover:to-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                        >
                            {isLoading && isDraft ? (
                                <div className="flex items-center justify-center">
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                                    Đang lưu...
                                </div>
                            ) : (
                                <div className="flex items-center justify-center">
                                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                    </svg>
                                    Lưu nháp
                                </div>
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={resetForm}
                            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-4 focus:ring-gray-200 transition-all duration-200 font-semibold"
                        >
                            <div className="flex items-center justify-center">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                {mode === 'create' ? 'Làm mới' : 'Khôi phục'}
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Image Viewer Modal */}
            {showImageViewer && imagePreview && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-70 p-4"
                    onClick={() => setShowImageViewer(false)}
                >
                    <div className="relative max-w-6xl max-h-full">
                        <img
                            src={imagePreview}
                            alt="Full size preview"
                            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        />
                        <button
                            type="button"
                            onClick={() => setShowImageViewer(false)}
                            className="absolute top-4 right-4 bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-3 rounded-full transition-all duration-200"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>
            )}

            {/* Confirm Modal */}
            {showConfirmModal && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-60 p-4">
                    <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
                        <div className="text-center">
                            <div className="bg-blue-100 p-4 rounded-full w-16 h-16 mx-auto mb-4">
                                <svg className="w-8 h-8 text-blue-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-bold text-gray-800 mb-2">
                                {isDraft
                                    ? 'Xác nhận lưu nháp'
                                    : (mode === 'create' ? 'Xác nhận đăng bài' : 'Xác nhận cập nhật')
                                }
                            </h3>
                            <p className="text-gray-600 mb-6">
                                {isDraft
                                    ? 'Bài viết sẽ được lưu vào nháp và bạn có thể chỉnh sửa sau.'
                                    : (mode === 'create'
                                        ? 'Bài viết sẽ được đăng công khai cho mọi người xem.'
                                        : 'Những thay đổi sẽ được cập nhật và hiển thị công khai.'
                                    )
                                }
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={confirmSubmit}
                                    disabled={isLoading}
                                    className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-xl hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 disabled:opacity-50 font-semibold transition-all duration-200"
                                >
                                    {isLoading ? 'Đang xử lý...' : 'Xác nhận'}
                                </button>
                                <button
                                    onClick={() => setShowConfirmModal(false)}
                                    disabled={isLoading}
                                    className="flex-1 bg-gray-300 text-gray-700 py-3 px-6 rounded-xl hover:bg-gray-400 focus:outline-none focus:ring-4 focus:ring-gray-200 font-semibold transition-all duration-200"
                                >
                                    Hủy
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
export default PostFormModal;
