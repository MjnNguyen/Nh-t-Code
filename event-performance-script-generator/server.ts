import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Lazy initializer for the GoogleGenAI client to avoid crashing when key is not loaded yet
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured. Please add it via Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// 1. Health check route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// 2. Scaffold Concepts Route
app.post("/api/scaffold-concepts", async (req, res) => {
  try {
    const { theme, eventType, performanceGenre, duration, mood, audience, props } = req.body;

    if (!theme) {
      return res.status(400).json({ error: "Vui lòng nhập chủ đề sự kiện." });
    }

    const ai = getAiClient();
    const prompt = `Bạn là một Đạo diễn Sân khấu & Giám đốc Sáng tạo Sự kiện chuyên nghiệp xuất sắc người Việt Nam. Bạn có khả năng kết hợp công nghệ hiện đại và nghệ thuật biểu diễn đỉnh cao.

Hãy thiết kế 3 ý tưởng/concept sáng tạo khác biệt hoàn toàn (độc bản, giàu tính nghệ thuật và tính khả thi sản xuất) cho một tiết mục biểu diễn trong sự kiện sau:
- Chủ đề sự kiện: "${theme}"
- Loại hình sự kiện: "${eventType || "Sự kiện chung"}"
- Thể loại/Hình thức tiết mục: "${performanceGenre || "Biểu diễn nghệ thuật kết hợp"}"
- Thời lượng tiết mục dự kiến: ${duration || 5} phút
- Tone màu & Cảm xúc chủ đạo (Mood): "${mood || "Hào hùng, công nghệ"}"
- Đối tượng người xem chính (Audience): "${audience || "Toàn bộ khách mời"}"
- Đạo cụ/Yêu cầu bổ sung đặc biệt: "${props || "Không có"}"

Hãy cung cấp 3 ý tưởng độc đáo đại diện cho các phong cách khác nhau (Ví dụ: Concept 1 tập trung vào Hiệu ứng Công nghệ cao LED & Hologram; Concept 2 tập trung vào Nghệ thuật múa đương đại, cảm xúc tự nhiên, tương tác con người; Concept 3 tập trung vào Âm nhạc truyền thống pha lẫn EDM bùng nổ hoành tráng).

Yêu cầu trả về bằng tiếng Việt chuẩn xác theo cấu trúc JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Bạn là một Giám đốc nghệ thuật hàng đầu, viết nội dung bằng Tiếng Việt giàu tính hình ảnh, biểu đạt cao và sử dụng thuật ngữ sân khấu chuyên nghiệp.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            concepts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "Unique ID like concept-1, concept-2..." },
                  title: { type: Type.STRING, description: "Tên concept độc đáo và bay bổng bằng tiếng Việt" },
                  vibe: { type: Type.STRING, description: "Cảm xúc và bầu không khí của tiết mục mang lại" },
                  storytelling: { type: Type.STRING, description: "Cốt truyện/mạch diễn thuyết của tiết mục từ đầu đến cuối" },
                  musicStyle: { type: Type.STRING, description: "Phong cách âm nhạc gợi ý, nhạc dạo đầu và kết" },
                  visualVibe: { type: Type.STRING, description: "Hiệu ứng thị giác, phong cách màn LED và ánh sáng chủ đạo" },
                  highlights: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3 điểm nhấn đột phá kỹ thuật hoặc diễn xuất cốt lõi làm khán giả bùng nổ"
                  }
                },
                required: ["id", "title", "vibe", "storytelling", "musicStyle", "visualVibe", "highlights"]
              }
            }
          },
          required: ["concepts"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Không nhận được phản hồi từ AI");
    }

    const data = JSON.parse(resultText);
    res.json(data);
  } catch (error: any) {
    console.error("Error at /api/scaffold-concepts:", error);
    res.status(500).json({ error: error.message || "Đã xảy ra lỗi khi tạo ý tưởng." });
  }
});

// 3. Generate Detailed Script Route
app.post("/api/generate-script", async (req, res) => {
  try {
    const { theme, eventType, performanceGenre, duration, mood, audience, props, selectedConcept } = req.body;

    if (!theme) {
      return res.status(400).json({ error: "Vui lòng cung cấp chủ đề." });
    }
    if (!selectedConcept) {
      return res.status(400).json({ error: "Vui lòng chọn hoặc cung cấp ý tưởng chính để viết kịch bản." });
    }

    const ai = getAiClient();
    const prompt = `Bạn là Đạo diễn Sân khấu chính. Hãy viết một Kịch bản chi tiết từng giây (Timeline Production Script) cho tiết mục biểu diễn dựa trên Concept đã chọn.

THÔNG TIN TIẾT MỤC:
- Chủ đề sự kiện: "${theme}"
- Loại hình sự kiện: "${eventType || "Sự kiện chung"}"
- Thể loại biểu diễn: "${performanceGenre || "Biểu diễn nghệ thuật"}"
- Tổng thời lượng: ${duration || 5} phút
- Mood & Tone chủ đạo: "${mood || "Hào hùng, ấn tượng"}"
- Đối tượng khán giả: "${audience || "Toàn bộ khách mời"}"
- Tên Concept được lựa chọn làm kịch bản: "${selectedConcept.title}"
- Vibe của Concept: "${selectedConcept.vibe}"
- Cốt truyện chính của Concept: "${selectedConcept.storytelling}"
- Định hướng âm nhạc của Concept: "${selectedConcept.musicStyle}"
- Vibe hình ảnh/LED của Concept: "${selectedConcept.visualVibe}"
- Điểm nhấn thiết kế của Concept: "${selectedConcept.highlights ? selectedConcept.highlights.join(", ") : ""}"
- Đạo cụ/Yêu cầu đặc sắc thêm: "${props || "Không có"}"

Hãy thiết kế kịch bản này phân chia thành các mốc thời gian rõ ràng (Timeline từ 4 đến 6 mốc thời gian để phủ đủ ${duration || 5} phút tiết mục, ví dụ: Intro, Phát triển 1, Phát triển 2, Climax bùng nổ, Outro lắng đọng/chào kết). Viết chi tiết bằng Tiếng Việt giàu hình tượng sân khấu kỹ thuật thực tế để ekip sản xuất áp dụng được ngay.

Yêu cầu định dạng phản hồi JSON chuẩn xác.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Bạn là một Đạo diễn dàn dựng kỳ cựu. Viết kịch bản tiếng Việt bằng văn phong chuyên nghiệp của giới sản xuất sự kiện. Mô tả chi tiết hành động vũ đạo, hiệu ứng âm thanh SFX, đèn chiếu sáng sân khấu và màn LED.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Tên kịch bản tiết mục rực rỡ mang tính trình diễn" },
            conceptName: { type: Type.STRING, description: "Concept nền tảng" },
            mainMessage: { type: Type.STRING, description: "Thông điệp nghệ thuật/thương hiệu tiết mục muốn lan tỏa" },
            technicalOverview: { type: Type.STRING, description: "Thiết lập kỹ thuật sân khấu tổng quát (laser, màn gauze, bục bệ nâng, màn khói, pháo sáng kịch trần)" },
            propsAndCostumes: { type: Type.STRING, description: "Gợi ý đạo cụ chi tiết cho từng nhóm vũ công và phong cách trang phục trang trí sân khấu" },
            directorNotes: { type: Type.STRING, description: "Lưu ý trọng điểm của Đạo diễn chính đối với Kỹ thuật âm thanh, ánh sáng và Đạo diễn vũ đạo" },
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  part: { type: Type.STRING, description: "Chương/Tên giai đoạn tiết mục (Ví dụ: Phần 1: Khởi nguồn ánh sáng)" },
                  time: { type: Type.STRING, description: "Mốc thời gian (Ví dụ: 0:00 - 0:45 hoặc 0:45 - 2:00)" },
                  action: { type: Type.STRING, description: "Chi tiết động tác, đội hình, vũ đạo hoặc hành động của nhân vật chính trên sân khấu" },
                  musicAudio: { type: Type.STRING, description: "m nhạc, nhịp điệu BPM, nhạc cụ chính và hiệu ứng âm thanh SFX (Ví dụ: Tiếng rồng gầm, tiếng sấm nổ âm vang)" },
                  lightingVisual: { type: Type.STRING, description: "Sự chuyển động của hệ thống đèn Beam/Moving Head, chiếu luồng ánh sáng và nội dung hiển thị của visual màn hình LED khớp từng nhịp" },
                  voScript: { type: Type.STRING, description: "Lời bình đọc voice-over, lời thoại nhân vật hoặc văn bản thông điệp/Slogan chạy hiển thị trên màn hình (nếu có)" }
                },
                required: ["part", "time", "action", "musicAudio", "lightingVisual", "voScript"]
              }
            }
          },
          required: ["title", "conceptName", "mainMessage", "technicalOverview", "propsAndCostumes", "directorNotes", "timeline"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Không nhận được phản hồi kịch bản từ AI");
    }

    const data = JSON.parse(resultText);
    res.json(data);
  } catch (error: any) {
    console.error("Error at /api/generate-script:", error);
    res.status(500).json({ error: error.message || "Đã xảy ra lỗi khi xây dựng kịch bản." });
  }
});

// 4. Refine Script Route (Feedback & Edit looping)
app.post("/api/refine-script", async (req, res) => {
  try {
    const { previousScript, refinementRequest } = req.body;

    if (!previousScript) {
      return res.status(400).json({ error: "Thiếu dữ liệu kịch bản cũ." });
    }
    if (!refinementRequest) {
      return res.status(400).json({ error: "Vui lòng nhập yêu cầu chỉnh sửa/bổ sung." });
    }

    const ai = getAiClient();
    const prompt = `Bạn là Đạo diễn Sân khấu. Hãy cập nhật và chỉnh sửa kịch bản tiết mục biểu diễn sự kiện hiện tại dựa trên yêu cầu phản hồi của khách hàng/đối tác.

KỊCH BẢN HIỆN TẠI:
${JSON.stringify(previousScript, null, 2)}

YÊU CẦU CHỈNH SỬA / BỔ SUNG CỦA KHÁCH HÀNG:
"${refinementRequest}"

Hãy điều chỉnh, thêm thắt hoặc viết lại các phần kịch bản (timeline diễn biến vũ đạo, hiệu ứng visual màn LED, phần âm thanh ánh sáng hoặc lời dẫn MC) để đáp ứng chính xác nhất phản hồi trên. Hãy giữ nguyên định dạng kịch bản và trả về kết quả cấu trúc JSON mới hoàn thiện đã được cải tiến. Cải thiện một cách chuyên nghiệp nhất, gia tăng thêm độ bùng nổ hoặc cảm xúc tùy theo yêu cầu.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Bạn là một Đạo diễn dày dặn kinh nghiệm, chuyên tinh chỉnh kịch bản theo phản hồi sâu sắc của khách hàng bằng tiếng Việt chuẩn.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            conceptName: { type: Type.STRING },
            mainMessage: { type: Type.STRING },
            technicalOverview: { type: Type.STRING },
            propsAndCostumes: { type: Type.STRING },
            directorNotes: { type: Type.STRING },
            timeline: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  part: { type: Type.STRING },
                  time: { type: Type.STRING },
                  action: { type: Type.STRING },
                  musicAudio: { type: Type.STRING },
                  lightingVisual: { type: Type.STRING },
                  voScript: { type: Type.STRING }
                },
                required: ["part", "time", "action", "musicAudio", "lightingVisual", "voScript"]
              }
            }
          },
          required: ["title", "conceptName", "mainMessage", "technicalOverview", "propsAndCostumes", "directorNotes", "timeline"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Không nhận được phản hồi tinh chỉnh từ AI");
    }

    const data = JSON.parse(resultText);
    res.json(data);
  } catch (error: any) {
    console.error("Error at /api/refine-script:", error);
    res.status(500).json({ error: error.message || "Đã xảy ra lỗi khi tinh chỉnh kịch bản." });
  }
});

// 5. Export JSX component to workspace root
app.post("/api/export-jsx", async (req, res) => {
  try {
    const { script } = req.body;
    if (!script) {
      return res.status(400).json({ error: "Thiếu thông tin kịch bản sự kiện để có thể xuất file JSX" });
    }

    const { default: fs } = await import("fs");

    const cleanScript = JSON.stringify(script, null, 2);

    const jsxCode = `import React from "react";

/**
 * BIÊN DIỄN KỊCH BẢN SỰ KIỆN: ${script.title}
 * Được biên soạn tỉ mỉ bởi Stage Direction Studio
 * File này chứa toàn bộ kịch bản và dòng thời gian biểu diễn chi tiết, 
 * viết dưới dạng Component React + Tailwind CSS sẵn sàng nhúng trực tiếp vào dự án.
 */
export default function EventScriptTimeline() {
  const scriptData = ${cleanScript};

  return (
    <div id="exported-timeline-root" className="min-h-screen bg-[#F9F7F2] text-[#1A1A1A] font-sans p-6 md:p-12 antialiased">
      <div className="max-w-5xl mx-auto bg-white border border-[#D9D1C1]/60 shadow-sm rounded p-6 md:p-10 space-y-8">
        
        {/* Header Cover */}
        <div className="border-b-4 border-[#1A1A1A] pb-6">
          <span className="uppercase tracking-[0.3em] text-[10px] font-bold text-[#BC412B] block mb-1">
            PRODUCT TIMELINE SCRIPT • BIÊN SẠN ĐỘC QUYỀN
          </span>
          <h1 className="text-3xl md:text-5xl font-serif italic font-extrabold tracking-tight leading-none text-[#1A1A1A]">
            {scriptData.title}
          </h1>
          <p className="text-sm font-serif italic text-gray-500 mt-2">
            Ý tưởng chủ đạo: {scriptData.conceptName}
          </p>
        </div>

        {/* Metadata section */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-4 border-b border-[#D9D1C1]/40 text-xs text-gray-700">
          <div>
            <span className="uppercase text-[9px] tracking-wider text-[#BC412B] block font-bold mb-1">CHỦ ĐỀ CHÍNH</span>
            <span className="font-serif italic font-semibold text-[#1A1A1A]">{scriptData.theme}</span>
          </div>
          <div>
            <span className="uppercase text-[9px] tracking-wider text-[#BC412B] block font-bold mb-1 font-sans">THỜI LƯỢNG TIẾT MỤC</span>
            <span className="font-serif italic font-bold text-[#1A1A1A]">{scriptData.duration} Phút (Chuẩn sản xuất)</span>
          </div>
          <div>
            <span className="uppercase text-[9px] tracking-wider text-[#BC412B] block font-bold mb-1 font-mono">BẢN QUYỀN & NGÀY TẠO</span>
            <span className="font-mono block text-gray-600">{scriptData.createdAt}</span>
          </div>
        </div>

        {/* Brand message & Technical overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="space-y-2">
            <h4 className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] flex items-center">
              <span className="w-1.5 h-1.5 bg-[#BC412B] rounded-full mr-2" />
              Thông Điệp Nghệ Thuật Cốt Lõi
            </h4>
            <p className="text-xs font-serif italic text-gray-800 bg-[#FAF9F5] p-3.5 border-l-2 border-[#BC412B] leading-relaxed">
              "{scriptData.mainMessage}"
            </p>
          </div>
          <div className="space-y-2">
            <h4 className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] flex items-center">
              <span className="w-1.5 h-1.5 bg-[#BC412B] rounded-full mr-2" />
              Tổng Quan Setup Kỹ Thuật
            </h4>
            <p className="text-xs text-gray-600 font-serif leading-relaxed pl-3 border-l border-gray-200">
              {scriptData.technicalOverview}
            </p>
          </div>
        </div>

        <div className="bg-[#FAF9F5] border border-[#D9D1C1]/50 p-4 rounded text-xs grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <span className="font-bold text-[#BC412B] block uppercase tracking-wider text-[9px] mb-1">ĐẠO CỤ & PHỤ KIỆN GỢI Ý</span>
            <p className="text-gray-700 font-serif leading-relaxed">{scriptData.propsAndCostumes}</p>
          </div>
          <div>
            <span className="font-bold text-[#BC412B] block uppercase tracking-wider text-[9px] mb-1">ĐỐI TƯỢNG BAN ĐẦU</span>
            <p className="text-gray-700 font-serif leading-relaxed">{scriptData.audience}</p>
          </div>
        </div>

        {/* Timeline table */}
        <div className="space-y-4 pt-4">
          <h3 className="text-xs uppercase tracking-[0.2em] font-bold text-[#BC412B] border-b pb-2 flex items-center font-sans">
            📅 DÒNG THỜI GIAN SẢN XUẤT (PRODUCTION TIMELINE)
          </h3>
          <div className="overflow-x-auto border border-[#D9D1C1]/40 rounded">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#1A1A1A] text-white text-[10px] uppercase tracking-wider">
                  <th className="py-3 px-4 w-1/4 font-sans">Phân Đoạn / Lời Thoại MC</th>
                  <th className="py-3 px-4 w-1/4 font-serif italic">Vũ Đạo & Chi tiết Sân khấu</th>
                  <th className="py-3 px-4 w-1/4 font-sans">Âm Thanh & Hiệu ứng SFX</th>
                  <th className="py-3 px-4 w-1/4 font-sans">Luồng sáng & Ý tưởng Màn LED</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 text-xs">
                {scriptData.timeline.map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50 align-top">
                    {/* Part & MC VO */}
                    <td className="py-4 px-4 font-sans">
                      <div className="font-bold text-gray-900 mb-1">{row.part}</div>
                      <span className="inline-block px-1.5 py-0.5 bg-red-50 text-red-800 text-[10px] font-mono rounded font-bold mb-2">
                        ⏱️ {row.time}
                      </span>
                      {row.voScript && row.voScript !== "Không có" && row.voScript !== "Không" ? (
                        <div className="p-2.5 bg-[#FAF9F5] border-l-2 border-[#BC412B] text-gray-700 italic font-serif leading-relaxed text-[11px]">
                          {row.voScript}
                        </div>
                      ) : (
                        <span className="text-gray-400 italic block text-[11px] font-serif">Diễn xuất không lời thoại</span>
                      )}
                    </td>
                    {/* Action */}
                    <td className="py-4 px-4 font-serif text-gray-800 leading-relaxed text-[12px]">
                      {row.action}
                    </td>
                    {/* Music/SFX */}
                    <td className="py-4 px-4 font-serif text-gray-600 leading-relaxed text-[11px]">
                      {row.musicAudio}
                    </td>
                    {/* Visual */}
                    <td className="py-4 px-4 font-serif text-gray-600 leading-relaxed text-[11px] bg-slate-50/20">
                      {row.lightingVisual}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Notes from head director */}
        <div className="p-5 bg-[#FAF9F5] border-l-4 border-gray-800 text-xs text-left">
          <h4 className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#1A1A1A] mb-1.5">
            LƯU Ý GIÁM SÁT TOÀN DIỆN CỦA ĐẠO DIỄN:
          </h4>
          <p className="text-gray-600 font-serif leading-relaxed italic whitespace-pre-line text-left">
            {scriptData.directorNotes}
          </p>
        </div>

        {/* Footer info */}
        <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 pt-6 border-t border-[#D9D1C1]/40">
          <span>Tạo bởi Stage Direction Studio. Bản quyền thuộc về tác giả.</span>
          <span>Sẵn sàng chuyển giao công nghệ.</span>
        </div>

      </div>
    </div>
  );
}`;

    const path = await import("path");
    const filePath = path.join(process.cwd(), "kich-ban-su-kien.jsx");
    fs.writeFileSync(filePath, jsxCode, "utf8");

    res.json({ 
      success: true, 
      filePath: "/kich-ban-su-kien.jsx",
      jsxCode 
    });
  } catch (error: any) {
    console.error("Error exporting JSX:", error);
    res.status(500).json({ error: error.message || "Gặp sự cố khi xuất mã JSX" });
  }
});

// Vite middleware & Static file serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Event Performance Script Generator running on http://localhost:${PORT}`);
  });
}

startServer();
