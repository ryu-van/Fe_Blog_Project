import React, { useState } from 'react';
import { Home, User, Heart, Share2, MessageCircle, ChevronDown, Bell, Search } from 'lucide-react';
import { getCategories } from '../../services/CategoryService';
const topLikedArticles = [
    { id: 'article6', title: 'Bảo mật web: Những điều cần biết', likes: 167 },
    { id: 'article3', title: 'Tối ưu hóa hiệu suất website', likes: 156 },
    { id: 'article1', title: 'Xu hướng thiết kế web 2024', likes: 125 },
    { id: 'article5', title: 'JavaScript ES2024 có gì mới?', likes: 94 },
    { id: 'article2', title: 'React vs Vue: So sánh chi tiết', likes: 89 },
];

const articles = [
    {
        id: 'article1',
        title: 'Xu hướng thiết kế web 2024',
        desc: 'Khám phá những xu hướng thiết kế web hot nhất năm 2024 và cách áp dụng chúng vào dự án của bạn.',
        date: '15 Tháng 6, 2024',
        read: '5 phút đọc',
        likes: 125,
        comments: 18,
        gradient: 'from-blue-400 to-blue-600',
        author: 'Minh Tuấn'
    },
    {
        id: 'article2',
        title: 'React vs Vue: So sánh chi tiết',
        desc: 'Phân tích sâu về ưu nhược điểm của React và Vue để giúp bạn chọn framework phù hợp.',
        date: '12 Tháng 6, 2024',
        read: '8 phút đọc',
        likes: 89,
        comments: 24,
        gradient: 'from-blue-500 to-purple-600',
        author: 'Thảo Nguyễn'
    },
    {
        id: 'article3',
        title: 'Tối ưu hóa hiệu suất website',
        desc: 'Những kỹ thuật và công cụ giúp tăng tốc độ tải trang và cải thiện trải nghiệm người dùng.',
        date: '10 Tháng 6, 2024',
        read: '6 phút đọc',
        likes: 156,
        comments: 32,
        gradient: 'from-green-400 to-blue-500',
        author: 'Đức Anh'
    },
    {
        id: 'article4',
        title: 'CSS Grid vs Flexbox',
        desc: 'Hướng dẫn chi tiết về cách sử dụng CSS Grid và Flexbox để tạo layout responsive.',
        date: '8 Tháng 6, 2024',
        read: '7 phút đọc',
        likes: 73,
        comments: 15,
        gradient: 'from-purple-400 to-pink-500',
        author: 'Linh Chi'
    },
    {
        id: 'article5',
        title: 'JavaScript ES2024 có gì mới?',
        desc: 'Tìm hiểu về những tính năng mới trong JavaScript ES2024 và cách sử dụng chúng hiệu quả.',
        date: '5 Tháng 6, 2024',
        read: '4 phút đọc',
        likes: 94,
        comments: 28,
        gradient: 'from-yellow-400 to-orange-500',
        author: 'Hoàng Nam'
    },
    {
        id: 'article6',
        title: 'Bảo mật web: Những điều cần biết',
        desc: 'Hướng dẫn toàn diện về bảo mật web, từ cơ bản đến nâng cao để bảo vệ ứng dụng.',
        date: '3 Tháng 6, 2024',
        read: '9 phút đọc',
        likes: 167,
        comments: 41,
        gradient: 'from-red-400 to-pink-500',
        author: 'Quỳnh Anh'
    },
];

export default function HomePage() {
    const [likedArticles, setLikedArticles] = useState<{ [key: string]: boolean }>({});
    const [showDropdown, setShowDropdown] = useState(false);

    const toggleLike = (articleId: string) => {
        setLikedArticles(prev => ({
            ...prev,
            [articleId]: !prev[articleId]
        }));
    };

    const handleShare = (articleTitle: string) => {
        if (navigator.share) {
            navigator.share({
                title: articleTitle,
                url: window.location.href
            });
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert('Link đã được sao chép vào clipboard!');
        }
    };

    React.useEffect(() => {
        const handleClick = () => setShowDropdown(false);
        if (showDropdown) {
            window.addEventListener('click', handleClick);
            return () => window.removeEventListener('click', handleClick);
        }
    }, [showDropdown]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
            {/* Navbar */}
            <nav className="bg-white/80 backdrop-blur-lg shadow-lg border-b border-blue-100/50 sticky top-0 z-50 w-full">
                <div className="w-full flex items-center justify-between h-16 px-0">
                    {/* Logo sát trái */}
                    <div className="flex items-center pl-4 md:pl-8">
                        <a href="#" className="flex items-center gap-x-3 select-none">
                            <div className="w-10 h-10 rounded-xl  bg-blue-600  flex items-center justify-center shadow-lg">
                                <span className="text-white font-bold text-lg">B</span>
                            </div>
                            <span className="text-2xl font-bold bg-blue-600 bg-clip-text text-transparent">
                                BoxBlog
                            </span>
                        </a>
                    </div>
                    {/* Center Menu */}
                    <div className="hidden md:flex items-center space-x-8">
                        <a href="#" className="flex items-center gap-x-2 text-blue-600 hover:text-blue-700 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:bg-blue-50 border-b-2 border-blue-500">
                            <Home className="w-4 h-4" />
                            <span>Trang chủ</span>
                        </a>
                        <div className="relative">
                            <button
                                type="button"
                                onClick={e => { e.stopPropagation(); setShowDropdown(!showDropdown); }}
                                className="flex items-center gap-x-2 text-gray-700 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:bg-blue-50"
                            >
                                <span>Thể loại</span>
                                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showDropdown ? 'rotate-180' : ''}`} />
                            </button>
                            {showDropdown && (
                                <div className="absolute left-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-blue-100/50 py-2 z-30 animate-fadeIn backdrop-blur-sm">
                                    <a href="#" className="block px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200">🚀 Công nghệ</a>
                                    <a href="#" className="block px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200">🌟 Đời sống</a>
                                    <a href="#" className="block px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200">💪 Sức khỏe</a>
                                    <a href="#" className="block px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors duration-200">✈️ Du lịch</a>
                                </div>
                            )}
                        </div>
                        <a href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:bg-blue-50">Nổi bật</a>
                        <a href="#" className="text-gray-700 hover:text-blue-600 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 hover:bg-blue-50">Liên hệ</a>
                    </div>
                    {/* Right section */}
                    <div className="flex items-center space-x-4 pr-4 md:pr-8">
                        <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200">
                            <Search className="w-5 h-5" />
                        </button>
                        <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                        </button>
                        <button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white p-2 rounded-xl transition-all duration-200 hover:scale-105 shadow-lg">
                            <User className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4">
                        Khám phá thế giới công nghệ
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Nơi chia sẻ những kiến thức, xu hướng và insights mới nhất về lập trình và công nghệ
                    </p>
                </div>
            </div>

            {/* Main content */}
            <div className="max-w-8xl mx-auto flex flex-col lg:flex-row gap-8 px-4 sm:px-6 lg:px-8 pb-12">
                {/* Articles section, margin-left 300px trên lg */}
                <div className="flex-1 max-w-6xl w-full lg:ml-[320px]">
                    <div className="space-y-8">
                        {articles.map(article => (
                            <article
                                key={article.id}
                                className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-white/50 overflow-hidden group"
                            >
                                {/* Article header */}
                                <div className="p-6 pb-4">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${article.gradient} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                                            {article.author[0]}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-semibold text-gray-900">{article.author}</span>
                                                <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                                                <span className="text-sm text-gray-500">{article.date}</span>
                                            </div>
                                            <span className="text-xs text-gray-400">{article.read}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-xs font-semibold">Công nghệ</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Article image */}
                                <div className={`w-full h-[30rem] bg-gradient-to-br ${article.gradient} relative overflow-hidden`}>
                                    <div className="absolute inset-0 bg-black/20"></div>
                                </div>

                                {/* Article content */}
                                <div className="p-6">
                                    {/* Đặt title ở đây */}
                                    <h2 className="text-2xl font-bold text-blue-700 mb-4 group-hover:text-blue-900 transition-colors">
                                        {article.title}
                                    </h2>
                                    <p className="text-gray-700 leading-relaxed mb-4">{article.desc}</p>
                                    <a href="#" className="inline-flex items-center text-blue-600 hover:text-blue-700 font-semibold transition-colors duration-200">
                                        Đọc thêm
                                        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </a>
                                </div>

                                {/* Article actions */}
                                <div className="px-6 pb-6">
                                    <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                                        <button
                                            onClick={() => toggleLike(article.id)}
                                            className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium text-sm transition-all duration-200 ${likedArticles[article.id]
                                                    ? 'bg-red-100 text-red-600 hover:bg-red-200'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                                }`}
                                        >
                                            <Heart className={`w-4 h-4 ${likedArticles[article.id] ? 'fill-current' : ''}`} />
                                            <span>{article.likes}</span>
                                        </button>
                                        <div className="flex items-center gap-2 text-gray-500 text-sm">
                                            <MessageCircle className="w-4 h-4" />
                                            <span>{article.comments}</span>
                                        </div>
                                        <button
                                            onClick={() => handleShare(article.title)}
                                            className="ml-auto flex items-center gap-2 px-4 py-2 rounded-full text-gray-600 hover:bg-gray-100 transition-all duration-200"
                                        >
                                            <Share2 className="w-4 h-4" />
                                            <span>Chia sẻ</span>
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>


                {/* Sidebar - cách phải 10px */}
                <div className="w-full lg:w-80 ">
                    <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl p-6 sticky top-28 border border-white/50">
                        <h3 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6 text-center">
                            🔥 Top bài viết yêu thích
                        </h3>
                        <div className="space-y-4">
                            {topLikedArticles.map((article, idx) => (
                                <div key={article.id} className="flex items-center gap-4 p-3 rounded-xl hover:bg-blue-50 transition-all duration-200 cursor-pointer group">
                                    <div className="flex-shrink-0">
                                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-lg">
                                            #{idx + 1}
                                        </div>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors duration-200 truncate">
                                            {article.title}
                                        </h4>
                                        <div className="flex items-center gap-1 mt-1">
                                            <Heart className="w-4 h-4 text-red-500 fill-current" />
                                            <span className="text-sm text-gray-500">{article.likes}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom animations */}
            <style>{`
                .animate-fadeIn { 
                    animation: fadeIn 0.3s ease-out;
                }
                @keyframes fadeIn { 
                    from { 
                        opacity: 0; 
                        transform: translateY(-10px);
                    } 
                    to { 
                        opacity: 1; 
                        transform: translateY(0);
                    } 
                }
            `}</style>
        </div>
    );
}
