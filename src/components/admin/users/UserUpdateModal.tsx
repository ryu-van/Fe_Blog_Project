import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { updateUser } from '../../../services/UserService';
import { useToast } from '../../commons/useToastHook';
import type { UpdateModalProps, User } from '../../../models/Users';
import { getCachedRoles, getCachedUser, updateUserCache, useDebounce } from '../../../utils/utilsForUser';
import { Modal } from './Modal';

export const UserUpdateModal: React.FC<UpdateModalProps> = ({ isOpen, onClose, title, codeUser, onSave }) => {
    const { showToast } = useToast();
    const [roles, setRoles] = useState<{ id: number; name: string }[]>([]);
    const [formData, setFormData] = useState<User | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    const debouncedFormData = useDebounce(formData, 300);

    // Reset state when modal closes
    useEffect(() => {
        if (!isOpen) {
            setFormData(null);
            setRoles([]);
            setErrors({});
            setLoading(false);
            setSubmitting(false);

            if (abortControllerRef.current) abortControllerRef.current.abort();
        }
    }, [isOpen]);

    // Load data when modal opens
    useEffect(() => {
        if (isOpen && codeUser) {
            if (abortControllerRef.current) abortControllerRef.current.abort();

            abortControllerRef.current = new AbortController();
            setLoading(true);
            setErrors({});

            Promise.all([
                getCachedUser(codeUser),
                getCachedRoles()
            ])
                .then(([userData, rolesData]) => {
                    if (abortControllerRef.current?.signal.aborted) return;
                    if (!userData) throw new Error('Không tìm thấy thông tin người dùng');
                    setFormData({
                        ...userData,
                        dateOfBirth: userData.dateOfBirth
                            ? (userData.dateOfBirth.includes('T')
                                ? userData.dateOfBirth.split('T')[0]
                                : userData.dateOfBirth.slice(0, 10))
                            : null
                    });
                    setRoles(rolesData);
                })
                .catch((err) => {
                    if (!abortControllerRef.current?.signal.aborted) {
                        showToast('error', err.message || 'Không thể tải thông tin người dùng.');
                        onClose();
                    }
                })
                .finally(() => {
                    if (!abortControllerRef.current?.signal.aborted) setLoading(false);
                });
        }
        return () => {
            if (abortControllerRef.current) abortControllerRef.current.abort();
        };
    }, [isOpen, codeUser, showToast, onClose]);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        if (!formData) return;
        const { name, value, type } = e.target;
        if (name === 'codeUser') return;

        let processedValue: any = value;
        if (type === 'checkbox') {
            processedValue = (e.target as HTMLInputElement).checked;
        } else if (type === 'select-one' && (name === 'gender' || name === 'status')) {
            processedValue = value === 'true';
        }

        setFormData(prev => ({
            ...prev!,
            [name]: processedValue
        }));

        if (errors[name]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    }, [formData, errors]);

    const handleRoleChange = useCallback((roleId: number) => {
        if (!formData) return;
        const selectedRole = roles.find(r => r.id === roleId);
        if (selectedRole) {
            setFormData(prev => ({
                ...prev!,
                roles: [selectedRole]
            }));
        }
    }, [formData, roles]);

    const validateForm = useCallback((): boolean => {
        if (!debouncedFormData) return false;
        const newErrors: Record<string, string> = {};
        if (!debouncedFormData.fullname?.trim()) newErrors.fullname = 'Họ và tên là bắt buộc';
        if (!debouncedFormData.email?.trim()) newErrors.email = 'Email là bắt buộc';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(debouncedFormData.email.trim())) newErrors.email = 'Email không hợp lệ';
        if (debouncedFormData.dateOfBirth) {
            const birthDate = new Date(debouncedFormData.dateOfBirth);
            if (birthDate > new Date()) newErrors.dateOfBirth = 'Ngày sinh không thể là ngày trong tương lai';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [debouncedFormData]);

    const handleSubmit = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm() || !formData || submitting) return;
        if (!formData.roles || formData.roles.length === 0) {
            showToast('error', 'Vui lòng chọn vai trò.');
            return;
        }
        const roleId = formData.roles[0].id;
        const payload = {
            fullname: formData.fullname.trim(),
            email: formData.email.trim(),
            gender: formData.gender,
            status: formData.status,
            dateOfBirth: formData.dateOfBirth || null,
            roleId
        };
        setSubmitting(true);
        try {
            await updateUser(payload, formData.codeUser);
            updateUserCache(formData.codeUser, {
                ...formData,
                ...payload,
                roles: [{ id: roleId, name: formData.roles[0].name }]
            });
            showToast('success', 'Cập nhật thành công!');
            await onSave(formData);
            onClose();
        } catch (error: any) {
            const errorMessage = error?.response?.data?.message || "Update failed!";
            showToast('error', errorMessage);
            if (error?.response?.status === 409 && errorMessage.toLowerCase().includes('email')) {
                setErrors(prev => ({ ...prev, email: errorMessage }));
            }
        } finally {
            setSubmitting(false);
        }
    }, [validateForm, formData, submitting, showToast, onSave, onClose]);

    const isRoleSelected = useCallback((roleId: number) => {
        return formData?.roles?.some(r => r.id === roleId) || false;
    }, [formData]);

    // -- Tách vai trò render thành component nhỏ
    const RolesRadioGroup = useMemo(() => roles.length > 0 && (
        <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Vai trò</label>
            <div className="border rounded-lg p-4 max-h-60 overflow-y-auto bg-gray-50">
                {roles.map((role) => (
                    <label key={role.id} className="flex items-center gap-2 mb-2">
                        <input
                            value={role.id}
                            type="radio"
                            checked={isRoleSelected(role.id)}
                            onChange={() => handleRoleChange(role.id)}
                            disabled={submitting}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 disabled:opacity-50"
                        />
                        <span className="text-sm text-gray-700">{role.name}</span>
                    </label>
                ))}
            </div>
        </div>
    ), [roles, isRoleSelected, handleRoleChange, submitting]);

    const formContent = useMemo(() => {
        if (!formData) return null;
        return (
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Họ và tên <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="fullname"
                            value={formData.fullname || ''}
                            onChange={handleInputChange}
                            disabled={submitting}
                            className={`w-full px-4 py-2 rounded-lg border ${errors.fullname ? 'border-red-500' : 'border-gray-300'
                                } focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100`}
                            placeholder="Nhập họ và tên"
                        />
                        {errors.fullname && <p className="text-sm text-red-600 mt-1">{errors.fullname}</p>}
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email || ''}
                            onChange={handleInputChange}
                            disabled={submitting}
                            className={`w-full px-4 py-2 rounded-lg border ${errors.email ? 'border-red-500' : 'border-gray-300'
                                } focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100`}
                            placeholder="Nhập địa chỉ email"
                        />
                        {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Mã người dùng</label>
                        <input
                            type="text"
                            name="codeUser"
                            value={formData.codeUser || ''}
                            disabled
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-gray-100 text-gray-500"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ngày sinh</label>
                        <input
                            type="date"
                            name="dateOfBirth"
                            value={formData.dateOfBirth || ''}
                            onChange={handleInputChange}
                            disabled={submitting}
                            className={`w-full px-4 py-2 rounded-lg border ${errors.dateOfBirth ? 'border-red-500' : 'border-gray-300'
                                } focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100`}
                        />
                        {errors.dateOfBirth && <p className="text-sm text-red-600 mt-1">{errors.dateOfBirth}</p>}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Giới tính</label>
                        <select
                            name="gender"
                            value={formData.gender !== undefined ? formData.gender.toString() : "false"}
                            onChange={handleInputChange}
                            disabled={submitting}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100"
                        >
                            <option value="false">Nam</option>
                            <option value="true">Nữ</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Trạng thái</label>
                        <select
                            name="status"
                            value={formData.status !== undefined ? formData.status.toString() : "true"}
                            onChange={handleInputChange}
                            disabled={submitting}
                            className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:outline-none disabled:bg-gray-100"
                        >
                            <option value="true">Hoạt động</option>
                            <option value="false">Không hoạt động</option>
                        </select>
                    </div>
                    {RolesRadioGroup}
                </div>
                <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="px-4 py-2 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Hủy
                    </button>
                    <button
                        type="submit"
                        disabled={submitting}
                        className="px-4 py-2 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-md shadow transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                        {submitting && (
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        )}
                        {submitting ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </button>
                </div>
            </form>
        );
    }, [formData, errors, submitting, RolesRadioGroup, handleInputChange, handleSubmit, onClose]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg">
            {loading ? (
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-gray-500">Đang tải...</span>
                </div>
            ) : formData ? (
                formContent
            ) : (
                <p className="text-center text-gray-500">Không có dữ liệu để hiển thị</p>
            )}
        </Modal>
    );
};
