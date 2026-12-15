import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import {
  Code,
  Trophy,
  Users,
  BookOpen,
  FileText,
  Flame,
  Bell,
  Bot,
  LogOut,
  ShieldCheck,
  Target,
  BarChart3,
  Layers,
  ExternalLink,
  GraduationCap,
  MessageCircle,
  ClipboardCheck
} from "lucide-react";

interface NavbarProps {
  onOpenAuth: () => void;
  onToggleAi: () => void;
  onOpenSupabaseSync?: () => void;
  isAiOpen: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth, onToggleAi, onOpenSupabaseSync, isAiOpen }) => {
  const {
    currentUser,
    logout,
    activeTab,
    setActiveTab,
    adminSection,
    setAdminSection,
    notifications,
    markNotificationAsRead,
    clearAllNotifications,
    triggerDailyReminder,
    getLessonProgressPercentage,
    teacherMode,
    allUsers,
    totalChatUnread,
  } = useApp();

  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const progressPercent = getLessonProgressPercentage();
  const isAdmin = currentUser?.role === "admin";
  const isTeacher = currentUser?.role === "teacher";
  const pendingUsersCount = allUsers.filter((u) => u.status === "pending").length;

  const handleAdminNav = (section: 'users' | 'stats' | 'curriculum' | 'algorithms') => {
    setActiveTab('admin');
    setAdminSection(section);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-200 text-slate-800 shadow-xs select-none overflow-x-clip">
      <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-5">
        <div className="flex items-center justify-between gap-2 sm:gap-3 h-16 min-w-0">
          {/* Logo & Brand */}
          <div
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
            onClick={() => {
              if (isAdmin) {
                setActiveTab("admin");
                setAdminSection("users");
              } else {
                setActiveTab("learn");
              }
            }}
          >
            <div
              className={`h-9 w-9 rounded-xl flex items-center justify-center shadow-md shrink-0 ${
                isAdmin
                  ? "bg-gradient-to-tr from-purple-700 via-indigo-600 to-indigo-800 shadow-purple-500/25"
                  : "bg-gradient-to-tr from-indigo-600 via-blue-500 to-emerald-500 shadow-indigo-500/20"
              }`}
            >
              {isAdmin ? (
                <ShieldCheck className="h-5 w-5 text-white" />
              ) : (
                <Code className="h-5 w-5 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base sm:text-lg tracking-tight bg-gradient-to-r from-purple-700 via-indigo-600 to-blue-600 bg-clip-text text-transparent whitespace-nowrap">
                  {isAdmin ? "PyEdu Admin" : "PyEdu"}
                </span>
                {isAdmin ? (
                  <span className="hidden 2xl:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-300 rounded-full whitespace-nowrap">
                    <ShieldCheck className="h-3 w-3 text-purple-600" /> Quản trị
                  </span>
                ) : null}
                {!isAdmin && teacherMode && (
                  <span className="hidden 2xl:inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-300 rounded-full whitespace-nowrap">
                    <ShieldCheck className="h-3 w-3" /> Giáo viên
                  </span>
                )}
              </div>
              <p className={`text-[11px] text-slate-500 whitespace-nowrap ${isAdmin ? "hidden 2xl:block" : "hidden"}`}>
                Bảng điều khiển quản trị trung tâm
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          {isAdmin ? (
            /* ADMIN ONLY HORIZONTAL NAVIGATION */
            <nav className="hidden md:flex flex-1 min-w-0 items-center justify-center gap-1 overflow-x-auto scrollbar-none px-1">
              <button
                onClick={() => handleAdminNav("users")}
                title="Người dùng"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === "admin" && adminSection === "users"
                    ? "bg-purple-700 text-white shadow-sm shadow-purple-700/25"
                    : "text-slate-600 hover:text-purple-900 hover:bg-purple-50"
                }`}
              >
                <Users className="h-4 w-4 shrink-0" />
                <span>Người dùng</span>
                {pendingUsersCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-black bg-amber-400 text-amber-950 rounded-full animate-pulse shadow-xs leading-none">
                    {pendingUsersCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => handleAdminNav("stats")}
                title="Thống kê & Báo cáo"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === "admin" && adminSection === "stats"
                    ? "bg-purple-700 text-white shadow-sm shadow-purple-700/25"
                    : "text-slate-600 hover:text-purple-900 hover:bg-purple-50"
                }`}
              >
                <BarChart3 className={`h-4 w-4 shrink-0 ${activeTab === "admin" && adminSection === "stats" ? "text-white" : "text-indigo-500"}`} />
                <span>Thống kê</span>
              </button>

              <button
                onClick={() => handleAdminNav("curriculum")}
                title="Khóa học & Bài học"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === "admin" && adminSection === "curriculum"
                    ? "bg-purple-700 text-white shadow-sm shadow-purple-700/25"
                    : "text-slate-600 hover:text-purple-900 hover:bg-purple-50"
                }`}
              >
                <Layers className={`h-4 w-4 shrink-0 ${activeTab === "admin" && adminSection === "curriculum" ? "text-white" : "text-amber-500"}`} />
                <span>Khóa học</span>
              </button>

              <button
                onClick={() => handleAdminNav("algorithms")}
                title="Ngân hàng Thuật toán"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[13px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === "admin" && adminSection === "algorithms"
                    ? "bg-purple-700 text-white shadow-sm shadow-purple-700/25"
                    : "text-slate-600 hover:text-purple-900 hover:bg-purple-50"
                }`}
              >
                <Target className={`h-4 w-4 shrink-0 ${activeTab === "admin" && adminSection === "algorithms" ? "text-white" : "text-rose-500"}`} />
                <span>Thuật toán</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("quality_exam")}
                title="Khảo sát chất lượng"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === "quality_exam" ? "bg-purple-700 text-white shadow-sm" : "text-slate-600 hover:bg-purple-50"
                }`}
              >
                <ClipboardCheck className={`h-4 w-4 shrink-0 ${activeTab === "quality_exam" ? "text-white" : "text-emerald-500"}`} />
                <span>Khảo sát</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("review")}
                title="Ôn tập"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === "review" ? "bg-purple-700 text-white shadow-sm" : "text-slate-600 hover:bg-purple-50"
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Ôn tập</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("chat")}
                title="Trao đổi riêng với học sinh"
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[13px] font-bold cursor-pointer whitespace-nowrap shrink-0 ${
                  activeTab === "chat"
                    ? "bg-purple-700 text-white shadow-sm shadow-purple-700/25"
                    : "text-slate-600 hover:text-purple-900 hover:bg-purple-50"
                }`}
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Trao đổi</span>
                {totalChatUnread > 0 && (
                  <span className="tabular-nums px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full leading-none">
                    {totalChatUnread}
                  </span>
                )}
              </button>
            </nav>
          ) : (
            /* STUDENT / TEACHER HORIZONTAL NAVIGATION */
            <nav className="hidden md:flex flex-1 min-w-0 items-center justify-center gap-0.5 overflow-x-auto scrollbar-none px-1 whitespace-nowrap">
              <button
                onClick={() => setActiveTab("learn")}
                title="Bài học"
                aria-label="Bài học"
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "learn"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Code className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline">Bài học</span>
              </button>

              <button
                onClick={() => setActiveTab("algorithms")}
                title="Giải đề"
                aria-label="Giải đề"
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "algorithms"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Target className={`h-4 w-4 shrink-0 ${activeTab === "algorithms" ? "text-white" : "text-emerald-500"}`} />
                <span className="hidden lg:inline">Giải đề</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("quality_exam")}
                title="Khảo sát chất lượng"
                aria-label="Khảo sát chất lượng"
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "quality_exam"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <ClipboardCheck className={`h-4 w-4 shrink-0 ${activeTab === "quality_exam" ? "text-white" : "text-blue-600"}`} />
                <span className="hidden lg:inline">Khảo sát</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("review")}
                title="Ôn tập"
                aria-label="Ôn tập"
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                  activeTab === "review" ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span className="hidden lg:inline">Ôn tập</span>
              </button>

              <button
                onClick={() => setActiveTab("leaderboard")}
                title="Xếp hạng"
                aria-label="Xếp hạng"
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "leaderboard"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Trophy className={`h-4 w-4 shrink-0 ${activeTab === "leaderboard" ? "text-white" : "text-amber-500"}`} />
                <span className="hidden xl:inline">Xếp hạng</span>
              </button>

              {currentUser?.role === "teacher" && (
                <button
                  onClick={() => setActiveTab("class")}
                  title="Quản lý lớp"
                  aria-label="Quản lý lớp"
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                    activeTab === "class"
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <GraduationCap className={`h-4 w-4 shrink-0 ${activeTab === "class" ? "text-white" : "text-indigo-500"}`} />
                  <span className="hidden xl:inline">Lớp học</span>
                </button>
              )}

              <button
                onClick={() => setActiveTab("groups")}
                title="Học nhóm"
                aria-label="Học nhóm"
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "groups"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <Users className={`h-4 w-4 shrink-0 ${activeTab === "groups" ? "text-white" : "text-blue-500"}`} />
                <span className="hidden xl:inline">Học nhóm</span>
              </button>

              <button
                onClick={() => setActiveTab("chat")}
                title="Trao đổi riêng giữa giáo viên và học sinh"
                aria-label="Trao đổi"
                className={`relative flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "chat"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <MessageCircle className={`h-4 w-4 shrink-0 ${activeTab === "chat" ? "text-white" : "text-indigo-600"}`} />
                <span className="hidden lg:inline">Trao đổi</span>
                {totalChatUnread > 0 && (
                  <span className="tabular-nums px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full leading-none">
                    {totalChatUnread}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("notes")}
                title="Ghi chú"
                aria-label="Ghi chú"
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[13px] font-semibold transition-all cursor-pointer shrink-0 ${
                  activeTab === "notes"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-600/30"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                }`}
              >
                <FileText className={`h-4 w-4 shrink-0 ${activeTab === "notes" ? "text-white" : "text-emerald-500"}`} />
                <span className="hidden xl:inline">Ghi chú</span>
              </button>

              <a
                href="/Sotay.html?v=20261119"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-[13px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer shrink-0"
                title="Sổ tay: mở trong tab mới"
                aria-label="Sổ tay"
              >
                <BookOpen className="h-4 w-4 shrink-0 text-purple-600" />
                <span className="hidden xl:inline">Sổ tay</span>
                <ExternalLink className="hidden 2xl:block h-3 w-3 text-slate-400" />
              </a>
            </nav>
          )}

          {/* Right Action Tools */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Công cụ dành riêng cho học sinh (admin và giáo viên không hiển thị chuỗi ngày, tiến độ, AI Tutor) */}
            {!isAdmin && !isTeacher && (
              <>
                {/* Curriculum Progress */}
                <div
                  className="hidden 2xl:flex items-center gap-2 px-2 py-1.5 bg-slate-100 border border-slate-200 rounded-lg text-xs cursor-pointer hover:border-slate-300 shrink-0"
                  onClick={() => setActiveTab("learn")}
                  title={`Tiến độ khóa học: ${progressPercent}%`}
                >
                  <div className="w-12 bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-emerald-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <span className="font-semibold text-slate-700 tabular-nums">{progressPercent}%</span>
                </div>

                {/* 24/7 AI Tutor Button */}
                <button
                  onClick={onToggleAi}
                  className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                    isAiOpen
                      ? "bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-md shadow-indigo-500/30"
                      : "bg-violet-50 text-violet-700 hover:bg-violet-100 border border-violet-200"
                  }`}
                  title="Mở Trợ lý Giáo viên AI 24/7 để giải đáp thắc mắc và gợi ý code"
                  aria-label="AI Tutor"
                >
                  <Bot className={`h-4 w-4 ${isAiOpen ? "text-white" : "text-violet-600"}`} />
                  <span className="hidden 2xl:inline whitespace-nowrap">AI Tutor</span>
                  <span className="flex h-2 w-2 relative shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                </button>
              </>
            )}

            {/* Notification Bell */}
            <div className="relative shrink-0">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 border border-slate-200 transition-colors cursor-pointer"
                title="Thông báo & Cảnh báo hệ thống"
                aria-label="Thông báo"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 min-w-4 px-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown Menu */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2">
                  <div className="p-3 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4 text-indigo-600" />
                      <span className="font-semibold text-sm text-slate-800">Thông báo hệ thống</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {!isAdmin && (
                        <button
                          onClick={triggerDailyReminder}
                          className="text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                          title="Thử kích hoạt thông báo nhắc nhở luyện code"
                        >
                          Thử báo giờ ⏰
                        </button>
                      )}
                      <button
                        onClick={clearAllNotifications}
                        className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        Xóa tất cả
                      </button>
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-400 text-xs">
                        Không có thông báo mới nào.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => {
                            markNotificationAsRead(notif.id);
                            if (notif.linkTab && !isAdmin) setActiveTab(notif.linkTab as any);
                            setShowNotifMenu(false);
                          }}
                          className={`p-3 text-xs hover:bg-slate-50 cursor-pointer transition-colors ${
                            !notif.read ? "bg-indigo-50/60 border-l-2 border-indigo-600" : ""
                          }`}
                        >
                          <div className="flex items-center justify-between font-medium text-slate-800">
                            <span>{notif.title}</span>
                            <span className="text-xs text-slate-400">{notif.timestamp}</span>
                          </div>
                          <p className="text-slate-600 mt-1 line-clamp-2">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile / Auth Button */}
            {currentUser ? (
              <div
                className={`flex items-center gap-1.5 px-2 py-1 rounded-xl border text-xs shadow-xs shrink-0 ${
                  isAdmin
                    ? "bg-purple-50/80 border-purple-200 text-purple-950"
                    : "bg-slate-100 border-slate-200 text-slate-800"
                }`}
              >
                <button
                  onClick={() => {
                    if (isAdmin) {
                      setActiveTab("admin");
                      setAdminSection("users");
                    } else {
                      setActiveTab("profile");
                    }
                  }}
                  className="flex items-center gap-1.5 font-bold transition-colors cursor-pointer hover:text-indigo-600"
                  title={isAdmin ? `Quản trị viên (${currentUser.username})` : `Xem hồ sơ: ${currentUser.fullName}`}
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.fullName}
                    className="h-6 w-6 rounded-full bg-indigo-100 shrink-0"
                  />
                  <span className="hidden 2xl:inline truncate max-w-[120px]">
                    {isAdmin ? currentUser.username : currentUser.fullName}
                  </span>
                </button>
                <span className="text-slate-300">|</span>
                <button
                  onClick={logout}
                  className="p-1 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg font-semibold cursor-pointer flex items-center gap-1"
                  title="Đăng xuất khỏi hệ thống"
                  aria-label="Đăng xuất"
                >
                  <LogOut className="h-3.5 w-3.5 shrink-0" />
                  <span className="hidden 2xl:inline whitespace-nowrap">Thoát</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1 text-xs font-semibold bg-slate-100 border border-slate-200 p-1 rounded-xl shadow-xs shrink-0">
                <button
                  onClick={onOpenAuth}
                  className="px-2.5 py-1 bg-indigo-600 text-white rounded-lg shadow-xs hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Đăng nhập
                </button>
                <span className="hidden sm:inline text-slate-300 font-normal">|</span>
                <button
                  onClick={onOpenAuth}
                  className="hidden sm:inline px-2.5 py-1 text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Đăng ký
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Tabs */}
        <div className="flex md:hidden overflow-x-auto py-2 border-t border-slate-200 space-x-1 scrollbar-none">
          {isAdmin ? (
            <>
              <button
                onClick={() => handleAdminNav("users")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-bold ${
                  activeTab === "admin" && adminSection === "users"
                    ? "bg-purple-700 text-white"
                    : "text-slate-600 hover:bg-purple-50"
                }`}
              >
                👥 Người Dùng
              </button>
              <button
                onClick={() => handleAdminNav("stats")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-bold ${
                  activeTab === "admin" && adminSection === "stats"
                    ? "bg-purple-700 text-white"
                    : "text-slate-600 hover:bg-purple-50"
                }`}
              >
                📊 Thống Kê
              </button>
              <button
                onClick={() => handleAdminNav("curriculum")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-bold ${
                  activeTab === "admin" && adminSection === "curriculum"
                    ? "bg-purple-700 text-white"
                    : "text-slate-600 hover:bg-purple-50"
                }`}
              >
                📋 Khóa Học
              </button>
              <button
                onClick={() => handleAdminNav("algorithms")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-bold ${
                  activeTab === "admin" && adminSection === "algorithms"
                    ? "bg-purple-700 text-white"
                    : "text-slate-600 hover:bg-purple-50"
                }`}
              >
                🎯 Thuật Toán
              </button>
              <button type="button" onClick={() => setActiveTab("review")} className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-bold ${activeTab === "review" ? "bg-purple-700 text-white" : "text-slate-600 hover:bg-purple-50"}`}>Ôn tập</button>
              <button
                type="button"
                onClick={() => setActiveTab("chat")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-bold flex items-center gap-1 ${activeTab === "chat" ? "bg-purple-700 text-white" : "text-slate-600 hover:bg-purple-50"}`}
              >
                <span>Trao đổi</span>
                {totalChatUnread > 0 && (
                  <span className="tabular-nums px-1.5 py-0.5 text-[10px] bg-rose-500 text-white rounded-full">{totalChatUnread}</span>
                )}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setActiveTab("learn")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
                  activeTab === "learn" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Bài Học
              </button>
              <button
                onClick={() => setActiveTab("algorithms")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
                  activeTab === "algorithms" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Giải Đề 🎯
              </button>
              <button
                onClick={() => setActiveTab("quality_exam")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
                  activeTab === "quality_exam" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Khảo Sát
              </button>
              <button type="button" onClick={() => setActiveTab("review")} title="Ôn tập" aria-label="Ôn tập"
                className={`flex items-center gap-2 px-2.5 xl:px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap ${activeTab === "review" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>
                <BookOpen className="h-4 w-4" /><span>Ôn tập</span>
              </button>

              <button
                onClick={() => setActiveTab("leaderboard")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
                  activeTab === "leaderboard" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Bảng Xếp Hạng
              </button>
              {currentUser?.role === "teacher" && (
                <button
                  onClick={() => setActiveTab("class")}
                  className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
                    activeTab === "class" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Quản Lý Lớp
                </button>
              )}
              <button
                onClick={() => setActiveTab("groups")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
                  activeTab === "groups" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Học Nhóm
              </button>
              <button
                onClick={() => setActiveTab("chat")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium flex items-center gap-1 ${
                  activeTab === "chat" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                <span>Trao Đổi</span>
                {totalChatUnread > 0 && (
                  <span className="tabular-nums px-1.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full">
                    {totalChatUnread}
                  </span>
                )}
              </button>
              <button
                onClick={() => setActiveTab("notes")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
                  activeTab === "notes" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Ghi Chú
              </button>
              <a
                href="/Sotay.html?v=20261119"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium text-slate-600 hover:bg-slate-100 flex items-center gap-1"
                title="Mở Sổ tay tra cứu lập trình Python (Sotay.html) trong tab mới"
              >
                <BookOpen className="h-3 w-3 text-purple-600" />
                <span>Sổ Tay</span>
                <ExternalLink className="h-3 w-3 text-slate-400" />
              </a>
              <button
                onClick={() => setActiveTab("profile")}
                className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap font-medium ${
                  activeTab === "profile" ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                Hồ Sơ
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
