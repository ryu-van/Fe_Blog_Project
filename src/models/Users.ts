// src/models/User.ts
import type { Role } from './Roles';

export interface User {
    id: number;
    fullname: string;
    email: string;
    codeUser: string;
    gender: boolean;                // true = Nữ, false = Nam
    status: boolean;                // true = Hoạt động
    isAccountVerified: boolean;
    dateOfBirth?: string | null;
    roles?: Role[];
    avatarUrl: string;
}

export interface UserFormInput {
    fullName: string;
    email: string;
    birthDate: string;
    password: string;
    gender: string;
    role: string;
    avatar: File | null;
}

// Props cho modal chi tiết
export interface DetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    codeUser?: string | null;
}

// Props cho modal update
export interface UpdateModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    codeUser?: string | null;
    onSave: (user: User) => Promise<void> | void;
}
export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}