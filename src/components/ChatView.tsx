import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../context/AppContext";
import { DirectChatMessage, GROUP_MESSAGE_MAX_LENGTH, User } from "../types";
import {
  buildDmRoomId,
  canAccessChatRoom,
  countUnreadMessages,
  getDmPeerId,
  getVisibleDmPeers,
  isStaffRole,
} from "../utils/chatRooms";
import {
  ArrowLeft,
  Check,
  Code2,
  Copy,
  Lock,
  MessageCircle,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";

function formatShortTime(ts: string): string {
  const ms = Date.parse(ts);
  if (Number.isNaN(ms)) return "";
  const d = new Date(ms);
  const now = new Date();
  const sameDay =
    d.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) ===
    now.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  if (sameDay) {
    return d.toLocaleTimeString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return d.toLocaleDateString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
  });
}

function formatFullTime(ts: string): string {
  const ms = Date.parse(ts);
  if (Number.isNaN(ms)) return ts;
  return new Date(ms).toLocaleTimeString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const ChatView: React.FC = () => {
  const {
    currentUser,
    allUsers,
    chatThreads,
    chatReadTimestamps,
    chatConnectionStatus,
    selectedChatRoomId,
    setSelectedChatRoomId,
    refreshChatThreads,
    refreshChatRoom,
    sendDirectChatMessage,
    markChatRoomRead,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [mobileShowThread, setMobileShowThread] = useState(Boolean(selectedChatRoomId?.startsWith("dm~")));

  const [messageText, setMessageText] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);
  const [sending, setSending] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [sendError, setSendError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [clock, setClock] = useState(Date.now());

  const pendingRef = useRef(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!cooldownUntil) return;
    const timer = window.setInterval(() => {
      const now = Date.now();
      setClock(now);
      if (now >= cooldownUntil) setCooldownUntil(0);
    }, 250);
    return () => window.clearInterval(timer);
  }, [cooldownUntil]);

  const remaining = Math.max(0, Math.ceil((cooldownUntil - clock) / 1000));

  useEffect(() => {
    if (selectedChatRoomId?.startsWith("dm~")) {
      setMobileShowThread(true);
    }
  }, [selectedChatRoomId]);

  const dmPeers = useMemo(() => {
    if (!currentUser) return [];
    return getVisibleDmPeers(currentUser, allUsers, chatThreads);
  }, [currentUser, allUsers, chatThreads]);

  const studentGrades = useMemo(() => {
    if (!currentUser || !isStaffRole(currentUser.role)) return [];
    const grades = new Set<string>();
    for (const peer of dmPeers) {
      const g = (peer.grade || "").trim();
      if (g) grades.add(g);
    }
    return Array.from(grades).sort((a, b) => a.localeCompare(b, "vi"));
  }, [currentUser, dmPeers]);

  const isStaff = isStaffRole(currentUser?.role);

  const sortedFilteredPeers = useMemo(() => {
    if (!currentUser) return [];
    return dmPeers
      .filter(peer => {
        if (isStaff && gradeFilter !== "all" && (peer.grade || "").trim() !== gradeFilter) return false;
        const q = searchQuery.trim().toLowerCase();
        if (!q) return true;
        return (
          peer.fullName.toLowerCase().includes(q) ||
          peer.username.toLowerCase().includes(q) ||
          (peer.grade || "").toLowerCase().includes(q)
        );
      })
      .map(peer => {
        const roomId = buildDmRoomId(currentUser.id, peer.id);
        const msgs = chatThreads[roomId] || [];
        const lastMsg = msgs[msgs.length - 1];
        const unread = countUnreadMessages(msgs, chatReadTimestamps[roomId] || 0, currentUser.id);
        const lastTs = lastMsg ? Date.parse(lastMsg.timestamp) || 0 : 0;
        return { peer, roomId, lastMsg, unread, lastTs };
      })
      .sort((a, b) => {
        if ((b.unread > 0 ? 1 : 0) !== (a.unread > 0 ? 1 : 0)) {
          return (b.unread > 0 ? 1 : 0) - (a.unread > 0 ? 1 : 0);
        }
        if (b.lastTs !== a.lastTs) return b.lastTs - a.lastTs;
        return a.peer.fullName.localeCompare(b.peer.fullName, "vi");
      });
  }, [currentUser, dmPeers, isStaff, gradeFilter, searchQuery, chatThreads, chatReadTimestamps]);

  // Only allow valid 1-on-1 DM rooms between teacher/admin and student
  const activeRoomId = useMemo(() => {
    if (!currentUser) return "";
    if (selectedChatRoomId && selectedChatRoomId.startsWith("dm~") && canAccessChatRoom(currentUser, selectedChatRoomId)) {
      return selectedChatRoomId;
    }
    return sortedFilteredPeers[0]?.roomId || (dmPeers[0] ? buildDmRoomId(currentUser.id, dmPeers[0].id) : "");
  }, [currentUser, selectedChatRoomId, sortedFilteredPeers, dmPeers]);

  useEffect(() => {
    if (currentUser && activeRoomId && canAccessChatRoom(currentUser, activeRoomId)) {
      void refreshChatRoom(activeRoomId);
    }
  }, [currentUser?.id, activeRoomId]);

  const activeMessages: DirectChatMessage[] = useMemo(() => {
    return activeRoomId ? chatThreads[activeRoomId] || [] : [];
  }, [chatThreads, activeRoomId]);

  useEffect(() => {
    if (!currentUser || !activeRoomId) return;
    const unread = countUnreadMessages(activeMessages, chatReadTimestamps[activeRoomId] || 0, currentUser.id);
    if (unread > 0 || !chatReadTimestamps[activeRoomId]) {
      void markChatRoomRead(activeRoomId);
    }
  }, [activeRoomId, activeMessages.length, currentUser?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [activeRoomId, activeMessages.length]);

  if (!currentUser) return null;

  const activePeer: User | undefined = activeRoomId
    ? allUsers.find(u => u.id === getDmPeerId(activeRoomId, currentUser.id))
    : undefined;

  const dmUnreadTotal = dmPeers.reduce((sum, peer) => {
    try {
      const rid = buildDmRoomId(currentUser.id, peer.id);
      const msgs = chatThreads[rid] || [];
      return sum + countUnreadMessages(msgs, chatReadTimestamps[rid] || 0, currentUser.id);
    } catch {
      return sum;
    }
  }, 0);

  const selectRoom = (roomId: string) => {
    setSendError("");
    setSelectedChatRoomId(roomId);
    setMobileShowThread(true);
    void markChatRoomRead(roomId);
  };

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        refreshChatThreads(),
        activeRoomId ? refreshChatRoom(activeRoomId) : Promise.resolve(),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!activeRoomId || pendingRef.current || remaining > 0) return;
    if (!messageText.trim() && !codeSnippet.trim()) return;

    pendingRef.current = true;
    setSending(true);
    setSendError("");
    try {
      await sendDirectChatMessage(
        activeRoomId,
        messageText.trim(),
        codeSnippet.trim() || undefined,
        false
      );
      setMessageText("");
      setCodeSnippet("");
      setShowCodeInput(false);
      if (currentUser.role === "student") {
        setClock(Date.now());
        setCooldownUntil(Date.now() + 5000);
      }
    } catch (err) {
      setSendError(err instanceof Error ? err.message : "Chưa gửi được tin nhắn. Vui lòng thử lại.");
    } finally {
      pendingRef.current = false;
      setSending(false);
    }
  };

  const handleCopyCode = async (msgId: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(prev => (prev === msgId ? null : prev)), 1500);
    } catch {}
  };

  const connectionLabel =
    chatConnectionStatus === "live"
      ? "Trực tuyến"
      : chatConnectionStatus === "connecting"
        ? "Đang kết nối..."
        : chatConnectionStatus === "reconnecting"
          ? "Đang kết nối lại..."
          : "Lưu cục bộ";

  return (
    <div className="flex-1 flex flex-col md:flex-row h-[calc(100vh-4rem)] overflow-hidden bg-slate-50 text-slate-900">
      {/* Left Conversation Sidebar (Teacher <-> Student 1-on-1 only) */}
      <aside
        className={`${
          mobileShowThread ? "hidden md:flex" : "flex"
        } w-full md:w-80 lg:w-96 bg-white border-r border-slate-200 flex-col h-full`}
      >
        <div className="p-4 border-b border-slate-200 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5 text-indigo-600" />
              <h2 className="font-bold text-base text-slate-900">
                {isStaff ? "Trao đổi với Học sinh" : "Trao đổi với Giáo viên"}
              </h2>
              {dmUnreadTotal > 0 && (
                <span className="tabular-nums px-1.5 py-0.5 text-[10px] font-bold bg-rose-600 text-white rounded-full">
                  {dmUnreadTotal}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span
                className={`h-2 w-2 rounded-full ${
                  chatConnectionStatus === "live"
                    ? "bg-emerald-500"
                    : chatConnectionStatus === "connecting" || chatConnectionStatus === "reconnecting"
                      ? "bg-amber-400"
                      : "bg-slate-400"
                }`}
              />
              <span>{connectionLabel}</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
            <span>Chỉ hỗ trợ trò chuyện riêng tư 1-1 giữa giáo viên và học sinh.</span>
          </p>

          {/* Search & Grade filter */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={isStaff ? "Tìm học sinh theo tên, @username..." : "Tìm giáo viên..."}
                className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500"
              />
            </div>

            {isStaff && studentGrades.length > 0 && (
              <select
                aria-label="Lọc học sinh theo lớp"
                value={gradeFilter}
                onChange={e => setGradeFilter(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:border-indigo-500"
              >
                <option value="all">Tất cả lớp ({dmPeers.length} học sinh)</option>
                {studentGrades.map(g => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {sortedFilteredPeers.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              {isStaff ? "Chưa có học sinh nào phù hợp bộ lọc." : "Hiện chưa có giáo viên nào khả dụng để nhắn riêng."}
            </div>
          ) : (
            sortedFilteredPeers.map(({ peer, roomId, lastMsg, unread }) => {
              const selected = activeRoomId === roomId;
              return (
                <button
                  key={roomId}
                  type="button"
                  onClick={() => selectRoom(roomId)}
                  className={`w-full px-4 py-3 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                    selected ? "bg-indigo-50/90" : "hover:bg-slate-50"
                  }`}
                >
                  <img
                    src={peer.avatar}
                    alt={peer.fullName}
                    className="h-10 w-10 rounded-full bg-slate-100 shrink-0 border border-slate-200"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-sm truncate ${selected || unread > 0 ? "font-bold text-slate-900" : "font-semibold text-slate-800"}`}>
                        {peer.fullName}
                      </span>
                      {lastMsg && (
                        <span className="text-[11px] text-slate-400 tabular-nums shrink-0">
                          {formatShortTime(lastMsg.timestamp)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400 truncate">
                      {peer.role === "teacher" ? "Giáo viên" : peer.grade || "Chưa có lớp"} · @{peer.username}
                    </p>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className={`text-xs truncate ${unread > 0 ? "font-semibold text-slate-800" : "text-slate-500"}`}>
                        {lastMsg
                          ? `${lastMsg.senderId === currentUser.id ? "Bạn: " : ""}${lastMsg.content || "[Mã nguồn Python]"}`
                          : "Nhắn tin riêng 1-1"}
                      </p>
                      {unread > 0 && (
                        <span className="tabular-nums px-1.5 py-0.5 text-[10px] font-bold bg-rose-600 text-white rounded-full shrink-0">
                          {unread}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Active Conversation Thread */}
      <section
        className={`${
          mobileShowThread ? "flex" : "hidden md:flex"
        } flex-1 flex-col h-full overflow-hidden bg-slate-50`}
      >
        {!activePeer ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-500">
            <div className="h-14 w-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-3 text-indigo-600">
              <Lock className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-800">
              {isStaff ? "Chọn một học sinh để bắt đầu trò chuyện" : "Hiện chưa có giáo viên để trao đổi"}
            </p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Tính năng chat chung đã được tắt. Mọi trao đổi đều diễn ra riêng tư 1-1 giữa giáo viên và học sinh.
            </p>
          </div>
        ) : (
          <>
            {/* Thread Header */}
            <header className="px-4 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileShowThread(false)}
                  className="md:hidden p-2 -ml-1 rounded-lg text-slate-600 hover:bg-slate-100 cursor-pointer"
                  aria-label="Quay lại danh sách"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <img
                  src={activePeer.avatar}
                  alt={activePeer.fullName}
                  className="h-10 w-10 rounded-full bg-slate-100 border border-slate-200 shrink-0"
                />

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                      {activePeer.fullName}
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 whitespace-nowrap">
                      <Lock className="h-3 w-3" /> Riêng tư 1-1
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    {activePeer.role === "teacher" ? "Giáo viên" : activePeer.grade || "Học sinh"} · @{activePeer.username}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                <span className="hidden sm:inline">Tải lại</span>
              </button>
            </header>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
              {activeMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto py-12 text-slate-500">
                  <div className="h-12 w-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center mb-3 text-indigo-600">
                    <Lock className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-semibold text-slate-800">
                    Bắt đầu trò chuyện riêng với {activePeer.fullName}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Nội dung trao đổi được bảo mật riêng tư giữa hai người, hỗ trợ gửi câu hỏi và đoạn code Python.
                  </p>
                </div>
              ) : (
                activeMessages.map(msg => {
                  const isOwn = msg.senderId === currentUser.id;
                  const senderIsStaff = isStaffRole(msg.senderRole);
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isOwn ? "justify-end" : "justify-start"}`}
                    >
                      {!isOwn && (
                        <img
                          src={msg.senderAvatar}
                          alt={msg.senderName}
                          className="h-8 w-8 rounded-full bg-slate-100 border border-slate-200 shrink-0 mt-1"
                        />
                      )}

                      <div className={`max-w-[85%] sm:max-w-[72%] space-y-1 ${isOwn ? "items-end" : "items-start"} flex flex-col`}>
                        <div className={`flex items-center gap-2 px-1 text-[11px] ${isOwn ? "flex-row-reverse" : ""}`}>
                          <span className="font-semibold text-slate-700">
                            {isOwn ? "Bạn" : msg.senderName}
                          </span>
                          {senderIsStaff && (
                            <span className="font-semibold text-amber-700">Giáo viên</span>
                          )}
                          <span className="text-slate-400 tabular-nums">{formatFullTime(msg.timestamp)}</span>
                        </div>

                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                            isOwn
                              ? "bg-indigo-600 text-white rounded-tr-sm"
                              : "bg-white border border-slate-200 text-slate-800 rounded-tl-sm"
                          }`}
                        >
                          {msg.content && (
                            <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                          )}

                          {msg.codeSnippet && (
                            <div className="mt-2 rounded-xl bg-slate-900 border border-slate-800 p-2.5 font-mono text-xs text-emerald-300 overflow-x-auto">
                              <div className="flex items-center justify-between text-[10px] text-slate-400 border-b border-slate-800 pb-1 mb-1.5">
                                <span className="flex items-center gap-1">
                                  <Code2 className="h-3 w-3" /> Python
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleCopyCode(msg.id, msg.codeSnippet!)}
                                  className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
                                >
                                  {copiedId === msg.id ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                                  <span>{copiedId === msg.id ? "Đã chép" : "Sao chép"}</span>
                                </button>
                              </div>
                              <pre className="whitespace-pre">{msg.codeSnippet}</pre>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Composer */}
            <footer className="p-3 sm:p-4 bg-white border-t border-slate-200">
              <form onSubmit={handleSend} className="space-y-2">
                {sendError && (
                  <p role="alert" className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
                    {sendError}
                  </p>
                )}
                {remaining > 0 && (
                  <p role="status" className="text-xs text-amber-700">
                    Vui lòng chờ {remaining} giây trước khi gửi tin tiếp theo.
                  </p>
                )}

                {showCodeInput && (
                  <div className="p-2.5 bg-slate-900 border border-slate-800 rounded-2xl space-y-1">
                    <label className="block text-[11px] font-mono text-indigo-300 font-semibold">
                      Đính kèm đoạn mã Python:
                    </label>
                    <textarea
                      rows={3}
                      value={codeSnippet}
                      disabled={sending}
                      maxLength={GROUP_MESSAGE_MAX_LENGTH}
                      onChange={e => setCodeSnippet(e.target.value.slice(0, GROUP_MESSAGE_MAX_LENGTH))}
                      placeholder="Dán đoạn code Python muốn hỏi hoặc hướng dẫn..."
                      className="w-full bg-transparent font-mono text-xs text-emerald-300 focus:outline-none resize-none"
                    />
                    <div className={`text-right text-[10px] font-mono tabular-nums ${codeSnippet.length >= GROUP_MESSAGE_MAX_LENGTH ? "text-rose-400" : "text-slate-400"}`}>
                      {codeSnippet.length}/{GROUP_MESSAGE_MAX_LENGTH}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="text-[11px]">
                    Tin nhắn riêng tư với {activePeer.fullName}
                  </span>
                  {messageText.length >= GROUP_MESSAGE_MAX_LENGTH * 0.8 && (
                    <span className="text-[11px] font-mono tabular-nums">
                      {messageText.length}/{GROUP_MESSAGE_MAX_LENGTH}
                    </span>
                  )}
                </div>

                <div className="flex items-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCodeInput(v => !v)}
                    className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                      showCodeInput
                        ? "bg-indigo-600 text-white border-indigo-600"
                        : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                    }`}
                    title="Đính kèm đoạn mã Python"
                  >
                    <Code2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Code</span>
                  </button>

                  <textarea
                    rows={1}
                    value={messageText}
                    disabled={sending}
                    maxLength={GROUP_MESSAGE_MAX_LENGTH}
                    onChange={e => setMessageText(e.target.value.slice(0, GROUP_MESSAGE_MAX_LENGTH))}
                    onKeyDown={e => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        void handleSend();
                      }
                    }}
                    placeholder={`Nhắn riêng cho ${activePeer.fullName}...`}
                    className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 resize-none max-h-28"
                  />

                  <button
                    type="submit"
                    disabled={sending || remaining > 0 || (!messageText.trim() && !codeSnippet.trim())}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl disabled:opacity-40 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {sending ? "Đang gửi..." : remaining > 0 ? `Chờ ${remaining}s` : "Gửi"}
                    </span>
                  </button>
                </div>
              </form>
            </footer>
          </>
        )}
      </section>
    </div>
  );
};
