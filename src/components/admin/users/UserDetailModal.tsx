import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useToast } from '../../commons/useToastHook';
import { DEFAULT_IMAGE_URL, IMAGE_URL } from '../../../utils/urlImage';
import type { DetailModalProps, User } from '../../../models/Users';
import { getCachedUser } from '../../../utils/utilsForUser';
import { Modal } from './Modal';

export const UserDetailModal: React.FC<DetailModalProps> = ({ isOpen, onClose, title, codeUser }) => {
    const { showToast } = useToast();
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(false);
    const abortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        if (isOpen && codeUser) {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
            abortControllerRef.current = new AbortController();
            setLoading(true);

            getCachedUser(codeUser)
                .then((userData) => {
                    if (!abortControllerRef.current?.signal.aborted) {
                        setUser(userData);
                    }
                })
                .catch(() => {
                    if (!abortControllerRef.current?.signal.aborted) {
                        showToast('error', 'Không thể tải thông tin chi tiết.');
                    }
                })
                .finally(() => {
                    if (!abortControllerRef.current?.signal.aborted) {
                        setLoading(false);
                    }
                });
        } else {
            setUser(null);
        }

        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [isOpen, codeUser, showToast]);

    // Render vai trò
    const RolesDisplay = useMemo(() => {
        if (!user?.roles?.length) return null;
        return (
            <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Vai trò</label>
                <div className="flex flex-wrap gap-2">
                    {user.roles.map((role) => (
                        <span key={role.id} className="inline-flex px-3 py-1 text-sm font-medium bg-purple-100 text-purple-800 rounded-full">
                            {role.name}
                        </span>
                    ))}
                </div>
            </div>
        );
    }, [user]);

    const userDisplay = useMemo(() => {
        if (!user) return null;

        const avatarSrc = !user.avatarUrl
            ? ''
            : user.avatarUrl === 'default-avatar_zb9by3.jpg'
                ? `${DEFAULT_IMAGE_URL}${user.avatarUrl}`
                : `${IMAGE_URL}${user.avatarUrl}`;

        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Avatar */}
                    <div className="md:col-span-2 flex justify-center mb-4">
                        {avatarSrc ? (
                            <img
                                src={avatarSrc}
                                alt="User Avatar"
                                className="rounded-full w-24 h-24 object-cover border"
                            />
                        ) : (
                            <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                                No Avatar
                            </div>
                        )}
                    </div>
                    {/* Thông tin cơ bản */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Mã người dùng</label>
                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{user.codeUser}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Họ và tên</label>
                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{user.fullname}</p>
                    </div>
                    <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <p className="text-sm text-gray-900 bg-gray-50 p-3 rounded-md">{user.email}</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Giới tính</label>
                        <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${user.gender ? 'bg-pink-100 text-pink-800' : 'bg-blue-100 text-blue-800'}`}>
                            {user.gender ? 'Nữ' : 'Nam'}
                        </span>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Trạng thái</label>
                        <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${user.status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            {user.status ? 'Hoạt động' : 'Không hoạt động'}
                        </span>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tình trạng xác thực</label>
                        <span className={`inline-flex px-3 py-1 text-sm font-medium rounded-full ${user.isAccountVerified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                            {user.isAccountVerified ? 'Đã xác thực' : 'Chưa xác thực'}
                        </span>
                    </div>
                    {RolesDisplay}
                </div>
            </div>
        );
    }, [user, RolesDisplay]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg">
            {loading ? (
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-2 text-gray-500">Đang tải...</span>
                </div>
            ) : user ? (
                userDisplay
            ) : (
                <p className="text-center text-gray-500">Không có dữ liệu để hiển thị</p>
            )}
        </Modal>
    );
};
