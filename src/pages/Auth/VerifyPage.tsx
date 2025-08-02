import * as React from 'react';
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from "react-router-dom";
import { verifyAccount } from '../../services/AuthService';

function VerifyPage() {
  // Lấy email từ location.state hoặc query param
  const location = useLocation();
  const navigate = useNavigate();
  let email = location.state?.email || '';
  if (!email) {
    // fallback lấy từ query param (ví dụ reload trang)
    const params = new URLSearchParams(location.search);
    email = params.get('email') || '';
  }

  // Nếu không có email thì quay về đăng ký
  useEffect(() => {
    if (!email) navigate("/register");
  }, [email, navigate, email]);

  const [seconds, setSeconds] = useState<number>(59);
  const [minutes, setMinutes] = useState<number>(4);
  const [isExpired, setIsExpired] = useState<boolean>(false);
  const [open, setOpen] = useState<boolean>(false);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const inputs = useRef<Array<HTMLInputElement | null>>([]);

  // Countdown timer
  useEffect(() => {
    let timeInterval: any = setTimeout(() => {
      if (seconds > 0) setSeconds(seconds - 1);
      if (seconds === 0) {
        if (minutes === 0) {
          setIsExpired(true);
          clearInterval(timeInterval);
        } else {
          setMinutes(minutes - 1);
          setSeconds(59);
        }
      }
    }, 1000);
    return () => clearInterval(timeInterval);
  }, [seconds, minutes]);

  // Xử lý nhập số
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const value = e.target.value;
    if (/^\d$/.test(value)) {
      if (index < 5) inputs.current[index + 1]?.focus();
    } else {
      e.target.value = '';
    }
  };

  // Xử lý backspace
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !e.currentTarget.value && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  // Lấy mã OTP đã nhập
  const getOtp = () => {
    return inputs.current.map(input => input?.value).join('');
  };

  // Xác thực tài khoản
  const handleVerify = async () => {
    setOtpError(null);
    setApiError(null);

    const otp = getOtp();
    if (otp.length !== 6) {
      setOtpError("Vui lòng nhập đủ 6 số mã xác nhận.");
      return;
    }

    setSubmitting(true);
    try {
      await verifyAccount(email, otp);
      setOpen(true); // mở modal xác nhận thành công
    } catch (err: any) {
      if (err?.response?.data) setApiError(err.response.data);
      else setApiError("Xác nhận thất bại. Vui lòng kiểm tra mã và thử lại!");
    } finally {
      setSubmitting(false);
    }
  };

  // Gửi lại mã (reset form + gọi API resend nếu có)
  const handleResend = async () => {
    setMinutes(4); setSeconds(59); setIsExpired(false); setOtpError(null); setApiError(null);
    inputs.current.forEach(input => { if (input) input.value = ''; });
    inputs.current[0]?.focus();
    // Gọi API gửi lại mã nếu có
    // await resendOtp(email);
    alert("Đã gửi lại mã xác nhận cho email: " + email);
  };

  // Format hiển thị thời gian
  const formatTime = (min: number, sec: number) =>
    `${min}:${sec.toString().padStart(2, '0')}`;

  return (
    <div className='min-h-screen bg-gradient-to-br from-[#09203f] to-[#4e4376] px-4 pt-24'>
      <header className="w-full bg-white shadow sm:px-8 px-4 py-4 fixed top-0 left-0 z-50 ">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">TechBox</h1>
          <nav>
            <a href="/login" className="text-blue-600 hover:underline font-medium">Đăng Nhập</a>
            <a href="/register" className="text-blue-600 hover:underline font-medium ml-4">Đăng Ký</a>
          </nav>
        </div>
      </header>
      <div className='border-2 border-gray-300 rounded-lg shadow-lg w-full max-w-2xl mx-auto mt-4 bg-white p-4 sm:p-6 lg:p-8 text-gray-800'>
        <div className='flex flex-col items-center'>
          <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24"
            fill="none" stroke="blue" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className="mb-6">
            <rect width="16" height="13" x="6" y="4" rx="2" />
            <path d="m22 7-7.1 3.78c-.57.3-1.23.3-1.8 0L6 7" />
            <path d="M2 8v11c0 1.1.9 2 2 2h14" />
          </svg>
          <h2 className='text-3xl mb-4 font-extrabold text-center'>Xác Nhận Địa Chỉ Email</h2>
          <p className='text-lg text-center'>
            Chúng tôi đã gửi một mã xác nhận đến <b>{email}</b>.<br />
            Vui lòng kiểm tra hộp thư đến và nhập mã bên dưới.
          </p>
          <p className='text-center text-sm'>Nếu như không thực hiện xác thực, bạn sẽ không thể đăng nhập bằng tài khoản mạng xã hội.</p>

          {!isExpired ? (
            <p className='mb-3 text-gray-700'>
              Mã xác nhận sẽ tồn tại trong: <span className="font-semibold text-blue-600">{formatTime(minutes, seconds)}</span>
            </p>
          ) : (
            <p className='mb-3 text-red-600 font-semibold'>
              Mã xác nhận đã hết hạn. Vui lòng gửi lại mã mới.
            </p>
          )}

          {/* Hiển thị lỗi */}
          {otpError && <p className="text-red-500 mb-2">{otpError}</p>}
          {apiError && <p className="text-red-500 mb-2">{apiError}</p>}

          <div className="flex justify-center space-x-2 sm:space-x-3 mb-4 sm:mb-6 px-2">
            {[...Array(6)].map((_, i) => (
              <input
                key={i}
                type="text"
                maxLength={1}
                className="w-8 h-10 sm:w-10 sm:h-12 lg:w-12 lg:h-14 text-lg sm:text-xl lg:text-2xl text-center border border-gray-300 rounded-lg shadow focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                onChange={(e) => handleChange(e, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
                disabled={isExpired || submitting}
                ref={(el: HTMLInputElement | null) => {
                  inputs.current[i] = el;
                }}
              />
            ))}
          </div>

          <div className="flex flex-col items-center space-y-3">
            <button
              type="button"
              className={`bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors duration-300 ${isExpired || submitting
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:bg-blue-700'
                }`}
              disabled={isExpired || submitting}
              onClick={handleVerify}>
              {submitting ? "Đang xác thực..." : "Xác Nhận"}
            </button>
            {open && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-6">
                  <div className="text-center">
                    <div className="flex justify-center mb-4">
                      <svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-check-check">
                        <path d="M18 6 7 17l-5-5" />
                        <path d="m22 10-7.5 7.5L13 16" />
                      </svg>
                    </div>
                    <h3 className="mb-5 text-lg font-normal text-gray-500">
                      Bạn đã xác nhận thành công! Quay lại trang đăng nhập.
                    </h3>
                    <button
                      type="button"
                      className="text-white bg-blue-600 hover:bg-blue-800 font-medium rounded-lg text-sm inline-flex items-center px-5 py-2.5"
                      onClick={() => navigate("/login")}>
                      Đăng nhập ngay
                    </button>
                  </div>
                </div>
              </div>
            )}
            <button
              type="button"
              onClick={handleResend}
              className={`px-6 py-2 rounded-lg border-2 transition-colors duration-300 ${isExpired
                ? 'border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white'
                : 'border-gray-300 text-gray-400 cursor-not-allowed'
                }`}
              disabled={!isExpired}>
              Gửi lại mã
            </button>
          </div>
        </div>
      </div>
    </div >
  );
}

export default VerifyPage;
