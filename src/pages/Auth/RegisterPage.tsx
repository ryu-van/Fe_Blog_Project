import * as React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Eye, EyeOff, User, Mail, Lock, Calendar, ShieldCheck } from 'lucide-react';
import bloglogo from '../../assets/blogg.png';
import { registerUser } from "../../services/AuthService";
import { useNavigate } from "react-router-dom";


const schema = yup.object({
  fullname: yup.string().required('Họ tên không được để trống'), // key phải đúng!
  email: yup.string().email('Email không hợp lệ').required('Email là bắt buộc'),
  gender: yup.string().required('Chọn giới tính'),
  dateOfBirth: yup.string().required('Chọn ngày sinh'),
  password: yup.string().min(6, 'Mật khẩu ít nhất 6 ký tự').required('Mật khẩu là bắt buộc'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Mật khẩu xác nhận không khớp')
    .required('Vui lòng xác nhận mật khẩu'),
  terms: yup.boolean().required('Bạn phải đồng ý điều khoản').oneOf([true], 'Bạn phải đồng ý điều khoản'),
}).required();

interface RegisterFormData {
  fullname: string;
  email: string;
  gender: string; // "male" hoặc "female"
  dateOfBirth: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

export default function RegisterPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);
  const [submitError, setSubmitError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
    watch,
    reset
  } = useForm<RegisterFormData>({
    resolver: yupResolver(schema),
    mode: 'all',
    defaultValues: {
      fullname: '',
      email: '',
      gender: '',
      dateOfBirth: '',
      password: '',
      confirmPassword: '',
      terms: false
    }
  });

  const password = watch('password');
  const passwordStrength = (() => {
    if (!password) return { score: 0, text: '', color: '' };
    let score = 0;
    if (password.length >= 6) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    switch (score) {
      case 0: case 1: return { score: 20, text: 'Yếu', color: 'bg-red-500' };
      case 2: return { score: 40, text: 'Trung bình', color: 'bg-yellow-500' };
      case 3: return { score: 60, text: 'Khá', color: 'bg-blue-400' };
      case 4: return { score: 80, text: 'Mạnh', color: 'bg-blue-600' };
      case 5: return { score: 100, text: 'Rất mạnh', color: 'bg-blue-900' };
      default: return { score: 0, text: '', color: '' };
    }
  })();
  const navigate = useNavigate();

  // SUBMIT: gửi JSON object (không phải FormData!)
  const onSubmit = async (data: RegisterFormData) => {
    setSubmitError(null);
    try {
      // gender boolean (true = nữ, false = nam)
      const genderBoolean = data.gender === "female";
      const formData = new FormData();
      formData.append('fullname', data.fullname);
      formData.append('email', data.email);
      formData.append('gender', genderBoolean.toString());
      formData.append('dateOfBirth', data.dateOfBirth); // "yyyy-MM-dd"
      formData.append('password', data.password);

      await registerUser(formData); // gửi FormData
      alert('Đăng ký thành công! Hãy kiểm tra email để xác nhận tài khoản.');
      reset();
      // Sau khi đăng ký thành công:
navigate(`/verify?email=${encodeURIComponent(data.email)}`, { state: { email: data.email } });


    } catch (err: any) {
      if (err.response?.data) {
        const apiError = err.response.data;
        if (Array.isArray(apiError)) {
          apiError.forEach((msg: string) => {
            const [field, ...rest] = msg.split(':');
            if (field && rest.length) {
              setError(field.trim() as keyof RegisterFormData, {
                type: 'manual',
                message: rest.join(':').trim()
              });
            }
          });
          setSubmitError(apiError.join('\n'));
        } else if (typeof apiError === "string") {
          setSubmitError(apiError);
        } else {
          setSubmitError("Đăng ký thất bại. Vui lòng thử lại!");
        }
      } else {
        setSubmitError("Có lỗi mạng hoặc server, vui lòng thử lại sau!");
      }
    }
  };

  const ErrorMessage = ({ message }: { message?: string }) =>
    message ? <p className="text-xs text-red-500 mt-1">{message}</p> : <div className="h-5" />;

  const InputField = ({
    label, icon: Icon, type = 'text', error, ...props
  }: any) => (
    <div className="w-full">
      <label className="block mb-1 text-sm font-semibold text-blue-900">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3 top-3 w-5 h-5 text-blue-400" />}
        <input
          type={type}
          className={`w-full max-w-none pl-12 pr-4 py-3 rounded-2xl bg-white border-2 focus:bg-white border-blue-100 focus:border-blue-600 outline-none transition-all text-base
            ${error ? 'border-red-300 bg-red-50' : ''}`}
          {...props}
        />
      </div>
      <ErrorMessage message={error?.message} />
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 to-blue-700 px-2">
      <div className="flex w-full max-w-7xl bg-white/95 shadow-2xl rounded-3xl overflow-hidden">
        {/* Panel trang trí bên trái */}
        <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-blue-800 to-blue-500 flex-col items-center justify-center relative text-white p-8">
          <div className="absolute -top-8 -left-8 w-24 h-24 bg-blue-900/20 rounded-full"></div>
          <div className="absolute -bottom-8 -right-8 w-32 h-32 bg-blue-900/20 rounded-full"></div>
          <div className="z-10 flex flex-col items-center text-center">
            <div className="bg-blue-700/30 rounded-full p-5 mb-4 shadow-md">
              <ShieldCheck size={48} className="text-white drop-shadow-lg" />
              <img src={bloglogo} alt="logo_blog" className="w-16 h-16 rounded-full mt-3 object-cover bg-white" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Chào mừng đến với Blog!</h3>
            <p className="text-lg mb-4">Tham gia cộng đồng, chia sẻ kiến thức và trải nghiệm những tiện ích tuyệt vời!</p>
            <ul className="space-y-2 text-sm opacity-80">
              <li>• Miễn phí 100% - Đăng ký siêu nhanh</li>
              <li>• Bảo mật thông tin cá nhân</li>
              <li>• Giao diện thân thiện, tối ưu trải nghiệm</li>
            </ul>
          </div>
        </div>
        {/* Form đăng ký bên phải */}
        <div className="w-full md:w-1/2 p-8 sm:p-10 flex items-center justify-center">
          <div className="w-full">
            {/* Logo chỉ hiện trên mobile */}
            <div className="flex justify-center mb-4 md:hidden">
              <img src={bloglogo} alt="logo_blog" className="w-20 h-20 rounded-full shadow-lg object-cover bg-white" />
            </div>
            <h2 className="text-2xl sm:text-3xl text-center font-bold text-blue-900 mb-4">Đăng ký tài khoản</h2>
            <form className="space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
              {/* Hiển thị lỗi submit tổng */}
              {submitError && (
                <div className="text-red-500 text-center text-sm py-2">{submitError}</div>
              )}
              {/* Họ tên - Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Họ và tên"
                  icon={User}
                  error={errors.fullname}
                  placeholder="Nhập họ tên"
                  {...register('fullname')}
                />
                <InputField
                  label="Email"
                  icon={Mail}
                  type="email"
                  error={errors.email}
                  placeholder="Nhập email"
                  {...register('email')}
                />
              </div>
              {/* Giới tính - Ngày sinh */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="w-full">
                  <label className="block mb-1 text-sm font-semibold text-blue-900">Giới tính</label>
                  <div className="flex gap-6 px-2 py-2 bg-white rounded-2xl border-2 border-blue-100">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" value="male" {...register('gender')} className="accent-blue-700" />
                      <span>Nam</span>
                    </label>
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input type="radio" value="female" {...register('gender')} className="accent-blue-700" />
                      <span>Nữ</span>
                    </label>
                  </div>
                  <ErrorMessage message={errors.gender?.message} />
                </div>
                <InputField
                  label="Ngày sinh"
                  icon={Calendar}
                  type="date"
                  error={errors.dateOfBirth}
                  {...register('dateOfBirth')}
                />
              </div>
              {/* Mật khẩu - Xác nhận mật khẩu */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Password */}
                <div className="w-full">
                  <label className="block mb-1 text-sm font-semibold text-blue-900">Mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-blue-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className={`w-full max-w-none pl-12 pr-10 py-3 rounded-2xl bg-white border-2 focus:bg-white border-blue-100 focus:border-blue-600 outline-none transition-all text-base
                        ${errors.password ? 'border-red-300 bg-red-50' : ''}`}
                      placeholder="Nhập mật khẩu"
                      {...register('password')}
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-3 top-2.5 text-blue-500 hover:text-blue-700"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {/* Độ mạnh mật khẩu */}
                  {password && (
                    <div className="mt-2">
                      <div className="w-full bg-blue-100 rounded h-1 mb-1">
                        <div
                          className={`h-1 rounded transition-all ${passwordStrength.color}`}
                          style={{ width: `${passwordStrength.score}%` }}
                        />
                      </div>
                      <div className="text-xs text-blue-800 text-right">{passwordStrength.text}</div>
                    </div>
                  )}
                  <ErrorMessage message={errors.password?.message} />
                </div>
                {/* Confirm Password */}
                <div className="w-full">
                  <label className="block mb-1 text-sm font-semibold text-blue-900">Xác nhận mật khẩu</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 w-5 h-5 text-blue-400" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      className={`w-full max-w-none pl-12 pr-10 py-3 rounded-2xl bg-white border-2 focus:bg-white border-blue-100 focus:border-blue-600 outline-none transition-all text-base
                        ${errors.confirmPassword ? 'border-red-300 bg-red-50' : ''}`}
                      placeholder="Nhập lại mật khẩu"
                      {...register('confirmPassword')}
                    />
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setShowConfirmPassword((s) => !s)}
                      className="absolute right-3 top-2.5 text-blue-500 hover:text-blue-700"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <ErrorMessage message={errors.confirmPassword?.message} />
                </div>
              </div>
              {/* Checkbox điều khoản */}
              <div className="flex items-start gap-3 p-3 bg-white rounded-2xl border-2 border-blue-100">
                <input
                  type="checkbox"
                  {...register('terms')}
                  className="mt-1 w-4 h-4 accent-blue-700"
                />
                <span className="text-sm text-blue-900">
                  Tôi đồng ý với&nbsp;
                  <a href="#" className="text-blue-700 underline hover:text-blue-900">Điều khoản sử dụng</a>
                  &nbsp;và&nbsp;
                  <a href="#" className="text-blue-700 underline hover:text-blue-900">Chính sách bảo mật</a>
                </span>
              </div>
              <ErrorMessage message={errors.terms?.message} />
              {/* Nút đăng ký */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-blue-800 hover:bg-blue-900 text-white font-bold shadow-lg transition-all disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2 justify-center">
                    <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Đang xử lý...
                  </span>
                ) : (
                  'Đăng ký ngay'
                )}
              </button>
              {/* Link đăng nhập */}
              <div className="text-center pt-2">
                <span className="text-sm text-blue-900">Đã có tài khoản?&nbsp;
                  <a href="#" className="text-blue-700 underline hover:text-blue-900 font-medium">
                    Đăng nhập
                  </a>
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
