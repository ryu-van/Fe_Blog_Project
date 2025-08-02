import * as React from 'react';
import { Users, Save, List, Eye, EyeOff, Camera, Upload, X } from 'lucide-react';
import { useState, useCallback, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllRoles, createUser } from '../../../services/UserService';
import ModalConfirm from '../../commons/ModalConfirm';
import Toast from '../../../components/commons/Toast';
import { useToast } from '../../../components/commons/useToastHook';
// Import types from User model
import type { UserFormInput } from '../../../models/Users';
import type { Role } from '../../../models/Roles';

// Interface for validation errors
interface ValidationErrors {
    [key: string]: string;
}

// Constants moved outside component to prevent recreation
const GENDER_OPTIONS = [
    { value: 'male', label: 'Nam' },
    { value: 'female', label: 'Nữ' }
] as const;

const INITIAL_FORM_DATA: UserFormInput = {
    fullName: '',
    email: '',
    birthDate: '',
    password: '',
    gender: '',
    role: '',
    avatar: null,
};

const VALID_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const DEBOUNCE_DELAY = 300;

// Validation functions moved outside component
const validateField = (fieldName: string, value: string): string => {
    switch (fieldName) {
        case 'fullName':
            return !value.trim() ? 'Họ và tên là bắt buộc' : '';
        case 'email':
            if (!value.trim()) return 'Email là bắt buộc';
            return !/\S+@\S+\.\S+/.test(value) ? 'Email không hợp lệ' : '';
        case 'birthDate':
            if (!value) return 'Ngày sinh là bắt buộc';
            const today = new Date();
            const birth = new Date(value);
            return birth > today ? 'Ngày sinh không được ở tương lai' : '';
        case 'password':
            if (!value) return 'Mật khẩu là bắt buộc';
            return value.length < 6 ? 'Mật khẩu phải có ít nhất 6 ký tự' : '';
        default:
            return '';
    }
};

const validateFile = (file: File): string => {
    if (!VALID_IMAGE_TYPES.includes(file.type)) {
        return 'Chỉ chấp nhận file ảnh (JPEG, PNG, GIF)';
    }
    if (file.size > MAX_FILE_SIZE) {
        return 'Kích thước file không được vượt quá 10MB';
    }
    return '';
};

const FormUser: React.FC = () => {
    // State management - now using imported UserFormInput type
    const [formData, setFormData] = useState<UserFormInput>(INITIAL_FORM_DATA);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
    const [roles, setRoles] = useState<Role[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingRoles, setIsLoadingRoles] = useState(true);

    // Hooks
    const { toast, showToast, hideToast } = useToast();
    const navigate = useNavigate();

    // Refs for optimization
    const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const rolesLoadedRef = useRef(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Load roles effect with error handling
    React.useEffect(() => {
        const loadRoles = async () => {
            if (rolesLoadedRef.current) return;

            rolesLoadedRef.current = true;
            try {
                const rolesData = await getAllRoles();
                setRoles(rolesData);
            } catch (error) {
                console.error('Failed to load roles:', error);
                showToast('error', 'Không thể tải danh sách vai trò');
            } finally {
                setIsLoadingRoles(false);
            }
        };

        loadRoles();
    }, [showToast]);

    // Cleanup avatar preview on unmount
    React.useEffect(() => {
        return () => {
            if (avatarPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(avatarPreview);
            }
        };
    }, [avatarPreview]);

    // Debounced validation
    const debouncedValidation = useCallback((fieldName: string, value: string) => {
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }

        debounceRef.current = setTimeout(() => {
            const error = validateField(fieldName, value);
            setErrors(prev => ({
                ...prev,
                [fieldName]: error
            }));
        }, DEBOUNCE_DELAY);
    }, []);

    // Form validation
    const validateForm = useCallback((): boolean => {
        const newErrors: ValidationErrors = {};

        // Validate all required fields
        Object.entries(formData).forEach(([key, value]) => {
            if (key === 'avatar') return; // Skip avatar validation here

            const error = validateField(key, value as string);
            if (error) newErrors[key] = error;
        });

        // Validate required selections
        if (!formData.gender) newErrors.gender = 'Vui lòng chọn giới tính';
        if (!formData.role) newErrors.role = 'Vui lòng chọn vai trò';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [formData]);

    // Input change handler
    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;

        setFormData(prev => ({ ...prev, [name]: value } as UserFormInput));

        // Clear immediate error
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }

        // Trigger debounced validation for important fields
        if (['fullName', 'email', 'birthDate', 'password'].includes(name)) {
            debouncedValidation(name, value);
        }
    }, [errors, debouncedValidation]);

    // Avatar handling with better error management
    const handleAvatarChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const error = validateFile(file);
        if (error) {
            setErrors(prev => ({ ...prev, avatar: error }));
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
            return;
        }

        // Clean up previous preview
        if (avatarPreview?.startsWith('blob:')) {
            URL.revokeObjectURL(avatarPreview);
        }

        // Set new file and preview
        setErrors(prev => ({ ...prev, avatar: '' }));
        setFormData(prev => ({ ...prev, avatar: file }));

        const objectUrl = URL.createObjectURL(file);
        setAvatarPreview(objectUrl);
    }, [avatarPreview]);

    // Remove avatar
    const removeAvatar = useCallback(() => {
        if (avatarPreview?.startsWith('blob:')) {
            URL.revokeObjectURL(avatarPreview);
        }

        setFormData(prev => ({ ...prev, avatar: null }));
        setAvatarPreview(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [avatarPreview]);

    // Clear form
    const handleClearForm = useCallback(() => {
        if (avatarPreview?.startsWith('blob:')) {
            URL.revokeObjectURL(avatarPreview);
        }

        setFormData(INITIAL_FORM_DATA);
        setErrors({});
        setAvatarPreview(null);

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [avatarPreview]);

    // Form submission
    const handleSubmit = useCallback((e: React.FormEvent) => {
        e.preventDefault();
        if (isSubmitting || !validateForm()) return;
        setShowConfirmModal(true);
    }, [validateForm, isSubmitting]);

    // Confirmed submission
    const handleConfirmSubmit = useCallback(async () => {
        if (isSubmitting) return;

        setIsSubmitting(true);
        try {
            const formPayload = new FormData();

            // Add form fields
            formPayload.append('fullname', formData.fullName);
            formPayload.append('email', formData.email);
            formPayload.append('dateOfBirth', formData.birthDate);
            formPayload.append('password', formData.password);
            formPayload.append('gender', formData.gender === 'female' ? 'true' : 'false');
            formPayload.append('roleId', formData.role);

            // Add avatar if present
            if (formData.avatar) {
                formPayload.append('image', formData.avatar);
            }

            await createUser(formPayload);

            showToast('success', 'Thêm người dùng thành công.');
            handleClearForm();
            setShowConfirmModal(false);

        } catch (error: any) {
            console.error('User creation failed:', error);

            const errorMessage = error?.response?.data?.message || 'Đã xảy ra lỗi khi tạo người dùng.';
            showToast('error', errorMessage);

            // Handle specific email conflict
            if (error?.response?.status === 409 && errorMessage.toLowerCase().includes('email')) {
                setErrors(prev => ({ ...prev, email: errorMessage }));
            }

            setShowConfirmModal(false);
        } finally {
            setIsSubmitting(false);
        }
    }, [formData, isSubmitting, handleClearForm, showToast]);

    // Navigation handlers
    const handleGoToList = useCallback(() => {
        navigate('/admin/users');
    }, [navigate]);

    const togglePasswordVisibility = useCallback(() => {
        setShowPassword(prev => !prev);
    }, []);

    // Memoized confirmation message
    const confirmationMessage = useMemo(() =>
        `Bạn có chắc chắn muốn tạo người dùng ${formData.fullName}?`,
        [formData.fullName]
    );

    // Render loading state for roles
    if (isLoadingRoles) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="flex items-center justify-center">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                            <span className="ml-3 text-gray-600">Đang tải...</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={hideToast}
                />
            )}

            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-3">
                            <div className="p-3 bg-blue-600 rounded-xl shadow-lg">
                                <Users className="w-7 h-7 sm:h-5 sm:w-5 text-white" />
                            </div>
                            <div className="mb-6">
                                <h1 className="text-3xl font-bold text-gray-900">Tạo người dùng mới</h1>
                                <p className="text-gray-600 mt-1">Quản lý thông tin người dùng trong hệ thống</p>
                            </div>
                        </div>
                        <button
                            onClick={handleGoToList}
                            className="w-full sm:w-auto flex items-center gap-2 px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-lg hover:bg-gray-700 transition-all shadow"
                        >
                            <List className="w-4 h-4" />
                            Danh sách người dùng
                        </button>
                    </div>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-xl p-8 space-y-6">
                    {/* Avatar Section */}
                    <div className="flex flex-col sm:flex-row items-center sm:items-start justify-center sm:justify-start gap-6">
                        <div className="relative">
                            <div className="w-24 h-24 rounded-full border-2 border-gray-300 bg-gray-100 flex items-center justify-center overflow-hidden">
                                {avatarPreview ? (
                                    <img
                                        src={avatarPreview}
                                        alt="Avatar preview"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Camera className="w-8 h-8 text-gray-400" />
                                )}
                            </div>
                            {avatarPreview && (
                                <button
                                    type="button"
                                    onClick={removeAvatar}
                                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
                                    aria-label="Remove avatar"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                        </div>

                        <div className="flex-1 text-center sm:text-left">
                            <label htmlFor="avatar" className="cursor-pointer">
                                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors">
                                    <Upload className="w-4 h-4" />
                                    <span className="text-sm font-medium">
                                        {formData.avatar ? 'Thay đổi ảnh' : 'Chọn ảnh đại diện'}
                                    </span>
                                </div>
                            </label>
                            <input
                                ref={fileInputRef}
                                type="file"
                                id="avatar"
                                accept="image/*"
                                onChange={handleAvatarChange}
                                className="hidden"
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                Chấp nhận: JPEG, PNG, GIF. Tối đa 10MB.
                            </p>
                            {formData.avatar && (
                                <p className="text-xs text-green-600 mt-1">
                                    Đã chọn: {formData.avatar.name}
                                </p>
                            )}
                            {errors.avatar && (
                                <p className="text-red-500 text-sm mt-2">{errors.avatar}</p>
                            )}
                        </div>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Full Name */}
                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Họ và tên *
                            </label>
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleInputChange}
                                className={`w-full px-4 py-3 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.fullName
                                        ? 'border-red-500 bg-red-50'
                                        : 'border-gray-300 focus:border-blue-500'
                                    }`}
                                placeholder="Nhập họ và tên"
                            />
                            {errors.fullName && (
                                <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Email *
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className={`w-full px-4 py-3 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.email
                                        ? 'border-red-500 bg-red-50'
                                        : 'border-gray-300 focus:border-blue-500'
                                    }`}
                                placeholder="Nhập địa chỉ email"
                            />
                            {errors.email && (
                                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                            )}
                        </div>

                        {/* Birth Date */}
                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Ngày sinh *
                            </label>
                            <input
                                type="date"
                                name="birthDate"
                                value={formData.birthDate}
                                onChange={handleInputChange}
                                className={`w-full px-4 py-3 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.birthDate
                                        ? 'border-red-500 bg-red-50'
                                        : 'border-gray-300 focus:border-blue-500'
                                    }`}
                            />
                            {errors.birthDate && (
                                <p className="text-red-500 text-sm mt-1">{errors.birthDate}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="relative">
                            <label className="block text-sm font-semibold mb-2">
                                Mật khẩu *
                            </label>
                            <input
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={formData.password}
                                onChange={handleInputChange}
                                className={`w-full px-4 py-3 pr-12 border rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${errors.password
                                        ? 'border-red-500 bg-red-50'
                                        : 'border-gray-300 focus:border-blue-500'
                                    }`}
                                placeholder="Nhập mật khẩu"
                            />
                            <button
                                type="button"
                                onClick={togglePasswordVisibility}
                                className="absolute right-3 top-[38px] text-gray-500 hover:text-gray-700 transition-colors"
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                            {errors.password && (
                                <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                            )}
                        </div>

                        {/* Gender */}
                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Giới tính *
                            </label>
                            <div className="flex flex-wrap gap-6">
                                {GENDER_OPTIONS.map((option) => (
                                    <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="gender"
                                            value={option.value}
                                            checked={formData.gender === option.value}
                                            onChange={handleInputChange}
                                            className="text-blue-600 focus:ring-blue-500"
                                        />
                                        <span className="text-sm">{option.label}</span>
                                    </label>
                                ))}
                            </div>
                            {errors.gender && (
                                <p className="text-red-500 text-sm mt-1">{errors.gender}</p>
                            )}
                        </div>

                        {/* Role */}
                        <div>
                            <label className="block text-sm font-semibold mb-2">
                                Vai trò *
                            </label>
                            <div className="flex flex-wrap gap-4">
                                {roles.map((role) => (
                                    <label key={role.id} className="flex items-center gap-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="role"
                                            value={role.id}
                                            onChange={handleInputChange}
                                            className="text-blue-600 focus:ring-blue-500"
                                        />
                                        <span className="text-sm font-normal">{role.name}</span>
                                    </label>
                                ))}
                            </div>
                            {errors.role && (
                                <p className="text-red-500 text-sm mt-1">{errors.role}</p>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 font-semibold rounded-lg transition-all ${isSubmitting
                                    ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                                    : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg'
                                }`}
                        >
                            <Save className="w-5 h-5" />
                            {isSubmitting ? 'Đang tạo...' : 'Tạo người dùng'}
                        </button>

                        <button
                            type="button"
                            onClick={handleClearForm}
                            disabled={isSubmitting}
                            className={`w-full sm:w-auto px-6 py-3 font-semibold rounded-lg transition-all ${isSubmitting
                                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300 hover:shadow'
                                }`}
                        >
                            Làm mới
                        </button>
                    </div>
                </form>
            </div>

            {/* Confirmation Modal */}
            <ModalConfirm
                type="create"
                title="Xác nhận thêm người dùng"
                message={confirmationMessage}
                isOpen={showConfirmModal}
                onConfirm={handleConfirmSubmit}
                onCancel={() => setShowConfirmModal(false)}
            />
        </div>
    );
};

export default FormUser;