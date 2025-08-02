import React, { useState, useEffect, useCallback, useRef, useMemo, memo } from 'react';
import {
    Search, Users, Filter, Eye, Edit,
    ChevronLeft, ChevronRight, CheckCircle, XCircle
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { UserUpdateModal } from '../../components/admin/users/UserUpdateModal';
import { UserDetailModal } from '../../components/admin/users/UserDetailModal';
import { getUsers, updateUserStatus, updateUser } from '../../services/UserService';
import Toast from '../../components/commons/Toast';
import { useToast } from '../../components/commons/useToastHook';
import axios from 'axios';
import type { User } from '../../models/Users';

// Debounce hook with cleanup
const useDebounce = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => setDebouncedValue(value), delay);
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, [value, delay]);
    return debouncedValue;
};

const TableHeader = memo(() => (
    <thead className="bg-gray-50 border-b border-gray-100">
        <tr>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">STT</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Thông tin</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Mã người dùng</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Giới tính</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Trạng thái</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Tình trạng xác thực</th>
            <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Hành động</th>
        </tr>
    </thead>
));

const LoadingRow = memo(() => (
    <tr>
        <td colSpan={7} className="text-center py-10 text-gray-500">
            <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mr-2"></div>
                Đang tải dữ liệu...
            </div>
        </td>
    </tr>
));

const EmptyRow = memo(() => (
    <tr>
        <td colSpan={7} className="text-center py-10 text-gray-500">
            Không có người dùng nào được tìm thấy.
        </td>
    </tr>
));

const UserRow = memo(({
    user,
    index,
    currentPage,
    limit,
    onShowDetail,
    onShowUpdate,
    onToggleStatus
}: {
    user: User;
    index: number;
    currentPage: number;
    limit: number;
    onShowDetail: (codeUser: string) => void;
    onShowUpdate: (codeUser: string) => void;
    onToggleStatus: (user: User) => void;
}) => (
    <tr className="hover:bg-gray-50 transition-colors">
        <td className="px-4 py-3 whitespace-nowrap text-sm">{currentPage * limit + index + 1}</td>
        <td className="px-4 py-3 whitespace-nowrap">
            <div className="font-medium text-gray-900">{user.fullname}</div>
            <div className="text-sm text-gray-500">{user.email}</div>
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm font-mono">{user.codeUser}</td>
        <td className="px-4 py-3 whitespace-nowrap text-sm">{user.gender ? "Nữ" : "Nam"}</td>
        <td className="px-4 py-3 whitespace-nowrap">
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.status
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
                }`}>
                {user.status ? "Hoạt động" : "Không hoạt động"}
            </span>
        </td>
        <td className="px-4 py-3 whitespace-nowrap">
            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${user.isAccountVerified
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
                }`}>
                {user.isAccountVerified ? "Đã xác thực" : "Chưa xác thực"}
            </span>
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm">
            <div className="flex flex-col sm:flex-row gap-2">
                <button
                    onClick={() => onShowDetail(user.codeUser)}
                    className="text-blue-600 hover:text-blue-800 flex items-center gap-1 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                    title="Xem chi tiết"
                >
                    <Eye className="w-4 h-4" /> Xem
                </button>
                <button
                    onClick={() => onShowUpdate(user.codeUser)}
                    className="text-green-600 hover:text-green-800 flex items-center gap-1 hover:bg-green-50 px-2 py-1 rounded transition-colors"
                    title="Chỉnh sửa"
                >
                    <Edit className="w-4 h-4" /> Sửa
                </button>
                <button
                    onClick={() => onToggleStatus(user)}
                    className={`flex items-center gap-1 px-2 py-1 rounded transition-colors ${user.status
                        ? 'text-red-600 hover:text-red-800 hover:bg-red-50'
                        : 'text-green-600 hover:text-green-800 hover:bg-green-50'
                        }`}
                    title={user.status ? "Ngưng hoạt động" : "Kích hoạt"}
                >
                    {user.status ? <XCircle className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
                    {user.status ? "Ngưng" : "Kích hoạt"}
                </button>
            </div>
        </td>
    </tr>
));

const ContentUser: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { toast, showToast, hideToast } = useToast();

    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalPage, setTotalPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [selectedUserCodeUser, setSelectedUserCodeUser] = useState<string | null>(null);

    const [localSearch, setLocalSearch] = useState(searchParams.get("keyword") || "");
    const debouncedSearch = useDebounce(localSearch, 500);

    const cacheRef = useRef<Map<string, { data: any; timestamp: number }>>(new Map());
    const CACHE_DURATION = 30000; // 30 seconds
    const MAX_CACHE_SIZE = 15;

    const abortControllerRef = useRef<AbortController | null>(null);

    const urlParams = useMemo(() => ({
        currentPage: parseInt(searchParams.get("page") || "0", 10),
        limit: parseInt(searchParams.get("limit") || "5", 10),
        status: searchParams.get("status") || "all",
        gender: searchParams.get("gender") || "all"
    }), [searchParams]);

    const { currentPage, limit, status, gender } = urlParams;

    const queryParams = useMemo(() => ({
        page: currentPage,
        limit,
        status,
        gender,
        search: debouncedSearch
    }), [currentPage, limit, status, gender, debouncedSearch]);

    const updateParams = useCallback((newParams: Record<string, string | number>) => {
        const updated = new URLSearchParams(searchParams.toString());
        Object.entries(newParams).forEach(([key, value]) => updated.set(key, String(value)));
        setSearchParams(updated, { replace: true });
    }, [searchParams, setSearchParams]);

    const getCacheKey = useCallback((params: Record<string, string>) => JSON.stringify(params), []);
    const isValidCache = useCallback((timestamp: number) => Date.now() - timestamp < CACHE_DURATION, []);
    const cleanCache = useCallback(() => {
        if (cacheRef.current.size > MAX_CACHE_SIZE) {
            const entries = Array.from(cacheRef.current.entries());
            const sortedEntries = entries.sort((a, b) => b[1].timestamp - a[1].timestamp);
            cacheRef.current.clear();
            sortedEntries.slice(0, MAX_CACHE_SIZE - 5).forEach(([key, value]) => {
                cacheRef.current.set(key, value);
            });
        }
    }, []);

    const fetchUsers = useCallback(async (params: typeof queryParams) => {
        if (abortControllerRef.current) abortControllerRef.current.abort();
        const controller = new AbortController();
        abortControllerRef.current = controller;
        const requestParams: Record<string, string> = {
            page: String(params.page),
            limit: String(params.limit),
            sort: "id",
            keyword: params.search,
        };
        if (params.status !== "all") requestParams.status = params.status;
        if (params.gender !== "all") requestParams.gender = params.gender === "male" ? "nam" : "nu";
        const cacheKey = getCacheKey(requestParams);
        const cached = cacheRef.current.get(cacheKey);
        if (cached && isValidCache(cached.timestamp)) {
            setUsers(cached.data.userList || []);
            setTotalPage(cached.data.totalPage || 1);
            setTotalItems(cached.data.totalItems || 0);
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const res = await getUsers(requestParams, controller.signal);
            const responseData = res.data;
            cacheRef.current.set(cacheKey, { data: responseData, timestamp: Date.now() });
            cleanCache();
            setUsers(responseData.userList || []);
            setTotalPage(responseData.totalPage || 1);
            setTotalItems(responseData.totalItems || 0);
        } catch (err: any) {
            if (
                axios.isCancel?.(err) ||
                err.name === "AbortError" ||
                err.code === "ERR_CANCELED"
            ) return;
            setUsers([]);
            setTotalPage(1);
            setTotalItems(0);
            showToast('error', 'Không thể tải dữ liệu người dùng.');
        } finally {
            setLoading(false);
            abortControllerRef.current = null;
        }
    }, [getCacheKey, isValidCache, cleanCache, showToast]);

    useEffect(() => { fetchUsers(queryParams); }, [fetchUsers, queryParams]);
    useEffect(() => {
        if (debouncedSearch !== searchParams.get("keyword")) {
            updateParams({ keyword: debouncedSearch, page: 0 });
        }
    }, [debouncedSearch, searchParams, updateParams]);

    const handleFilterChange = useCallback((key: string, value: string) => {
        if (key === "keyword") setLocalSearch(value);
        else updateParams({ [key]: value, page: 0 });
    }, [updateParams]);
    const handleLimitChange = useCallback((value: number) => updateParams({ limit: value, page: 0 }), [updateParams]);
    const handlePageChange = useCallback((page: number) => {
        if (page !== currentPage && page >= 0 && page < totalPage) {
            updateParams({ page });
        }
    }, [currentPage, totalPage, updateParams]);
    const statusUpdateQueueRef = useRef<Promise<any>>(Promise.resolve());
    const handleToggleStatus = useCallback(async (user: User) => {
        const newStatus = !user.status;
        if (!window.confirm(
            `Bạn có chắc muốn ${newStatus ? 'kích hoạt' : 'ngưng hoạt động'} người dùng này?`
        )) return;
        setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: newStatus } : u));
        statusUpdateQueueRef.current = statusUpdateQueueRef.current
            .then(async () => {
                let retries = 3;
                while (retries > 0) {
                    try {
                        await updateUserStatus(user.codeUser, newStatus);
                        showToast('success', `${newStatus ? 'Kích hoạt' : 'Ngưng hoạt động'} người dùng thành công.`);
                        Array.from(cacheRef.current.keys()).forEach(key => {
                            if (key.includes(user.codeUser)) cacheRef.current.delete(key);
                        });
                        break;
                    } catch (err) {
                        retries--;
                        if (retries === 0) {
                            setUsers(prev => prev.map(u => u.id === user.id ? { ...u, status: !newStatus } : u));
                            showToast('error', 'Không thể cập nhật trạng thái.');
                        } else {
                            await new Promise(resolve => setTimeout(resolve, 1000));
                        }
                    }
                }
            }).catch(console.error);
    }, [showToast]);
    const handleShowDetail = useCallback((codeUser: string) => {
        setSelectedUserCodeUser(codeUser);
        setShowDetailModal(true);
    }, []);
    const handleShowUpdate = useCallback((codeUser: string) => {
        setSelectedUserCodeUser(codeUser);
        setShowUpdateModal(true);
    }, []);
    const handleCloseModal = useCallback(() => {
        setShowDetailModal(false);
        setShowUpdateModal(false);
        setSelectedUserCodeUser(null);
    }, []);
    const handleSaveUpdate = useCallback(async (updatedUser: User) => {
        try {
            const updateData = {
                fullname: updatedUser.fullname,
                email: updatedUser.email,
                gender: updatedUser.gender,
                status: updatedUser.status,
                roles: updatedUser.roles?.map(role => ({ id: role.id, name: role.name })) || []
            };
            await updateUser(updateData, updatedUser.codeUser);
            showToast('success', 'Cập nhật thành công!');
            setUsers(prev => prev.map(u => (u.id === updatedUser.id ? { ...u, ...updatedUser } : u)));
            Array.from(cacheRef.current.keys()).forEach(key => {
                if (key.includes(updatedUser.codeUser)) cacheRef.current.delete(key);
            });
            handleCloseModal();
        } catch (err) {
            showToast('error', 'Không thể cập nhật người dùng.');
        }
    }, [showToast, handleCloseModal]);
    const handleClearFilters = useCallback(() => {
        setLocalSearch("");
        setSearchParams({
            page: "0",
            limit: String(limit),
            keyword: "",
            status: "all",
            gender: "all"
        });
        cacheRef.current.clear();
    }, [limit, setSearchParams]);
    const handleNavigateToCreate = useCallback(() => navigate("/admin/users/create"), [navigate]);
    useEffect(() => () => { if (abortControllerRef.current) abortControllerRef.current.abort(); }, []);
    const userRows = useMemo(() => users.map((user, index) => (
        <UserRow
            key={user.id}
            user={user}
            index={index}
            currentPage={currentPage}
            limit={limit}
            onShowDetail={handleShowDetail}
            onShowUpdate={handleShowUpdate}
            onToggleStatus={handleToggleStatus}
        />
    )), [users, currentPage, limit, handleShowDetail, handleShowUpdate, handleToggleStatus]);

    return (
        <div className="p-6">
            {toast && (
                <Toast
                    type={toast.type}
                    message={toast.message}
                    onClose={hideToast}
                />
            )}
            <div className="mb-6 flex justify-between items-center">
                <div className="flex gap-3 items-center">
                    <div className="p-2 bg-blue-600 rounded">
                        <Users className="text-white w-6 h-6" />
                    </div>
                    <h1 className="text-2xl font-bold">Quản lý người dùng</h1>
                </div>
                <button
                    onClick={handleNavigateToCreate}
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                >
                    + Thêm người dùng
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-gray-100">
                <div className="flex gap-4 flex-wrap">
                    <div className="relative w-full md:w-1/4">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm..."
                            value={localSearch}
                            onChange={(e) => handleFilterChange("keyword", e.target.value)}
                           className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>
                    <select
                        className="px-7 py-2 border border-gray-200 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={status}
                        onChange={(e) => handleFilterChange("status", e.target.value)}
                    >
                        <option value="all">Tất cả trạng thái</option>
                        <option value="active">Hoạt động</option>
                        <option value="inactive">Không hoạt động</option>
                    </select>
                    <select
                        className="px-8 py-2 border border-gray-200 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={gender}
                        onChange={(e) => handleFilterChange("gender", e.target.value)}
                    >
                        <option value="all">Tất cả giới tính</option>
                        <option value="male">Nam</option>
                        <option value="female">Nữ</option>
                    </select>
                    <select
                        className="px-8 py-2 border border-gray-200 rounded-full focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={limit}
                        onChange={(e) => handleLimitChange(Number(e.target.value))}
                    >
                        <option value={5}>Hiển thị 5</option>
                        <option value={10}>Hiển thị 10</option>
                        <option value={15}>Hiển thị 15</option>
                        <option value={20}>Hiển thị 20</option>
                    </select>
                    <button
                        onClick={handleClearFilters}
                        className="px-8 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors"
                    >
                        Xóa bộ lọc
                    </button>
                </div>
            </div>
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="min-w-full table-auto divide-y divide-gray-200">
                    <TableHeader />
                    <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <LoadingRow />
                        ) : users.length === 0 ? (
                            <EmptyRow />
                        ) : (
                            userRows
                        )}
                    </tbody>
                </table>
                {!loading && users.length > 0 && (
                    <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                        <div className="text-sm text-gray-600">
                            Hiển thị {currentPage * limit + 1} - {Math.min((currentPage + 1) * limit, totalItems)} của {totalItems} người dùng
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handlePageChange(Math.max(0, currentPage - 1))}
                                disabled={currentPage === 0}
                                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <div className="flex gap-1">
                                {Array.from({ length: totalPage }, (_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handlePageChange(i)}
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
                                onClick={() => handlePageChange(Math.min(totalPage - 1, currentPage + 1))}
                                disabled={currentPage === totalPage - 1}
                                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            <UserDetailModal
                isOpen={showDetailModal}
                onClose={handleCloseModal}
                title="Chi tiết người dùng"
                codeUser={selectedUserCodeUser}
            />
            <UserUpdateModal
                isOpen={showUpdateModal}
                onClose={handleCloseModal}
                title="Cập nhật thông tin người dùng"
                codeUser={selectedUserCodeUser}
                onSave={handleSaveUpdate}
            />
        </div>
    );
};

export default memo(ContentUser);
