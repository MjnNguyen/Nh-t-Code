/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Music, 
  Tv, 
  Users, 
  FileText, 
  Layers, 
  Send, 
  Printer, 
  Copy, 
  Plus, 
  Check, 
  Loader2, 
  Lightbulb, 
  RefreshCw, 
  Sliders, 
  Clock,
  ArrowRight,
  Bookmark,
  Share2,
  Trash2,
  ListRestart
} from "lucide-react";
import { PerformanceConcept, EventScript } from "./types";

// Preset Event Ideas to inspire the user
const EXAMPLE_PRESETS = [
  {
    title: "Gala Dinner 10 năm thành lập - Tương Lai Số",
    eventType: "Gala Dinner doanh nghiệp",
    performanceGenre: "Múa tương tác LED & Biểu diễn Laser holographic",
    duration: 5,
    mood: "Công nghệ hiện đại, hào hùng, thăng hoa",
    audience: "Đại diện ban ngành, đối tác VIP và toàn bộ cán bộ nhân viên",
    props: "Màn Gauze Hologram treo trước, vòng tay LED phát sáng cảm ứng theo âm nhạc của khán giả"
  },
  {
    title: "Lễ Ra Mắt Dòng Xe Điện Đột Phá - 'Sức Mạnh Xanh'",
    eventType: "Lễ Launching Sản phẩm mới",
    performanceGenre: "Múa đương đại kết hợp múa đương đại động tác mạnh mẽ & Ánh sáng kinetic mapping",
    duration: 6,
    mood: "Sang trọng, tràn đầy năng lượng sinh thái, tinh tế, tối giản",
    audience: "Khách hàng VIP, giới truyền thông báo chí, người nổi tiếng sở hữu phong cách sống xanh",
    props: "Hệ thống bóng đèn LED thả kineric trần tự động nâng hạ tạo hình xe, khói sương mù CO2 dầy đặc"
  },
  {
    title: "Lễ Khai Mạc Giải Đấu Thể Thao Điện Tử - 'Huyền Thoại Trỗi Dậy'",
    eventType: "Lễ Khai mạc giải đấu",
    performanceGenre: "Nhạc kịch điện tử EDM kết hợp võ thuật cổ truyền Việt Nam (Vovinam) trên nền nhạc sập sình",
    duration: 7,
    mood: "Mạnh mẽ, kịch tính, bùng nổ, khơi gợi hào khí dân tộc hiện đại",
    audience: "Game thủ trẻ, cộng đồng mạng, người hâm mộ thể thao điện tử trong nước và Đông Nam Á",
    props: "Cờ hội rực đỏ thêu biểu tượng rồng holographic, kiếm phát sáng quang học"
  },
  {
    title: "Đêm Tri Ân Khách Hàng - 'Ươm mầm tinh hoa'",
    eventType: "Hội nghị Tri ân Khách hàng",
    performanceGenre: "Trình diễn nhạc cụ dân tộc kết hợp nghệ thuật múa vẽ tranh cát trực tiếp chiếu LED",
    duration: 8,
    mood: "Lắng đọng, tri ân ấm áp, nhẹ nhàng, đậm đà bản sắc nhưng sang quý",
    audience: "Khách hàng gắn bó lâu năm, các nhà đầu tư cốt lõi",
    props: "Bàn vẽ tranh cát kết nối màn hình LED chính, bộ gõ nhạc cụ tre nứa cải tiến"
  }
];

export default function App() {
  // Input parameters
  const [theme, setTheme] = useState("");
  const [eventType, setEventType] = useState("Gala Dinner doanh nghiệp");
  const [performanceGenre, setPerformanceGenre] = useState("Múa tương tác LED");
  const [duration, setDuration] = useState(5);
  const [mood, setMood] = useState("Công nghệ hiện đại, hào hùng, thăng hoa");
  const [audience, setAudience] = useState("Toàn bộ khách mời sự kiện");
  const [props, setProps] = useState("");

  // States
  const [loadingConcepts, setLoadingConcepts] = useState(false);
  const [concepts, setConcepts] = useState<PerformanceConcept[]>([]);
  const [selectedConcept, setSelectedConcept] = useState<PerformanceConcept | null>(null);

  const [loadingScript, setLoadingScript] = useState(false);
  const [script, setScript] = useState<EventScript | null>(null);

  const [refinementRequest, setRefinementRequest] = useState("");
  const [refining, setRefining] = useState(false);
  const [exportingJsx, setExportingJsx] = useState(false);

  // Quick feedback messages
  const [notif, setNotif] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [activeTab, setActiveTab] = useState<"concepts" | "script">("concepts");

  // History / Saved scripts in localstorage
  const [savedScripts, setSavedScripts] = useState<EventScript[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("editorial_event_scripts");
    if (saved) {
      try {
        setSavedScripts(JSON.parse(saved));
      } catch (e) {
        console.error("Lỗi đọc dữ liệu lưu trữ kịch bản", e);
      }
    }
  }, []);

  const saveScriptToLocal = (newScript: EventScript) => {
    const updated = [newScript, ...savedScripts.filter(s => s.id !== newScript.id)].slice(0, 5);
    setSavedScripts(updated);
    localStorage.setItem("editorial_event_scripts", JSON.stringify(updated));
  };

  const deleteSavedScript = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedScripts.filter(s => s.id !== id);
    setSavedScripts(updated);
    localStorage.setItem("editorial_event_scripts", JSON.stringify(updated));
    showNotification("success", "Đã xóa kịch bản khỏi bộ nhớ đệm.");
  };

  const showNotification = (type: "success" | "error", message: string) => {
    setNotif({ type, message });
    setTimeout(() => setNotif(null), 4000);
  };

  // Helper to load presets
  const applyPreset = (preset: typeof EXAMPLE_PRESETS[0]) => {
    setTheme(preset.title);
    setEventType(preset.eventType);
    setPerformanceGenre(preset.performanceGenre);
    setDuration(preset.duration);
    setMood(preset.mood);
    setAudience(preset.audience);
    setProps(preset.props);
    
    // Reset state
    setConcepts([]);
    setSelectedConcept(null);
    setScript(null);
    setActiveTab("concepts");
    showNotification("success", `Đã thiết lập mẫu ý tưởng cho "${preset.eventType}"!`);
  };

  // 1. Generate 3 creative concepts
  const handleGenerateConcepts = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!theme.trim()) {
      showNotification("error", "Vui lòng nhập chủ đề chính hoặc ý tưởng sơ khởi.");
      return;
    }

    setLoadingConcepts(true);
    setConcepts([]);
    setSelectedConcept(null);
    setScript(null);
    setActiveTab("concepts");

    try {
      const response = await fetch("/api/scaffold-concepts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          eventType,
          performanceGenre,
          duration,
          mood,
          audience,
          props
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Gặp lỗi khi tạo ý tưởng");
      }

      const data = await response.json();
      if (data.concepts && data.concepts.length > 0) {
        setConcepts(data.concepts);
        showNotification("success", `Đã phát triển thành công 3 ý tưởng Concept độc đáo!`);
      } else {
        throw new Error("Không thể trích xuất các concept ý tưởng.");
      }
    } catch (err: any) {
      console.error(err);
      showNotification("error", err.message || "Kết nối API thất bại.");
    } finally {
      setLoadingConcepts(false);
    }
  };

  // 2. Build full screenplay/script from selected concept
  const handleGenerateFullScript = async (concept: PerformanceConcept) => {
    setSelectedConcept(concept);
    setLoadingScript(true);
    setScript(null);
    setActiveTab("script");

    try {
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme,
          eventType,
          performanceGenre,
          duration,
          mood,
          audience,
          props,
          selectedConcept: concept
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Gặp lỗi khi biên dịch kịch bản");
      }

      const data = await response.json();
      const finalScript: EventScript = {
        ...data,
        id: "script-" + Date.now(),
        theme,
        eventType,
        performanceGenre,
        duration,
        mood,
        audience,
        props,
        createdAt: new Date().toLocaleDateString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "2-digit",
          year: "numeric"
        })
      };

      setScript(finalScript);
      saveScriptToLocal(finalScript);
      showNotification("success", "Kịch bản sản xuất chi tiết đã được biên soạn!");
    } catch (err: any) {
      console.error(err);
      showNotification("error", err.message || "Biên tập kịch bản gặp sự cố.");
    } finally {
      setLoadingScript(false);
    }
  };

  // 3. User feedback refinement cycle
  const handleRefineScript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!script) return;
    if (!refinementRequest.trim()) {
      showNotification("error", "Vui lòng ghi rõ chỉ dẫn/yêu cầu tinh chỉnh kịch bản.");
      return;
    }

    setRefining(true);
    try {
      const response = await fetch("/api/refine-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          previousScript: script,
          refinementRequest
        })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || "Gặp sự cố khi Đạo diễn biên tập kịch bản");
      }

      const data = await response.json();
      const updatedScript: EventScript = {
        ...script,
        ...data,
        createdAt: new Date().toLocaleDateString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          day: "2-digit",
          month: "2-digit"
        }) + " (Đã tinh chỉnh)"
      };

      setScript(updatedScript);
      saveScriptToLocal(updatedScript);
      setProps(prev => (prev ? prev + "\n" : "") + `[Chỉnh sửa]: ${refinementRequest}`);
      setRefinementRequest("");
      showNotification("success", "Đạo diễn AI đã cập nhật kịch bản thành công!");
    } catch (err: any) {
      console.error(err);
      showNotification("error", err.message || "Tự động sửa đổi kịch bản bất thành.");
    } finally {
      setRefining(false);
    }
  };

  // Setup sample quickly if totally new
  const loadQuickSample = () => {
    applyPreset(EXAMPLE_PRESETS[0]);
  };

  // Printing utility
  const handlePrint = () => {
    window.print();
  };

  // Export JSX file to workspace and browser download
  const handleExportJSX = async () => {
    if (!script) {
      showNotification("error", "Không tìm thấy kịch bản để xuất.");
      return;
    }
    setExportingJsx(true);
    try {
      const response = await fetch("/api/export-jsx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || "Gặp sự cố khi kết nối API xuất kịch bản.");
      }

      const data = await response.json();
      if (data.success && data.jsxCode) {
        // 1. Trigger browser file download
        const blob = new Blob([data.jsxCode], { type: "text/javascript;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        
        // Convert Vietnamese accented titles and special chars to safe snake_case filename
        const safeTitle = script.title
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/đ/g, "d")
          .replace(/Đ/g, "D")
          .toLowerCase()
          .replace(/[^a-z0-9_-]/g, "_")
          .replace(/_+/g, "_")
          .trim();
        
        link.download = `${safeTitle || "kich_ban_su_kien"}.jsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showNotification("success", "Đã xuất file .JSX tải về và đồng thời lưu làm file /kich-ban-su-kien.jsx trong cây quản lý dự án!");
      } else {
        throw new Error("Không nhận được dữ liệu mã nguồn JSX.");
      }
    } catch (err: any) {
      console.error("Export JSX Error:", err);
      showNotification("error", err.message || "Xuất tệp JSX thất bại.");
    } finally {
      setExportingJsx(false);
    }
  };

  // Clipboard copy formatted text
  const copyScriptToClipboard = () => {
    if (!script) return;
    let text = `========= KỊCH BẢN TIẾT MỤC BIỂU DIỄN =========\n`;
    text += `Tên kịch bản: ${script.title}\n`;
    text += `Concept nền: ${script.conceptName}\n`;
    text += `Thông điệp chính: ${script.mainMessage}\n`;
    text += `Thời lượng: ${script.duration} phút | Tâm trạng: ${script.mood}\n`;
    text += `Đạo cụ & Trang phục: ${script.propsAndCostumes}\n`;
    text += `Tổng quan Kỹ thuật: ${script.technicalOverview}\n`;
    text += `Lưu ý của Đạo diễn: ${script.directorNotes}\n\n`;
    text += `--------- BẢN TIMELINE CHI TIẾT ---------\n`;

    script.timeline.forEach((row, i) => {
      text += `\n[Phần ${i + 1}] ${row.part} (${row.time})\n`;
      text += `- Chuyển động/Vũ đạo: ${row.action}\n`;
      text += `- Âm thanh/SFX: ${row.musicAudio}\n`;
      text += `- Ánh sáng & LED: ${row.lightingVisual}\n`;
      text += `- Lời MC/Voice-over: ${row.voScript}\n`;
    });

    navigator.clipboard.writeText(text);
    showNotification("success", "Đã sao chép kịch bản chi tiết vào Clipboard!");
  };

  // Apply historical scripts back
  const applySavedScript = (historic: EventScript) => {
    setTheme(historic.theme || "");
    setEventType(historic.eventType || "");
    setPerformanceGenre(historic.performanceGenre || "");
    setDuration(historic.duration || 5);
    setMood(historic.mood || "");
    setAudience(historic.audience || "");
    setProps(historic.props || "");
    
    // Mock concept derived from history for consistency
    const dummyConcept: PerformanceConcept = {
      id: "historical-concept",
      title: historic.conceptName || "Khôi phục từ lịch sử",
      vibe: historic.mood || "",
      storytelling: historic.mainMessage || "",
      musicStyle: "",
      visualVibe: "",
      highlights: []
    };
    
    setConcepts([]);
    setSelectedConcept(dummyConcept);
    setScript(historic);
    setActiveTab("script");
    showNotification("success", `Đã tải lại kịch bản "${historic.title}"!`);
  };

  return (
    <div id="script-writer-app" className="min-h-screen bg-[#F9F7F2] text-[#1A1A1A] font-sans flex flex-col antialiased">
      {/* Toast Alert */}
      {notif && (
        <div 
          id="toast-notification"
          className={`fixed top-6 right-6 z-50 px-6 py-4 shadow-xl border-l-4 font-sans text-sm flex items-center space-x-3 transition-transform duration-300 ${
            notif.type === "success" 
              ? "bg-[#1A1A1A] text-white border-[#BC412B]" 
              : "bg-red-900 border-red-500 text-white"
          }`}
        >
          {notif.type === "success" ? (
            <span className="w-2 h-2 rounded-full bg-[#BC412B] animate-ping" />
          ) : (
            <span className="text-red-400">⚠️</span>
          )}
          <span>{notif.message}</span>
        </div>
      )}

      {/* Editorial Header bar */}
      <header id="app-header" className="flex flex-col md:flex-row justify-between items-start md:items-center px-6 py-4 md:py-6 border-b border-[#D9D1C1]/80 gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-[#BC412B] rounded-full shrink-0" />
          <div>
            <span className="uppercase tracking-[0.25em] text-[11px] font-bold block text-[#BC412B]">STAGE DIRECTION STUDIO</span>
            <h1 className="text-xl md:text-2xl font-serif italic tracking-tight font-extrabold leading-none mt-0.5">Hệ Thống Sáng Tạo Kịch Bản Sự Kiện</h1>
          </div>
        </div>
        
        {/* Navigation & Actions */}
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-[10px] uppercase tracking-wider font-mono text-[#BC412B] bg-[#EAE7E1] px-2 py-1 rounded">
            AI CORE-3.5 CONNECTED
          </span>
          <div className="flex items-center space-x-2 text-xs text-gray-500">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 shadow-sm" />
            <span className="uppercase tracking-widest text-[9px] font-bold">Studio Sync Ready</span>
          </div>
        </div>
      </header>

      {/* Main App Container */}
      <div id="main-workspace-grid" className="flex-1 grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[#D9D1C1]/80">
        
        {/* LEFT COLUMN: Controls & Input Studio (lg:col-span-4) */}
        <div id="left-control-panel" className="lg:col-span-4 p-6 md:p-8 flex flex-col justify-between space-y-8 bg-[#FAF9F5]">
          <div>
            {/* Header section instructions */}
            <div className="border-b border-[#D9D1C1]/60 pb-4 mb-6">
              <span className="uppercase tracking-widest text-[10px] font-bold text-[#BC412B] block mb-2">01. Setup Concept parameters</span>
              <p className="text-xs text-gray-600 font-serif leading-relaxed">
                Đặt đề bài chi tiết để AI vào vai Đạo diễn Sân khấu, phác họa ý tưởng xuất thần và kịch bản phân rã mốc kim phút chi tiết.
              </p>
            </div>

            {/* Prompt presets for fast onboarding */}
            <div className="mb-6">
              <label className="text-[10px] uppercase tracking-[0.16em] font-bold block mb-2.5 text-gray-700">
                ⭐ Ý TƯỞNG EVENT GỢI Ý (CLICK ĐỂ ÁP DỤNG NGAY)
              </label>
              <div className="grid grid-cols-1 gap-2">
                {EXAMPLE_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="text-left p-3 border border-[#D9D1C1]/60 rounded hover:border-[#BC412B] bg-white transition-all text-xs flex flex-col space-y-1 hover:shadow-xs group"
                  >
                    <div className="flex justify-between items-center w-full">
                      <span className="font-bold text-[#1A1A1A] group-hover:text-[#BC412B] truncate">{preset.title}</span>
                      <span className="text-[9px] uppercase tracking-widest text-gray-400 font-bold shrink-0">{preset.duration}m</span>
                    </div>
                    <span className="text-gray-500 truncate text-[11px] font-serif italic">{preset.performanceGenre}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Main Interactive Form */}
            <form onSubmit={handleGenerateConcepts} className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-[0.2em] font-bold block mb-1 text-[#BC412B]">
                  * CHỦ ĐỀ CHÍNH SỰ KIỆN & THÔNG ĐIỆP
                </label>
                <textarea
                  id="event-theme-input"
                  required
                  rows={3}
                  className="w-full bg-white border border-[#D9D1C1] rounded p-3 text-sm focus:outline-none focus:ring-1 focus:ring-[#BC412B] placeholder-gray-400 text-[#1A1A1A] font-serif italic"
                  placeholder="Ví dụ: Đêm hội kỷ niệm 15 năm - Phản chiếu hành trình từ giọt nước tinh khiết vươn ra đại dương lớn, định hình tương lai số..."
                  value={theme}
                  onChange={(e) => setTheme(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase tracking-[0.15em] font-bold block mb-1 text-gray-700">
                    LOẠI HÌNH SỰ KIỆN
                  </label>
                  <input
                    type="text"
                    className="w-full bg-white border border-[#D9D1C1] rounded p-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#BC412B]"
                    placeholder="VD: Hội nghị cổ đông, Launching"
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-[0.15em] font-bold block mb-1 text-gray-700">
                    HÌNH THỨC TIẾT MỤC
                  </label>
                  <input
                    type="text"
                    className="w-full bg-white border border-[#D9D1C1] rounded p-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#BC412B]"
                    placeholder="VD: Múa đương đại kết hợp Hologram"
                    value={performanceGenre}
                    onChange={(e) => setPerformanceGenre(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-1">
                  <label className="text-[9px] uppercase tracking-[0.1em] font-bold block mb-1 text-gray-700">
                    THỜI LƯỢNG (PHÚT)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      max={30}
                      className="w-full bg-white border border-[#D9D1C1] rounded p-2 text-xs pr-6 font-bold"
                      value={duration}
                      onChange={(e) => setDuration(parseInt(e.target.value) || 5)}
                    />
                    <span className="absolute right-2 top-2 text-[9px] text-gray-400 font-mono">m</span>
                  </div>
                </div>

                <div className="col-span-2">
                  <label className="text-[10px] uppercase tracking-[0.1em] font-bold block mb-1 text-gray-700">
                    MOOD & TÔNG ĐIỆU CẢM XÚC
                  </label>
                  <input
                    type="text"
                    className="w-full bg-white border border-[#D9D1C1] rounded p-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#BC412B]"
                    placeholder="Hào hùng, lắng đọng, bùng nổ..."
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.15em] font-bold block mb-1 text-gray-700">
                  ĐỐI TƯỢNG NGƯỜI XEM CHÍNH
                </label>
                <input
                  type="text"
                  className="w-full bg-white border border-[#D9D1C1] rounded p-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#BC412B]"
                  placeholder="Khách VIP nước ngoài, cổ đông lớn, nhân viên trẻ..."
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                />
              </div>

              <div>
                <label className="text-[10px] uppercase tracking-[0.15em] font-bold block mb-1 text-gray-700">
                  MÀN HÌNH LED, ĐẠO CỤ HOẶC HIỆU ỨNG SÂN KHẤU SẴN CÓ (NẾU CÓ)
                </label>
                <input
                  type="text"
                  className="w-full bg-white border border-[#D9D1C1] rounded p-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#BC412B]"
                  placeholder="Cần màn hình LED siêu rộng, máy khói lạnh, pháo hoa..."
                  value={props}
                  onChange={(e) => setProps(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loadingConcepts || loadingScript || refining}
                className="w-full bg-[#1A1A1A] text-white py-4 px-6 rounded text-xs uppercase tracking-[0.25em] font-bold hover:bg-[#BC412B] transition-colors duration-200 flex items-center justify-center space-x-2 disabled:bg-gray-400 disabled:cursor-not-allowed cursor-pointer"
              >
                {loadingConcepts ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-[#BC412B]" />
                    <span>ĐANG PHÁT TRIỂN Ý TƯỞNG...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#BC412B]" />
                    <span>PHÁT TRIỂN 3 CONCEPT NỔI BẬT</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* HISTORICAL RECENT SCRIPTS */}
          <div className="border-t border-[#D9D1C1]/60 pt-6 mt-6">
            <h3 className="text-xs uppercase tracking-[0.15em] font-bold text-gray-700 mb-3 flex items-center">
              <Bookmark className="w-3.5 h-3.5 mr-1 text-[#BC412B]" />
              KỊCH BẢN ĐÃ LƯU TRONG PHIÊN ({savedScripts.length})
            </h3>
            {savedScripts.length === 0 ? (
              <p className="text-[11px] text-gray-400 font-serif italic">
                Chưa có kịch bản nào được viết. Hãy điền thông tin và chạy máy phát để kịch bản tự động lưu vào bộ nhớ cục bộ.
              </p>
            ) : (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {savedScripts.map((hScript) => (
                  <div
                    key={hScript.id}
                    onClick={() => applySavedScript(hScript)}
                    className="group flex justify-between items-center p-2.5 bg-white border border-[#D9D1C1]/40 rounded hover:border-[#BC412B] transition-all cursor-pointer text-[11px]"
                  >
                    <div className="overflow-hidden mr-2">
                      <span className="font-bold text-gray-800 group-hover:text-[#BC412B] block truncate">{hScript.title}</span>
                      <span className="text-[9px] text-gray-400 font-mono block mt-0.5">{hScript.createdAt}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => deleteSavedScript(hScript.id, e)}
                      className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-red-600 transition-colors shrink-0"
                      title="Xóa kịch bản"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Production desk (lg:col-span-8) */}
        <div id="right-workspace" className="lg:col-span-8 flex flex-col bg-white">
          
          {/* Internal sub-header navigation tabs */}
          <div className="flex border-b border-[#D9D1C1]/50 bg-[#F5F2EA] px-6 py-2.5 items-center justify-between">
            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setActiveTab("concepts")}
                className={`px-4 py-2 text-xs uppercase tracking-widest font-bold border-b-2 transition-all transition-colors ${
                  activeTab === "concepts" 
                    ? "border-[#BC412B] text-[#1A1A1A]" 
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                1. Đề Xuất Concept ({concepts.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!script) {
                    showNotification("error", "Vui lòng chọn ý tưởng bên dưới và bấm nút soạn kịch bản chi tiết trước.");
                    return;
                  }
                  setActiveTab("script");
                }}
                className={`px-4 py-2 text-xs uppercase tracking-widest font-bold border-b-2 transition-all transition-colors ${
                  activeTab === "script" 
                    ? "border-[#BC412B] text-[#1A1A1A]" 
                    : "border-transparent text-gray-400 hover:text-gray-800"
                }`}
              >
                2. Kịch Bản Chi Tiết {script ? "✓" : ""}
              </button>
            </div>

            {/* Quick Helper */}
            {script && activeTab === "script" && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={copyScriptToClipboard}
                  title="Sao chép kịch bản dạng chữ"
                  className="p-1.5 border border-[#D9D1C1] bg-white rounded text-[#1A1A1A] hover:bg-[#FAF9F5] transition-all text-xs flex items-center space-x-1 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sao Chép</span>
                </button>
                <button
                  onClick={handlePrint}
                  title="In / Xuất PDF"
                  className="p-1.5 border border-[#D9D1C1] bg-white rounded text-[#1A1A1A] hover:bg-[#FAF9F5] transition-all text-xs flex items-center space-x-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">In / Xuất PDF</span>
                </button>
                <button
                  onClick={handleExportJSX}
                  disabled={exportingJsx}
                  title="Xuất kịch bản React Component (.jsx)"
                  className="p-1.5 border border-[#D9D1C1] bg-white rounded text-[#1A1A1A] hover:bg-[#FAF9F5] transition-all text-xs flex items-center space-x-1 cursor-pointer disabled:opacity-50"
                >
                  {exportingJsx ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-[#BC412B]" />
                  )}
                  <span className="hidden sm:inline font-bold">Xuất File .JSX</span>
                </button>
              </div>
            )}
          </div>

          {/* TAB 1: CONCEPTS FEEDBACK */}
          {activeTab === "concepts" && (
            <div id="concepts-workspace" className="p-6 md:p-8 flex-1 overflow-y-auto space-y-6">
              
              {/* If no concepts generated yet, show dynamic welcome cover */}
              {concepts.length === 0 && !loadingConcepts && (
                <div className="py-16 px-6 max-w-xl mx-auto text-center flex flex-col items-center justify-center space-y-6">
                  <div className="w-16 h-16 rounded-full bg-[#EAE7E1] flex items-center justify-center text-[#BC412B]">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <div>
                    <h2 className="text-3xl font-serif italic tracking-tight text-[#1A1A1A] mb-3">
                      Khơi Nguồn Sáng Tạo Độc Bản
                    </h2>
                    <p className="text-sm text-gray-600 font-serif leading-relaxed">
                      Chào mừng bạn đến với xưởng kịch bản sự kiện cao cấp. Phần mềm này tích hợp kịch thuật sân khấu chuyên nghiệp với mô hình ngôn ngữ lớn để biến chỉ đề khô khan thành những khoảnh khắc bùng nổ của thị giác và nhịp điệu.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full text-left pt-6 border-t border-[#D9D1C1]/50">
                    <div className="p-4 bg-[#F9F7F2] rounded border border-[#D9D1C1]/45">
                      <h4 className="text-xs uppercase tracking-wider font-bold mb-1 text-[#BC412B] flex items-center">
                        <Lightbulb className="w-3.5 h-3.5 mr-1" />
                        Trải nghiệm nhanh mẫu
                      </h4>
                      <p className="text-[11px] text-gray-500 font-serif">
                        Click chọn một trong bốn đề bài mẫu ở góc trái để thấy sức mạnh bóc tách ý tưởng nhanh.
                      </p>
                    </div>

                    <button
                      onClick={loadQuickSample}
                      className="p-4 bg-white hover:bg-[#F9F7F2] rounded border-2 border-dashed border-[#D9D1C1] text-left transition-colors flex flex-col justify-center"
                    >
                      <span className="text-xs font-bold text-[#1A1A1A] block">👉 Áp dụng thử ngay</span>
                      <span className="text-[11px] text-[#BC412B] font-mono tracking-widest mt-1">Nạp Gala Dinner Mẫu</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Loader during Concept engineering */}
              {loadingConcepts && (
                <div className="py-24 text-center flex flex-col items-center justify-center space-y-4">
                  <div className="relative">
                    <Loader2 className="w-12 h-12 text-[#BC412B] animate-spin" />
                    <Sparkles className="w-5 h-5 text-[#1A1A1A] absolute top-3.5 left-3.5 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-lg font-serif italic text-gray-800">
                      Đạo diễn AI đang phác thảo các tuyến ý tưởng...
                    </p>
                    <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mt-1">
                      Cân bằng công nghệ LED, kịch tính cốt truyện và tính khả thi sân khấu
                    </p>
                  </div>
                </div>
              )}

              {/* List of Concepts */}
              {concepts.length > 0 && (
                <div className="space-y-8 animate-fade-in">
                  <div className="border-b border-[#1A1A1A]/90 pb-3 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-widest text-gray-400 block">Dành cho chủ đề</span>
                      <p className="text-lg font-serif italic text-[#BC412B] font-bold">"{theme}"</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-widest font-mono text-gray-500">
                      VUI LÒNG CHỌN 1 TRONG 3Ý TƯỞNG ĐỂ SOẠN KỊCH BẢN CHI TIẾT
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {concepts.map((concept, index) => (
                      <div 
                        key={concept.id || index}
                        className={`flex flex-col justify-between border-2 rounded p-5 bg-white transition-all hover:shadow-md ${
                          selectedConcept?.id === concept.id 
                            ? "border-[#BC412B] ring-1 ring-[#BC412B]" 
                            : "border-[#D9D1C1]/75 hover:border-[#1A1A1A]"
                        }`}
                      >
                        <div className="space-y-4">
                          {/* Accent Concept Number */}
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] tracking-widest uppercase font-mono px-2 py-1 bg-[#F9F7F2] font-bold text-gray-500">
                              Ý TƯỞNG {index + 1}
                            </span>
                            <span className="text-[10px] font-mono font-semibold text-[#BC412B] italic">
                              {concept.vibe.split(",")[0] || "Độc đáo"}
                            </span>
                          </div>

                          {/* Concept Title */}
                          <h3 className="text-lg font-serif italic font-bold text-[#1A1A1A] leading-tight group-hover:text-[#BC412B]">
                            {concept.title}
                          </h3>

                          {/* Storyline / Content outline */}
                          <div className="space-y-2">
                            <h4 className="text-[9px] uppercase tracking-widest font-bold text-[#BC412B]">CỐT TRUYỆN CHÍNH:</h4>
                            <p className="text-xs text-gray-600 font-serif leading-relaxed line-clamp-4">
                              {concept.storytelling}
                            </p>
                          </div>

                          {/* Music & LED Vibe details */}
                          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-dashed border-[#D9D1C1]/60 text-[11px]">
                            <div>
                              <span className="font-bold block text-gray-700 uppercase tracking-tighter text-[9px]">ÂM THANH:</span>
                              <span className="text-gray-600 font-serif block truncate" title={concept.musicStyle}>
                                {concept.musicStyle}
                              </span>
                            </div>
                            <div>
                              <span className="font-bold block text-gray-700 uppercase tracking-tighter text-[9px]">GIÁC QUAN/LED:</span>
                              <span className="text-gray-600 font-serif block truncate" title={concept.visualVibe}>
                                {concept.visualVibe}
                              </span>
                            </div>
                          </div>

                          {/* Highlighting items */}
                          {concept.highlights && concept.highlights.length > 0 && (
                            <div className="pt-2">
                              <span className="font-bold block text-gray-700 uppercase tracking-tighter text-[9px] mb-1">
                                Điểm nhấn đắt giá (Highlights):
                              </span>
                              <ul className="text-[11px] font-serif list-disc list-inside space-y-0.5 text-gray-600">
                                {concept.highlights.slice(0, 3).map((hl, i) => (
                                  <li key={i} className="line-clamp-1">{hl}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>

                        {/* Action buttons */}
                        <div className="pt-6 mt-6 border-t border-[#D9D1C1]/40">
                          <button
                            type="button"
                            onClick={() => handleGenerateFullScript(concept)}
                            disabled={loadingScript}
                            className="w-full bg-[#1A1A1A] hover:bg-[#BC412B] text-white text-xs font-bold uppercase tracking-widest py-3 px-4 rounded text-center transition-colors duration-150 flex items-center justify-center space-x-1 cursor-pointer"
                          >
                            <span>Dự Thảo Kịch Bản Này</span>
                            <ArrowRight className="w-3 h-3 ml-1" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-5 bg-[#FAF9F5] border border-[#D9D1C1]/70 rounded text-xs flex items-start space-x-3">
                    <span className="text-lg">💡</span>
                    <p className="text-gray-600 font-serif leading-relaxed">
                      <strong>Mẹo Đạo Diễn:</strong> Chọn ý tưởng có mốc phân khúc phù hợp nhất với tầm cỡ sân khấu và khả năng ngân sách thiết bị cơ khí (VD: Concept múa tương tác ánh sáng thì thiết bị cơ bản hơn Hologram 3D hay Kinetic thả trần).
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: DETAILED SCRIPTLINES TIMELINE */}
          {activeTab === "script" && (
            <div id="script-workspace" className="p-6 md:p-8 flex-1 overflow-y-auto space-y-8 print:p-0 print:bg-white print:text-black">
              
              {/* If loading full screenplay */}
              {loadingScript && (
                <div className="py-24 text-center flex flex-col items-center justify-center space-y-4">
                  <div className="relative">
                    <Loader2 className="w-12 h-12 text-[#BC412B] animate-spin" />
                    <Tv className="w-5 h-5 text-[#1A1A1A] absolute top-3.5 left-3.5 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-lg font-serif italic text-gray-800">
                      Đang phân chia Timeline kỹ thuật sân khấu từng giây...
                    </p>
                    <p className="text-[11px] uppercase tracking-widest text-gray-400 font-mono mt-1">
                      Tính toán nhịp thở vũ công, hiệu ứng âm thanh SFX và phối luồng sáng dịch chuyển tự động
                    </p>
                  </div>
                </div>
              )}

              {/* Complete script view */}
              {script && (
                <div className="space-y-8 animate-fade-in print:space-y-4">
                  
                  {/* Frontispiece Editorial Cover of script */}
                  <div className="border-b pb-6 border-gray-300">
                    <div className="text-center md:text-left flex flex-col md:flex-row justify-between items-start md:items-end border-b-4 border-[#1A1A1A] pb-4 gap-4">
                      <div>
                        <span className="uppercase tracking-[0.3em] text-[10px] font-bold text-[#BC412B] block mb-1">
                          PRODUCT TIMELINE SCRIPT • BIÊN SẠN ĐỘC QUYỀN
                        </span>
                        <h2 className="text-3xl md:text-4xl font-serif italic font-extrabold text-[#1A1A1A] tracking-tight leading-none">
                          {script.title || "Kịch Bản Tiết Mục Biểu Diễn"}
                        </h2>
                      </div>
                      
                      <div className="text-right shrink-0 mt-2 md:mt-0">
                        <span className="text-[10px] uppercase tracking-wider text-gray-400 block">
                          MÃ HỒ SƠ • BẢN THẢO PRO
                        </span>
                        <span className="text-xs font-mono font-bold bg-[#FAF9F5] py-1 px-2.5 rounded border border-[#D9D1C1]/60 mt-1 inline-block">
                          {script.id ? `#ST- ${script.id.split("-")[1]}` : "NEW"}
                        </span>
                      </div>
                    </div>

                    {/* Metadata summary blocks */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 text-xs text-gray-700">
                      <div className="border-r border-gray-200 pr-3">
                        <span className="uppercase text-[9px] tracking-wider text-[#BC412B] block font-bold">Chủ đề chính:</span>
                        <span className="font-serif italic font-semibold">{script.theme}</span>
                      </div>
                      <div className="border-r border-gray-200 pr-3">
                        <span className="uppercase text-[9px] tracking-wider text-[#BC412B] block font-bold">Thể loại & Hình thức:</span>
                        <span className="font-serif italic font-semibold">{script.performanceGenre}</span>
                      </div>
                      <div className="border-r border-gray-200 pr-3">
                        <span className="uppercase text-[9px] tracking-wider text-[#BC412B] block font-bold">Thời lượng dự tính:</span>
                        <span className="font-serif italic font-bold">{script.duration} phút chuẩn</span>
                      </div>
                      <div>
                        <span className="uppercase text-[9px] tracking-wider text-[#BC412B] block font-bold">Thời điểm tạo:</span>
                        <span className="font-serif font-semibold">{script.createdAt}</span>
                      </div>
                    </div>
                  </div>

                  {/* Creative Core Synopsis */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                    
                    <div className="md:col-span-8 space-y-4">
                      {/* Brand message */}
                      <div>
                        <h4 className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] mb-1.5 flex items-center">
                          <span className="w-1.5 h-1.5 bg-[#BC412B] rounded-full mr-2" />
                          Thông Điệp Biểu Diễn Chốt Yếu
                        </h4>
                        <p className="text-sm font-serif italic text-gray-800 bg-[#FAF9F5] p-3 border-l-2 border-[#BC412B] leading-relaxed">
                          "{script.mainMessage}"
                        </p>
                      </div>

                      {/* Technical Blueprint Overview */}
                      <div>
                        <h4 className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] mb-1.5 flex items-center">
                          <span className="w-1.5 h-1.5 bg-[#BC412B] rounded-full mr-2" />
                          Đặc Tả Kỹ Thuật Đạo Cụ Sân Khấu & Ánh Sáng
                        </h4>
                        <p className="text-xs text-gray-600 leading-relaxed font-serif pl-3 border-l border-gray-200">
                          {script.technicalOverview}
                        </p>
                      </div>
                    </div>

                    <div className="md:col-span-4 bg-[#F5F2EA]/40 border border-[#D9D1C1]/60 rounded p-4 space-y-4 text-xs font-serif">
                      <div>
                        <span className="text-[10px] tracking-widest uppercase font-sans font-bold text-[#BC412B] block mb-1">
                          ĐẠO CỤ & TRANG PHỤC GỢI Ý
                        </span>
                        <p className="text-gray-700 leading-relaxed text-[11px]">
                          {script.propsAndCostumes || "Chưa có quy chuẩn riêng."}
                        </p>
                      </div>
                      
                      <div className="pt-3 border-t border-[#D9D1C1]/60">
                        <span className="text-[10px] tracking-widest uppercase font-sans font-bold text-[#BC412B] block mb-1">
                          MÔI TRƯỜNG CONCÉPT
                        </span>
                        <span className="block text-[11px] text-gray-500 italic">
                          Ý tưởng nền: {script.conceptName}
                        </span>
                        <span className="block text-[11px] text-gray-500 italic mt-0.5">
                          Tông cảm xúc: {script.mood}
                        </span>
                      </div>
                    </div>

                  </div>

                  {/* Production Timeline GRID Table */}
                  <div id="production-timeline-container" className="space-y-4">
                    <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-[#BC412B] border-b pb-2 flex items-center">
                      <ListRestart className="w-4 h-4 mr-1.5" />
                      QUÁ TRÌNH PHÂN CẢNH TIMELINE DIỄN BIẾN (PRODUCTION TIMELINE)
                    </h3>
                    
                    <div className="overflow-x-auto border border-gray-200 rounded-md">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#1A1A1A] text-white text-[10px] uppercase tracking-wider">
                            <th className="py-3 px-4 w-1/4 font-mono">PHÂN PHẦN & LỜI DẪN / MC</th>
                            <th className="py-3 px-4 w-1/4 font-serif italic">VŨ ĐẠO & CHUYỂN ĐỘNG SÂN KHẤU</th>
                            <th className="py-3 px-4 w-1/4 font-sans">m THANH & HIỆU ỨNG TIẾNG ĐỘNG (SFX)</th>
                            <th className="py-3 px-4 w-1/4 font-sans">ÁNH SÁNG & DỊCH CHUYỂN MÀN LED</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {script.timeline.map((row, i) => (
                            <tr key={i} className="hover:bg-slate-50/50 transition-colors text-xs items-start align-top">
                              {/* Part & MC */}
                              <td className="py-4 px-4 font-sans">
                                <div className="text-xs font-bold text-gray-900 block mb-1">
                                  {row.part}
                                </div>
                                <span className="inline-block px-1.5 py-0.5 bg-red-100/80 text-red-800 text-[10px] font-mono rounded mb-2.5 font-bold">
                                  ⏱️ {row.time}
                                </span>
                                {row.voScript && row.voScript !== "Không có" && row.voScript !== "Không" ? (
                                  <div className="p-2.5 bg-grey-100 border-l border-red-500 text-gray-700 italic font-serif text-[11.5px] leading-relaxed bg-[#F9F7F2]/80">
                                    <span className="not-italic uppercase font-mono text-[9px] font-bold tracking-widest text-[#BC412B] block mb-1">
                                      LỜI DẪN / MC MC:
                                    </span>
                                    {row.voScript}
                                  </div>
                                ) : (
                                  <span className="text-gray-400 italic block text-[11px] font-serif">
                                    Không có lời bình diễn (Tập trung hoàn toàn vũ đạo/Nhạc nền)
                                  </span>
                                )}
                              </td>

                              {/* Movement Action */}
                              <td className="py-4 px-4 font-serif text-gray-800 leading-relaxed text-[12.5px] font-medium">
                                {row.action}
                              </td>

                              {/* Sound sound / sfx */}
                              <td className="py-4 px-4 font-serif text-gray-600 leading-relaxed text-[12px]">
                                {row.musicAudio}
                              </td>

                              {/* Lighting visual / screens */}
                              <td className="py-4 px-4 font-serif text-gray-600 leading-relaxed text-[12px] bg-[#FAF9F5]/30">
                                {row.lightingVisual}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Director key notes */}
                  <div className="p-5 bg-[#FAF9F5] border-l-4 border-gray-800 text-xs">
                    <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] mb-1.5">
                      LƯU Ý QUAN TRỌNG CHO TỔ CHỨC VÀ ĐẠO DIỄN SÂN KHẤU:
                    </h4>
                    <p className="text-gray-600 font-serif leading-relaxed italic whitespace-pre-line">
                      {script.directorNotes}
                    </p>
                  </div>

                  {/* EXPORT TO REACT COMPONENT BLOCK */}
                  <div className="border border-[#D9D1C1]/60 rounded-lg p-5 bg-[#FAF9F5] space-y-3 mt-6 print:hidden">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-[#BC412B]" />
                        <h4 className="text-xs uppercase tracking-[0.16em] font-bold text-[#1A1A1A]">
                          XUẤT BẢN THÀNH FILE REACT COMPONENT (.JSX)
                        </h4>
                      </div>
                      <span className="text-[10px] uppercase font-mono bg-red-100 text-red-800 px-2 py-0.5 rounded font-bold">
                        Production Ready
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500 font-serif leading-relaxed">
                      Tính năng đặc quyền cho nhà sáng tạo và lập trình viên: Xuất toàn bộ kịch bản, tuyến mốc thời gian âm thanh sfx, ánh sáng, màn LED và lời dẫn thoại MC sang cấu trúc một file component React (<code className="font-mono bg-gray-150 px-1 py-0.5 text-xs text-red-700">.jsx</code>) hoàn chỉnh styled với Tailwind CSS. File này sẽ tự động tải về máy của bạn và đồng thời được cập nhật vật lý trực tiếp tại thư mục dự án của bạn để dễ dàng tái sử dụng.
                    </p>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={handleExportJSX}
                        disabled={exportingJsx}
                        className="bg-[#BC412B] hover:bg-[#1A1A1A] text-white px-5 py-2.5 rounded text-xs uppercase tracking-wider font-bold transition-all disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center space-x-2 cursor-pointer shadow-sm hover:shadow-md"
                      >
                        {exportingJsx ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Đang trích xuất mã nguồn .jsx...</span>
                          </>
                        ) : (
                          <>
                            <FileText className="w-3.5 h-3.5" />
                            <span>Hãnh diện xuất File .JSX</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* EDITORIAL REFINING FEEDBACK BLOCK */}
                  <div className="border border-[#D9D1C1]/60 rounded-lg p-5 bg-[#F9F7F2]/80 space-y-3 mt-10 print:hidden">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-[#BC412B]" />
                      <h4 className="text-xs uppercase tracking-[0.16em] font-bold text-[#1A1A1A]">
                        PHÒNG TINH CHỈNH ĐẠO DIỄN (FEEDBACK LOOP)
                      </h4>
                    </div>
                    <p className="text-[11px] text-gray-500 font-serif">
                      Chưa hoàn toàn ưng ý? Hãy nói cho AI biết bạn muốn thay đổi điểm gì (ví dụ: "Hãy đẩy năng lượng phần climax mạnh mẽ hơn nữa", "Cố tình cài cắm thêm yếu tố biểu tượng logo ở giây 120", "Thay nhạc dạo đầu thành sáo trúc dân dã") - Đạo diễn AI sẽ viết lại kịch bản cho bạn tức khắc.
                    </p>

                    <form onSubmit={handleRefineScript} className="flex gap-2 pt-1">
                      <input
                        type="text"
                        disabled={refining}
                        required
                        className="flex-1 bg-white border border-[#D9D1C1] rounded px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#BC412B]"
                        placeholder="VD: Viết lại phần Climax bùng nổ, bổ sung thêm việc chiếu tia sáng trắng hội tụ vào logo doanh nghiệp..."
                        value={refinementRequest}
                        onChange={(e) => setRefinementRequest(e.target.value)}
                      />
                      <button
                        type="submit"
                        disabled={refining || !refinementRequest.trim()}
                        className="bg-[#1A1A1A] text-white px-5 py-2 rounded text-xs uppercase tracking-wider font-bold hover:bg-[#BC412B] transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center space-x-1 cursor-pointer"
                      >
                        {refining ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>Đang tinh chỉnh...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-3 h-3" />
                            <span>Gửi yêu cầu</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>

                </div>
              )}

              {/* Default script state */}
              {!script && !loadingScript && (
                <div className="py-24 text-center text-gray-400 font-serif italic max-w-sm mx-auto">
                  Chưa có kịch bản chi tiết được tổng hợp. Hãy chuyển sang tab "1. Đề Xuất Concept", chọn lấy ý tưởng ưa thích nhất và bấm nút dự thảo kịch bản.
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* Editorial footer status line */}
      <footer id="app-footer" className="h-10 bg-[#1A1A1A] text-white flex items-center px-6 text-[10px] font-mono justify-between uppercase tracking-widest shrink-0">
        <span className="opacity-80">Event Performance Script Generator • Editorial Frame v2</span>
        <div className="flex space-x-6">
          <span className="hidden sm:inline">Khởi tạo nhanh bởi Đạo diễn AI</span>
          <span>100% SÁNG TẠO ĐỘC BẢN</span>
        </div>
      </footer>
    </div>
  );
}
