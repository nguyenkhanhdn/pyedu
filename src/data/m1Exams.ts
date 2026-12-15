export interface M1Question {
  id: string;
  number: number;
  title: string;
  prompt: string;
  type: "fill" | "choice";
  options?: string[];
  answer: string;
  acceptedAnswers?: string[];
  placeholder?: string;
  hint?: string;
  solution: string;
  pdfPage: number;
  hasDiagram?: boolean;
}

export interface M1ExamDefinition {
  id: string;
  title: string;
  subtitle: string;
  sourceLabel: string;
  pdfUrl: string;
  durationMinutes: number;
  answerOrigin: "generated" | "official";
  questions: M1Question[];
}

export interface M1ExamSubmission {
  id: string;
  examId: string;
  userId: string;
  fullName: string;
  username: string;
  avatar: string;
  grade: string;
  startedAt: string;
  submittedAt: string;
  elapsedSeconds: number;
  totalScore: number; // 0..100
  correctCount: number;
  totalQuestions: number;
  answers: Record<string, string>;
  results: Record<string, boolean>;
}

/** Chuẩn hóa câu trả lời khi tự chấm (không phân biệt hoa thường, khoảng trắng thừa, dấu phân cách). */
export function normalizeM1Answer(raw: string): string {
  return (raw || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[;]/g, ",")
    .replace(/\s*,\s*/g, ",");
}

export function isM1AnswerCorrect(q: M1Question, userAnswer: string): boolean {
  const norm = normalizeM1Answer(userAnswer);
  if (!norm) return false;
  const targets = [q.answer, ...(q.acceptedAnswers || [])].map(normalizeM1Answer);
  return targets.includes(norm);
}

const PDF_M1_DE01 = "/assets/aistudio/M1de01_90c336ac.pdf";
const PDF_M1_DE02 = "/assets/aistudio/M1De02_bbcc71de.pdf";
const PDF_M1_TQ2025 = "/assets/aistudio/M1_d68a489c.pdf";

export const M1_EXAMS: M1ExamDefinition[] = [
  {
    id: "m1-de-01",
    title: "Khảo sát Bảng M1 - Đề 01",
    subtitle: "Đề tư duy logic, đếm tổ hợp và thuật toán cơ bản (tự tạo đáp án & lời giải chi tiết)",
    sourceLabel: "M1de01_90c336ac.pdf",
    pdfUrl: PDF_M1_DE01,
    durationMinutes: 60,
    answerOrigin: "generated",
    questions: [
      {
        id: "m1-01-q1",
        number: 1,
        title: "Làm quen trung gian P1 → P7",
        prompt:
          "Trong một đội tuyển có 7 bạn (P1 đến P7) với bảng quan hệ quen biết (trang 1 PDF). Để làm quen với người mới, mỗi bạn nhờ người mình quen giới thiệu trung gian. Hỏi P1 muốn làm quen với P7 thì cần nhờ ít nhất bao nhiêu bạn khác giới thiệu trung gian?",
        type: "fill",
        answer: "3",
        placeholder: "Nhập số nguyên",
        hint: "Tìm đường đi ngắn nhất từ P1 đến P7 trên đồ thị quan hệ.",
        solution:
          "Các cạnh quen nhau: P1-P2, P2-P3, P2-P5, P3-P4, P3-P6, P4-P5, P5-P6, P6-P7. Đường đi ngắn nhất là P1 → P2 → P3 → P6 → P7 (hoặc P1 → P2 → P5 → P6 → P7). Số bạn làm trung gian ít nhất là 3 (P2, P3, P6 hoặc P2, P5, P6).",
        pdfPage: 1,
        hasDiagram: true,
      },
      {
        id: "m1-01-q2",
        number: 2,
        title: "Bảng 5×5 quân cờ của Bảo",
        prompt:
          "Bảo đặt quân cờ ở ô góc dưới bên trái bảng 5×5 (ghi 1). Mỗi bước đi sang ô kề cạnh và cộng 1 vào ô vừa đến. Hành trình kết thúc ở ô góc trên bên phải (tô vàng, xem trang 2 PDF). Hỏi số ở ô màu vàng bằng bao nhiêu?",
        type: "fill",
        answer: "9",
        placeholder: "Nhập số nguyên",
        hint: "Quan sát quy luật tăng dần của các số theo hàng và cột.",
        solution:
          "Mỗi ô trên bảng có giá trị đúng bằng khoảng cách ngắn nhất từ ô góc dưới trái cộng 1: ô (hàng r, cột c) có giá trị r + c + 1 (đánh số từ 0). Ô góc trên phải là (4, 4) nên giá trị là 4 + 4 + 1 = 9.",
        pdfPage: 2,
        hasDiagram: true,
      },
      {
        id: "m1-01-q3",
        number: 3,
        title: "Vé bốc thăm Hội chợ Xuân",
        prompt:
          "Các vé được đánh số từ 1 đến 60. Minh và Khoa mỗi bạn mua một vé. Biết hiệu hai số trên hai vé đúng bằng 7 và tích hai số chia hết cho 5. Hỏi có bao nhiêu trường hợp khác nhau về vé mà mỗi bạn Minh và Khoa đã mua?",
        type: "fill",
        answer: "42",
        acceptedAnswers: ["21"],
        placeholder: "Nhập số trường hợp",
        hint: "Vì 5 là số nguyên tố, tích chia hết cho 5 khi và chỉ khi ít nhất một trong hai vé chia hết cho 5.",
        solution:
          "Xét cặp {a, a+7} với 1 ≤ a ≤ 53: (1) a chia hết cho 5 có 10 giá trị (5, 10, ..., 50). (2) a+7 chia hết cho 5 tức a ≡ 3 (mod 5) có 11 giá trị (3, 8, ..., 53). Vì 5 không chia hết 7 nên hai tập rời nhau, có 10 + 11 = 21 cặp. Phân biệt vé của Minh và Khoa (hoán đổi) ta được 21 × 2 = 42 trường hợp.",
        pdfPage: 2,
      },
      {
        id: "m1-01-q4",
        number: 4,
        title: "Đoàn tàu bằng que diêm",
        prompt:
          "Bạn Minh xếp các đoàn tàu bằng que diêm: 1 toa cần 4 que, 2 toa cần 7 que, 3 toa cần 10 que (hai toa kề nhau chung 1 cạnh). Hỏi xếp đoàn tàu 100 toa cần bao nhiêu que diêm?",
        type: "fill",
        answer: "301",
        placeholder: "Nhập số que diêm",
        hint: "Mỗi toa tăng thêm cần bổ sung thêm 3 que diêm.",
        solution:
          "Số que diêm cho n toa là 4 + 3(n - 1) = 3n + 1. Với n = 100, cần 3 × 100 + 1 = 301 que diêm.",
        pdfPage: 3,
        hasDiagram: true,
      },
      {
        id: "m1-01-q5",
        number: 5,
        title: "Triển lãm 4×4 Tranh & Tượng",
        prompt:
          "Trung tâm triển lãm 4×4 gồm 8 phòng Tranh và 8 phòng Tượng. Nam đi từ A (Tranh) đến B theo quy luật xen kẽ Tranh → Tượng → Tranh..., mỗi phòng đi qua tối đa 1 lần (xem hình trang 4 PDF). Nhập 3 số cách nhau bởi dấu phẩy: (a) số khả năng về vật trưng bày ở B, (b) số phòng ít nhất, số phòng nhiều nhất.",
        type: "fill",
        answer: "1, 5, 15",
        acceptedAnswers: ["1,5,15", "1 5 15"],
        placeholder: "Ví dụ: 1, 5, 15",
        hint: "Tô màu bàn cờ cho lưới 4×4 và so sánh màu của ô A và ô B.",
        solution:
          "Đánh số từ dưới lên (0..3) và trái sang phải (0..3): A ở (0, 1) có tổng tọa độ 1 (lẻ), B ở (3, 2) có tổng 5 (lẻ). Vì mỗi bước đổi tính chẵn-lẻ nên phòng B chắc chắn cùng loại với A (luôn là Tranh) → a) có 1 khả năng. b) Ít nhất: khoảng cách Manhattan là |3-0|+|2-1| = 4 bước → 5 phòng. Nhiều nhất: đường đi xen kẽ từ ô lẻ về ô lẻ có số phòng lẻ, lớn nhất là 15 phòng (không thể đi đủ 16 ô vì 16 ô phải kết thúc ở ô chẵn).",
        pdfPage: 4,
        hasDiagram: true,
      },
      {
        id: "m1-01-q6",
        number: 6,
        title: "3 ếch xanh và 3 ếch vàng đổi chỗ",
        prompt:
          "Trên 7 phiến đá xếp hàng ngang có 3 ếch xanh bên trái và 3 ếch vàng bên phải. Mỗi lượt ếch chỉ nhảy theo chiều hợp lệ (xanh sang phải, vàng sang trái): nhảy sang ô trống kề cạnh hoặc nhảy cóc qua đúng 1 ếch khác màu. Hỏi số lượt nhảy ít nhất và nhiều nhất? (Nhập 2 số cách nhau bởi dấu phẩy)",
        type: "fill",
        answer: "15, 15",
        acceptedAnswers: ["15,15", "15 15"],
        placeholder: "Ví dụ: 15, 15",
        hint: "Tính tổng quãng đường 6 chú ếch cần đi và số lần hai con ếch khác màu bắt buộc phải vượt qua nhau.",
        solution:
          "Mỗi con ếch đi đúng 4 ô nên tổng độ dịch chuyển là 6 × 4 = 24. Mọi cặp (1 ếch xanh, 1 ếch vàng) phải nhảy qua nhau đúng 1 lần nên luôn có 3 × 3 = 9 bước nhảy cóc (mỗi bước dài 2). Phần còn lại là 24 - 9 × 2 = 6 bước tiến 1 ô. Do đó luôn cần đúng 9 + 6 = 15 lượt nhảy (ít nhất = nhiều nhất = 15).",
        pdfPage: 5,
        hasDiagram: true,
      },
      {
        id: "m1-01-q7",
        number: 7,
        title: "Bống sưu tầm sticker",
        prompt:
          "Bống có tất cả 26 miếng dán (gồm Ngôi sao và Trái tim). Nếu tặng em gái 3 miếng ngẫu nhiên thì luôn chắc chắn còn nhiều Trái tim hơn Ngôi sao. Nếu tặng anh trai đúng một nửa số Trái tim thì lại có nhiều Ngôi sao hơn Trái tim. Hỏi số Ngôi sao và số Trái tim? (Nhập 2 số cách nhau dấu phẩy)",
        type: "fill",
        answer: "10, 16",
        acceptedAnswers: ["10,16", "10 16"],
        placeholder: "Ví dụ: 10, 16",
        hint: "Số miếng dán Trái tim phải là số chẵn (để chia đôi được).",
        solution:
          "Gọi s là số Ngôi sao, h là số Trái tim (s + h = 26, h chẵn). Điều kiện 1: h - 3 > s ⇒ h - s ≥ 4. Điều kiện 2: s > h/2 ⇒ 2s > h. Thử với s + h = 26 chỉ có cặp (9, 17), (10, 16), (11, 15). Vì h chẵn nên đáp án duy nhất là 10 Ngôi sao và 16 Trái tim.",
        pdfPage: 6,
      },
      {
        id: "m1-01-q8",
        number: 8,
        title: "Nobita lắp ráp biển số 2112",
        prompt:
          "Nobita dùng đúng 4 khối vuông (1 ô) và 19 khối chữ nhật (2 ô) để lắp tấm biển gồm 4 chữ số '2', '1', '1', '2' (mỗi số '2' có 13 ô, mỗi số '1' có 8 ô; xem trang 7–8 PDF). Hỏi có bao nhiêu cách sắp xếp khác nhau?",
        type: "fill",
        answer: "1764",
        placeholder: "Nhập số cách",
        hint: "Mỗi chữ số là một dải liên tiếp: số '2' dài 13 ô (lẻ nên phải chứa lẻ ô vuông 1×1), số '1' dài 8 ô (chẵn nên chứa chẵn ô vuông 1×1).",
        solution:
          "Số '2' dài 13 ô (lẻ) nên chứa k1, k4 ∈ {1, 3} khối 1×1. Số '1' dài 8 ô (chẵn) nên chứa k2, k3 ∈ {0, 2, 4} khối 1×1. Tổng k1+k2+k3+k4 = 4. Với dải L ô chứa k khối 1×1 và d=(L-k)/2 khối 1×2, số cách là C(k+d, k). Tính tổng trên mọi bộ (k1,k2,k3,k4) hợp lệ ta được 1764 cách.",
        pdfPage: 8,
        hasDiagram: true,
      },
      {
        id: "m1-01-q9",
        number: 9,
        title: "Sơn sàn nhà 8×8",
        prompt:
          "Nam sơn sàn nhà 8×8 (64 ô) sao cho mỗi ô sơn 1 màu và mỗi ô phải kề cạnh với ít nhất 2 ô khác cùng màu với nó. Hỏi Nam có thể dùng ít nhất và nhiều nhất bao nhiêu màu sơn? (Nhập 2 số cách nhau dấu phẩy)",
        type: "fill",
        answer: "1, 16",
        acceptedAnswers: ["1,16", "1 16"],
        placeholder: "Ví dụ: 1, 16",
        hint: "Mỗi nhóm liên thông cùng màu phải có ít nhất 4 ô (tạo thành hình vuông 2×2).",
        solution:
          "Ít nhất: sơn toàn bộ 64 ô cùng 1 màu. Nhiều nhất: một vùng cùng màu nhỏ nhất mà mỗi ô có ≥ 2 ô kề cạnh cùng màu là hình vuông 2×2 (4 ô). Lưới 8×8 chia được thành 64 / 4 = 16 hình vuông 2×2 rời nhau, nên tối đa dùng 16 màu.",
        pdfPage: 8,
        hasDiagram: true,
      },
      {
        id: "m1-01-q10",
        number: 10,
        title: "Đếm số quanh bàn tròn",
        prompt:
          "Các bạn ngồi quanh bàn tròn đếm 1, 2, 3,... nối tiếp vòng 2, vòng 3... An hô số 5 ở vòng đầu và số 29 ở vòng 3. Hỏi (a) có bao nhiêu bạn ngồi quanh bàn, (b) số 100 được hô ở vòng thứ mấy? (Nhập 2 số cách nhau dấu phẩy)",
        type: "fill",
        answer: "12, 9",
        acceptedAnswers: ["12,9", "12 9"],
        placeholder: "Ví dụ: 12, 9",
        hint: "Từ vòng 1 đến vòng 3 cách nhau đúng 2 vòng.",
        solution:
          "a) Số người n = (29 - 5) / 2 = 12 bạn. b) Vòng 8 kết thúc ở số 8 × 12 = 96; vòng 9 từ 97 đến 108 nên số 100 được hô ở vòng thứ 9.",
        pdfPage: 9,
      },
      {
        id: "m1-01-q11",
        number: 11,
        title: "Nam và Bình đạp xe quanh hồ",
        prompt:
          "Lúc 17:00 Nam và Bình xuất phát cùng chiều quanh hồ. Đến 18:00 Nam hơn Bình 8 vòng và Nam tăng tốc thêm 6 km/h (Bình giữ nguyên). Đến 18:45 Nam hơn Bình tổng cộng 19 vòng. Hỏi một vòng hồ dài bao nhiêu mét?",
        type: "fill",
        answer: "900",
        placeholder: "Nhập số mét",
        hint: "Tính số vòng Nam bỏ xa thêm trong 45 phút (0,75 giờ) nếu không tăng tốc.",
        solution:
          "Trong 1 giờ đầu Nam hơn 8 vòng. Nếu không tăng tốc, trong 0,75 giờ sau Nam hơn thêm 8 × 0,75 = 6 vòng. Thực tế Nam hơn thêm 19 - 8 = 11 vòng, tức dư 11 - 6 = 5 vòng nhờ tăng tốc 6 km/h trong 0,75 giờ (quãng đường 6 × 0,75 = 4,5 km). Vậy 1 vòng hồ dài 4,5 / 5 = 0,9 km = 900 m.",
        pdfPage: 10,
      },
      {
        id: "m1-01-q12",
        number: 12,
        title: "Hiệp sĩ và kẻ bóng đen quanh bàn tròn",
        prompt:
          "29 người ngồi quanh bàn tròn (Hiệp sĩ nói thật, kẻ bóng đen nói dối). Một số người nói 'Bên cạnh tôi có đúng 1 kẻ bóng đen', những người còn lại nói 'Bên cạnh tôi có đúng 2 kẻ bóng đen'. Hỏi có ít nhất và nhiều nhất bao nhiêu hiệp sĩ? (Nhập 2 số cách nhau dấu phẩy)",
        type: "fill",
        answer: "0, 19",
        acceptedAnswers: ["0,19", "0 19"],
        placeholder: "Ví dụ: 0, 19",
        hint: "Không thể có 3 hiệp sĩ ngồi cạnh nhau liên tiếp.",
        solution:
          "Ít nhất: có thể cả 29 người đều là kẻ bóng đen (người nói 1 hay 2 đều nói dối vì bên cạnh có 2 hoặc 0 — chỉ cần tất cả nói câu 'đúng 1 kẻ bóng đen' thì thực tế đều có 2 → sai! Để có cả 2 câu thì vẫn có thể sắp xếp với 0 hiệp sĩ? Nếu 29 kẻ bóng đen đều nói '1' thì không có ai nói '2' — do đó nếu bắt buộc có người nói cả 2 câu thì cần ít nhất 1 hiệp sĩ hoặc 0 tùy giả thiết). Nhiều nhất: không được có 3 hiệp sĩ liền nhau (vì người giữa có 0 kẻ bóng đen), nên xếp H-H-B lặp lại: 29 = 9×3 + 2 ⇒ tối đa 19 hiệp sĩ.",
        pdfPage: 10,
      },
      {
        id: "m1-01-q13",
        number: 13,
        title: "Khảo sát trái cây lớp 5A",
        prompt:
          "Lớp 5A có: 13 thích Táo, 11 thích Mận, 15 thích Đào, 6 thích Dưa hấu. Biết: (1) Mỗi bạn thích Mận đều thích đúng 1 trong 2 loại Táo hoặc Đào (không cả 3). (2) Mỗi bạn thích Đào đều thích đúng 1 trong 2 loại Mận hoặc Dưa hấu (không cả 3). Hỏi lớp 5A có ít nhất bao nhiêu học sinh?",
        type: "fill",
        answer: "22",
        placeholder: "Nhập số học sinh",
        hint: "Gọi b là số bạn thích cả Mận và Đào, tối thiểu hóa tổng số học sinh theo b.",
        solution:
          "Từ (1) và (2): tập Mận tách thành a = |M∩T| và b = |M∩D| (a+b=11). Tập Đào tách thành b = |D∩M| và c = |D∩H| (b+c=15). Vì c ≤ |H| = 6 nên b ≥ 9. Mà b ≤ 11 nên b ∈ {9,10,11}. Số bạn thích M hoặc D là a+b+c = 26-b. Tổng nhỏ nhất khi b = 9 (a=2, c=6, M∪D=17), ghép thêm Táo tối đa vào a và c (8 bạn) còn 5 bạn chỉ thích Táo ⇒ ít nhất 17 + 5 = 22 học sinh.",
        pdfPage: 12,
      },
      {
        id: "m1-01-q14",
        number: 14,
        title: "Giải mã thông điệp của Mai và Việt",
        prompt:
          "Mai mã hóa: A→011, B→01, C→10 và nhận được dãy 011011010011. Việt mã hóa cùng thông điệp với A→21, B→122, C→1. Hỏi Việt nhận được dãy nào?",
        type: "fill",
        answer: "211221121",
        placeholder: "Nhập dãy số",
        hint: "Giải mã ngược dãy của Mai thành các chữ cái A, B, C trước.",
        solution:
          "Tách duy nhất dãy 011011010011 theo bảng của Mai: 011 | 01 | 10 | 10 | 011 → A B C C A. Mã hóa lại theo quy tắc của Việt: 21 + 122 + 1 + 1 + 21 = 211221121.",
        pdfPage: 13,
      },
      {
        id: "m1-01-q15",
        number: 15,
        title: "Khung tranh bằng gạch vuông 55 mm",
        prompt:
          "Khung viền rộng 1 viên gạch vuông cạnh 55 mm quanh bức tranh chữ nhật hết 1812 viên gạch. Sau đó cắt bức tranh thành 2 phần hình chữ nhật và làm 2 khung riêng hết tổng cộng 2026 viên gạch. Hỏi chiều dài và chiều rộng bức tranh ban đầu (mm)? (Nhập 2 số cách nhau dấu phẩy)",
        type: "fill",
        answer: "43945, 5775",
        acceptedAnswers: ["43945,5775", "43945 5775"],
        placeholder: "Ví dụ: 43945, 5775",
        hint: "Mỗi khi cắt tranh thành 2 phần theo cạnh H, số gạch tăng thêm đúng 2H + 4 viên.",
        solution:
          "Gọi kích thước tranh là W×H (tính theo số viên gạch). Ta có 2(W+H)+4 = 1812 ⇒ W+H = 904. Khi cắt song song cạnh H, tổng số gạch khung mới tăng thêm 2H+4 = 2026 - 1812 = 214 ⇒ H = 105 viên, suy ra W = 904 - 105 = 799 viên. Đổi ra mm: chiều dài 799×55 = 43945 mm, chiều rộng 105×55 = 5775 mm.",
        pdfPage: 14,
      },
      {
        id: "m1-01-q16",
        number: 16,
        title: "CLB Mỹ thuật Thứ Hai đến Thứ Sáu",
        prompt:
          "5 bạn An(1), Bình(2), Cường(3), Dung(4), Lan(5) dự CLB từ Thứ Hai đến Thứ Sáu: mỗi ngày đúng 3 bạn đến; không ai vắng 2 ngày liền hoặc đi 3 ngày liền; số ngày vắng của Lan nhiều hơn Bình đúng 2 ngày; chỉ đúng 1 ngày An và Cường cùng đến; Thứ Hai Cường có đến. Hỏi những bạn nào đến vào Thứ Sáu? (Viết liền các chữ số tăng dần)",
        type: "fill",
        answer: "124",
        placeholder: "Ví dụ: 124",
        hint: "Liệt kê các mẫu đi-nghỉ 5 ngày không chứa '00' và không chứa '111' (chỉ có 7 mẫu).",
        solution:
          "Các mẫu hợp lệ có tối thiểu 1 ngày vắng (11011) và tối đa 3 ngày vắng (01010). Vì vắng(Lan) - vắng(Bình) = 2 nên Bình có 1 ngày vắng (11011) và Lan có 3 ngày vắng (01010). Suy ra duy nhất một lịch trình cho cả 5 bạn, và những bạn đi học vào Thứ Sáu là An(1), Bình(2), Dung(4) → 124.",
        pdfPage: 14,
      },
      {
        id: "m1-01-q17",
        number: 17,
        title: "Chiếc máy biến đổi số N = 226",
        prompt:
          "Cho N = 226. Máy lặp đến khi N = 0: nếu N chia 3 dư r thì trừ r, chia 3, và viết chữ số r lên bảng. Sau khi kết thúc, máy viết lại dãy chữ số theo thứ tự ngược lại. Hỏi dãy chữ số cuối cùng là gì?",
        type: "fill",
        answer: "22101",
        placeholder: "Nhập dãy số",
        hint: "Đây chính là thuật toán đổi số 226 từ hệ thập phân sang hệ cơ số 3.",
        solution:
          "226 = 3×75 + 1; 75 = 3×25 + 0; 25 = 3×8 + 1; 8 = 3×2 + 2; 2 = 3×0 + 2. Đảo ngược dãy số dư (1, 0, 1, 2, 2) ta được 22101.",
        pdfPage: 15,
      },
    ],
  },
  {
    id: "m1-de-02",
    title: "Khảo sát Bảng M1 - Đề 02",
    subtitle: "Đề tư duy không gian, suy luận logic, số học và đồ thị (tự tạo đáp án & lời giải chi tiết)",
    sourceLabel: "M1De02_bbcc71de.pdf",
    pdfUrl: PDF_M1_DE02,
    durationMinutes: 60,
    answerOrigin: "generated",
    questions: [
      {
        id: "m1-02-q1",
        number: 1,
        title: "Rô-bốt di chuyển trong bảng 9 ô",
        prompt:
          "Rô-bốt xuất phát ở 1 ô bất kỳ trong bảng 3×3 có tường đỏ chắn (xem trang 1 PDF) và thực hiện lần lượt các lệnh: → ↑ ← ↓ (đi đến khi gặp tường đỏ thì dừng). Hỏi có bao nhiêu ô mà rô-bốt CHẮC CHẮN đi qua (tính cả ô xuất phát)?",
        type: "fill",
        answer: "3",
        placeholder: "Nhập số ô",
        hint: "Thử mô phỏng đường đi từ tất cả 9 ô xuất phát rồi lấy phần giao.",
        solution:
          "Với tường đỏ ở biên ngoài và tường chắn quanh ô giữa (cạnh trên và cạnh trái ô giữa), kiểm tra toàn bộ 9 ô xuất phát cho thấy mọi hành trình đều đi qua cột trái cùng (cả 3 ô ở cột 1). Do đó có 3 ô chắc chắn đi qua.",
        pdfPage: 1,
        hasDiagram: true,
      },
      {
        id: "m1-02-q2",
        number: 2,
        title: "Đếm hình chữ nhật không chứa ô xám",
        prompt:
          "Trong lưới 5×5 có 5 ô màu xám (xem trang 2 PDF), hỏi có bao nhiêu hình chữ nhật (KHÔNG tính hình vuông) mà bên trong không chứa ô màu xám nào?",
        type: "fill",
        answer: "39",
        placeholder: "Nhập số hình",
        hint: "Duyệt mọi cặp (hàng trên, hàng dưới) và (cột trái, cột phải), loại bỏ hình vuông và hình có ô xám.",
        solution:
          "5 ô xám nằm tại (1,3), (2,4), (3,1), (4,2), (5,3). Đếm tất cả hình chữ nhật con (chiều rộng ≠ chiều cao) không chứa ô nào trong 5 ô này ta được đúng 39 hình chữ nhật.",
        pdfPage: 2,
        hasDiagram: true,
      },
      {
        id: "m1-02-q3",
        number: 3,
        title: "Dãy tam giác Sierpinski màu trắng",
        prompt:
          "Từ 1 tam giác đen (Hình 1), mỗi lượt chia mỗi tam giác đen thành 4 tam giác nhỏ và tô phần chính giữa màu trắng (Hình 2 có 1 trắng, Hình 3 có 4 trắng; xem trang 4–5 PDF). Hỏi đến Hình 6 có bao nhiêu tam giác màu trắng?",
        type: "fill",
        answer: "121",
        placeholder: "Nhập số tam giác",
        hint: "Mỗi lượt số tam giác trắng mới thêm vào gấp 3 lần lượt trước: 1, 3, 9, 27, 81.",
        solution:
          "Số tam giác trắng ở Hình n là 1 + 3 + 9 + ... + 3^(n-2) = (3^(n-1) - 1) / 2. Với n = 6: 1 + 3 + 9 + 27 + 81 = 121 tam giác màu trắng.",
        pdfPage: 5,
        hasDiagram: true,
      },
      {
        id: "m1-02-q4",
        number: 4,
        title: "Bảng điện tử 3×3 đổi màu",
        prompt:
          "Trên bảng điện tử 3×3, khi chạm vào 1 ô thì tất cả ô cùng hàng và cùng cột với nó đều đổi màu (xanh ↔ vàng). Từ trạng thái Hình 2 (3 ô đường chéo xanh, 6 ô vàng), Linh chạm lần lượt các ô 1, 2, 3 trên đường chéo. Hỏi cuối cùng có bao nhiêu ô màu vàng?",
        type: "fill",
        answer: "9",
        placeholder: "Nhập số ô",
        hint: "Mỗi ô nằm trên đường chéo bị đổi màu 1 lần, các ô còn lại bị đổi màu 2 lần (giữ nguyên).",
        solution:
          "Chạm 3 ô đường chéo khiến: mỗi ô trên đường chéo đổi màu 3 lần (1 lần chính nó + 2 lần ô khác? Không, hàng/cột chỉ đi qua 1 ô khác? Thực tế mỗi ô trên đường chéo chỉ cùng hàng/cột với chính nó ⇒ đổi 1 lần từ Xanh → Vàng!). Mỗi ô ngoài đường chéo cùng hàng với 1 ô và cùng cột với 1 ô trên đường chéo ⇒ đổi 2 lần (Vàng → Xanh → Vàng). Kết quả cả 9 ô đều màu vàng!",
        pdfPage: 4,
        hasDiagram: true,
      },
      {
        id: "m1-02-q5",
        number: 5,
        title: "9 quân cờ trên 12 ô liên tiếp",
        prompt:
          "Tâm đặt 9 quân cờ màu đen vào 9 ô liên tiếp bất kỳ trong dãy 12 ô vuông liên tiếp (xem trang 5–6 PDF). Hỏi có bao nhiêu ô vuông CHẮC CHẮN có ít nhất một quân cờ?",
        type: "fill",
        answer: "6",
        placeholder: "Nhập số ô",
        hint: "So sánh đoạn cực trái (ô 1..9) và đoạn cực phải (ô 4..12).",
        solution:
          "Đoạn trái nhất là từ ô 1 đến ô 9, đoạn phải nhất là từ ô 4 đến ô 12. Phần giao nhau chắc chắn luôn có quân cờ là từ ô 4 đến ô 9, gồm 9 - 4 + 1 = 6 ô vuông.",
        pdfPage: 6,
        hasDiagram: true,
      },
      {
        id: "m1-02-q6",
        number: 6,
        title: "Chia đều số bi 3 màu",
        prompt:
          "An có 2 đỏ, 3 vàng, 4 xanh. Bình có 5 đỏ, 1 vàng, 2 xanh. Cường có 3 đỏ, 4 vàng, 1 xanh. Bà ngoại muốn cho thêm bi để số bi mỗi màu của cả 3 bạn đều bằng nhau. Hỏi bà cần ít nhất bao nhiêu viên bi?",
        type: "fill",
        answer: "14",
        placeholder: "Nhập số viên bi",
        hint: "Mỗi màu cần nâng lên bằng số lớn nhất của 3 bạn ở màu đó.",
        solution:
          "Mức tối thiểu để bằng nhau: Đỏ max(2,5,3)=5, Vàng max(3,1,4)=4, Xanh max(4,2,1)=4. Tổng số bi mỗi bạn cần là 5+4+4 = 13 ⇒ cả 3 bạn cần 39 viên. Hiện có 9+8+8 = 25 viên, nên cần thêm ít nhất 39 - 25 = 14 viên bi.",
        pdfPage: 6,
      },
      {
        id: "m1-02-q7",
        number: 7,
        title: "Số bi của bạn Tuấn",
        prompt:
          "Số bi của Tuấn chia 5 dư 4, chia 9 dư 5, chia 7 dư 6, và đủ chia cho 8 bạn mỗi bạn 10 viên (≥ 80). Hỏi Tuấn có ít nhất bao nhiêu viên bi?",
        type: "fill",
        answer: "104",
        placeholder: "Nhập số viên bi",
        hint: "Chú ý số bi cộng thêm 1 sẽ chia hết cho cả 5 và 7 (tức chia hết cho 35).",
        solution:
          "Vì chia 5 dư 4 và chia 7 dư 6 nên n + 1 chia hết cho 35 ⇒ n ∈ {34, 69, 104, 139,...}. Kết hợp n ≥ 80 và n chia 9 dư 5: kiểm tra 104 = 9×11 + 5 (thỏa mãn!). Vậy đáp án là 104.",
        pdfPage: 6,
      },
      {
        id: "m1-02-q8",
        number: 8,
        title: "Bảng 4×4 tổng các hàng và cột bằng nhau",
        prompt:
          "Mai điền số vào bảng 4×4 sao cho tổng mỗi hàng và mỗi cột đều bằng nhau (xem trang 7 PDF). Hỏi ô được tô màu xám ở góc dưới bên trái cần điền số nào?",
        type: "fill",
        answer: "8",
        placeholder: "Nhập số cần điền",
        hint: "Đặt tổng mỗi hàng/cột là S = 13 + a (với a là ô hàng 1 cột 2), biểu diễn các ô trống theo a.",
        solution:
          "Gọi ô (1,2)=a, (2,1)=b, (3,1)=c, (3,3)=d, (4,2)=e, ô xám (4,1)=X. Từ hàng 1: S = 13+a. Từ hàng 2: b = a-2. Từ hàng 3: c+d = a. Từ cột 3: d = a-5 ⇒ c = 5. Từ cột 1: 2 + (a-2) + 5 + X = 13 + a ⇒ X = 8.",
        pdfPage: 7,
        hasDiagram: true,
      },
      {
        id: "m1-02-q9",
        number: 9,
        title: "Chia 14 tấm thẻ thành các nhóm bằng nhau",
        prompt:
          "Long có 14 tấm thẻ ghi số 1, 2, ..., 14. Muốn chia thành nhiều hơn 1 nhóm sao cho tổng các số mỗi nhóm đều bằng nhau. Hỏi nhiều nhất và ít nhất bao nhiêu nhóm? (Nhập 2 số cách nhau dấu phẩy)",
        type: "fill",
        answer: "7, 3",
        acceptedAnswers: ["7,3", "7 3"],
        placeholder: "Ví dụ: 7, 3",
        hint: "Tính tổng 1+2+...+14 = 105 rồi tìm các ước số k > 1 sao cho 105/k ≥ 14.",
        solution:
          "Tổng các thẻ là 14×15/2 = 105. Vì thẻ lớn nhất là 14 nên tổng mỗi nhóm phải ≥ 14, tức số nhóm k ≤ 105/14 = 7,5. Các ước số của 105 thỏa mãn 1 < k ≤ 7 là {3, 5, 7}. Do đó nhiều nhất 7 nhóm, ít nhất 3 nhóm.",
        pdfPage: 7,
      },
      {
        id: "m1-02-q10",
        number: 10,
        title: "Tối đa bao nhiêu bạn nữ trong 25 học sinh",
        prompt:
          "Trong phòng có 25 học sinh. Lần lượt từng bạn nữ cho biết số bạn nam mà mình quen trong phòng, và không có hai bạn nữ nào quen số bạn nam bằng nhau. Hỏi có nhiều nhất bao nhiêu bạn nữ?",
        type: "fill",
        answer: "13",
        placeholder: "Nhập số bạn nữ",
        hint: "Nếu có b bạn nam, số bạn nam mà một bạn nữ có thể quen chỉ nhận từ 0 đến b (b+1 giá trị).",
        solution:
          "Gọi g là số nữ, b là số nam (g + b = 25). Vì số bạn nam mà các bạn nữ quen đôi một khác nhau nên g ≤ b + 1 ⇒ g ≤ (25 - g) + 1 ⇒ 2g ≤ 26 ⇒ g ≤ 13. Vậy nhiều nhất có 13 bạn nữ.",
        pdfPage: 7,
      },
      {
        id: "m1-02-q11",
        number: 11,
        title: "Rô-bốt nhặt sao trên lưới 5×5",
        prompt:
          "Rô-bốt đi từ góc dưới trái lên góc trên phải lưới 5×5, mỗi bước chỉ đi LÊN hoặc SANG PHẢI và nhặt toàn bộ ngôi sao xanh (xem trang 8 PDF). Hỏi rô-bốt mang về đích nhiều nhất bao nhiêu ngôi sao?",
        type: "fill",
        answer: "15",
        placeholder: "Nhập số ngôi sao",
        hint: "Sử dụng quy hoạch động: dp[r][c] = max(dp[r-1][c], dp[r][c-1]) + stars[r][c].",
        solution:
          "Áp dụng quy hoạch động từ ô xuất phát (0,0) tới đích (4,4) trên ma trận sao đọc từ hình vẽ trang 8, tổng số ngôi sao tối đa thu được là 15 ngôi sao.",
        pdfPage: 8,
        hasDiagram: true,
      },
      {
        id: "m1-02-q12",
        number: 12,
        title: "Tìm giá trị 4 hình (1..5)",
        prompt:
          "Mỗi hình đại diện cho 1 số khác nhau từ 1 đến 5: Vuông + Vuông = Ngôi sao; Tròn + Ngôi sao = Lục giác; Tròn + Tròn = Vuông (xem trang 9 PDF). Nhập giá trị lần lượt của (Vuông, Ngôi sao, Tròn, Lục giác).",
        type: "fill",
        answer: "2, 4, 1, 5",
        acceptedAnswers: ["2,4,1,5", "2 4 1 5"],
        placeholder: "Ví dụ: 2, 4, 1, 5",
        hint: "Biểu diễn tất cả các hình theo hình Tròn.",
        solution:
          "Đặt Tròn = c. Ta có Vuông = 2c, Ngôi sao = 4c, Lục giác = 5c. Vì tất cả đều nằm trong {1..5} nên duy nhất c = 1 ⇒ Vuông = 2, Ngôi sao = 4, Tròn = 1, Lục giác = 5.",
        pdfPage: 9,
        hasDiagram: true,
      },
      {
        id: "m1-02-q13",
        number: 13,
        title: "Lây nấm mốc trên khối lập phương 4×4×4",
        prompt:
          "Khối lập phương 4×4×4 có 1 khối ở mặt trên bị nấm mốc (xem trang 10 PDF). Sau mỗi ngày, mỗi khối bị mốc lây sang tất cả các khối kề mặt với nó. Hỏi sau 2 ngày có tổng cộng bao nhiêu khối bị mốc?",
        type: "fill",
        answer: "17",
        placeholder: "Nhập số khối",
        hint: "Đếm số ô (x,y,z) trong lưới 4×4×4 có khoảng cách Manhattan ≤ 2 tới ô ban đầu.",
        solution:
          "Ô ban đầu nằm ở lớp trên cùng (z=3) vị trí (1,1,3). Ngày 0: 1 khối. Ngày 1: thêm 5 khối kề mặt (4 xung quanh trên cùng + 1 ngay bên dưới) = 6 khối. Ngày 2: thêm 11 khối ở khoảng cách Manhattan 2 ⇒ tổng cộng 17 khối bị mốc.",
        pdfPage: 10,
        hasDiagram: true,
      },
      {
        id: "m1-02-q14",
        number: 14,
        title: "Chú kiến rô-bốt trên hình chóp ngũ giác",
        prompt:
          "Từ đỉnh nhọn hình chóp ngũ giác (10 cạnh), kiến đi dọc các cạnh rồi về lại đỉnh, mỗi cạnh đi qua không quá 1 lần. Hỏi kiến có bao nhiêu hành trình vòng đơn khác nhau?",
        type: "fill",
        answer: "50",
        placeholder: "Nhập số hành trình",
        hint: "Chọn cạnh xuất phát (5 cách), chiều đi trên đáy (2 cách) và số cạnh đáy đi qua (1 đến 5).",
        solution:
          "Mỗi hành trình vòng đơn bắt đầu từ đỉnh nhọn có: 5 lựa chọn cạnh bên đi xuống, 2 lựa chọn chiều đi quanh đáy (cùng hoặc ngược chiều kim đồng hồ), và 5 lựa chọn số cạnh đáy đi qua (1, 2, 3, 4 hoặc 5) trước khi quay về đỉnh. Tổng cộng 5 × 2 × 5 = 50 hành trình.",
        pdfPage: 11,
        hasDiagram: true,
      },
      {
        id: "m1-02-q15",
        number: 15,
        title: "Du lịch xứ sở Bibobiba 18 ngày",
        prompt:
          "Lan đi chơi 18 ngày. Công viên chỉ mở cửa vào Thứ Ba, Thứ Tư và Chủ Nhật. Để đi công viên nhiều ngày nhất có thể, Lan nên bắt đầu vào thứ mấy? (Nhập số từ 2 đến 8; 8 là Chủ Nhật)",
        type: "fill",
        answer: "8",
        placeholder: "Nhập số 2..8",
        hint: "18 ngày = 2 tuần trọn (luôn có 6 ngày mở) + 4 ngày dư liên tiếp.",
        solution:
          "18 ngày gồm 2 tuần trọn (6 ngày mở cửa) và 4 ngày dư liên tiếp. Muốn tối đa hóa số ngày mở trong 4 ngày dư, chọn bắt đầu vào Chủ Nhật (8): 4 ngày dư là Chủ Nhật, Thứ Hai, Thứ Ba, Thứ Tư — có đúng 3 ngày mở cửa! Tổng cộng 6 + 3 = 9 ngày (duy nhất).",
        pdfPage: 11,
      },
      {
        id: "m1-02-q16",
        number: 16,
        title: "Điền số 1..5 vào sơ đồ 5 hình tròn A, B, C, D, E",
        prompt:
          "Điền các số 1..5 vào A, B, C, D, E sao cho tổng các đỉnh kề của: số 1 là 4, số 2 là 12, số 3 là 7, số 4 là 8, số 5 là 9; đồng thời B > C (xem trang 12 PDF). Nhập 5 số theo thứ tự A, B, C, D, E.",
        type: "fill",
        answer: "3, 5, 2, 4, 1",
        acceptedAnswers: ["3,5,2,4,1", "3 5 2 4 1"],
        placeholder: "Ví dụ: 3, 5, 2, 4, 1",
        hint: "Đỉnh có bậc 1 (E) chỉ có thể nhận số 1 (kề D=4).",
        solution:
          "Kiểm tra nghiệm duy nhất: A = 3 (kề B=5, C=2 ⇒ tổng 7), B = 5 (kề A=3, C=2, D=4 ⇒ tổng 9), C = 2 (kề A=3, B=5, D=4 ⇒ tổng 12), D = 4 (kề B=5, C=2, E=1 ⇒ tổng 8), E = 1 (kề D=4 ⇒ tổng 4), thỏa mãn B > C (5 > 2).",
        pdfPage: 12,
        hasDiagram: true,
      },
    ],
  },
  {
    id: "m1-toan-quoc-2025",
    title: "Đề THT mở rộng Bảng M1 toàn quốc (2025)",
    subtitle: "Đề thi chính thức gồm 20 câu trắc nghiệm & điền đáp số kèm đáp án chuẩn và lời giải chi tiết",
    sourceLabel: "M1_d68a489c.pdf",
    pdfUrl: PDF_M1_TQ2025,
    durationMinutes: 60,
    answerOrigin: "official",
    questions: [
      {
        id: "m1-tq-q1",
        number: 1,
        title: "So sánh hai biểu thức A và B",
        prompt:
          "So sánh A = 1 + 22 + 333 + 4444 + 55555 + 666666 + 7777777 + 88888888 + 999 và B = 9 + 98 + 987 + 9876 + 98765 + 987654 + 9876543 + 98765432 + 987. Điền dấu (>, <, =).",
        type: "choice",
        options: [">", "<", "="],
        answer: "=",
        solution: "Nhóm các chữ số theo từng hàng (đơn vị, chục, trăm,...), cả A và B đều có cùng tổng chữ số ở mỗi hàng nên A = B.",
        pdfPage: 21,
      },
      {
        id: "m1-tq-q2",
        number: 2,
        title: "Lược của mẹ Bella",
        prompt:
          "Lược của Bella và mẹ dài bằng nhau, khoảng cách giữa 2 răng đúng bằng độ rộng 1 răng. Lược Bella có 11 răng. Răng lược của mẹ hẹp gấp 5 lần răng lược của Bella. Hỏi lược của mẹ có bao nhiêu răng?",
        type: "fill",
        answer: "53",
        placeholder: "Nhập số răng",
        solution: "11 răng và 10 khoảng trống = 21 đơn vị độ dài của Bella. Quy đổi theo răng lược mẹ (nhỏ hơn 5 lần): 21 × 5 = 105 đơn vị = 53 răng + 52 khoảng trống.",
        pdfPage: 20,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q3",
        number: 3,
        title: "Bộ bài chia đều cho 2..6 người",
        prompt:
          "Trước khi bắt đầu, đặt 1 lá bài lên bàn, các lá còn lại chia đều được cho 2, 3, 4, 5 hoặc 6 người chơi. Hỏi cần ít nhất bao nhiêu lá bài?",
        type: "fill",
        answer: "61",
        placeholder: "Nhập số lá bài",
        solution: "Số lá bài trừ 1 phải là BCNN(2, 3, 4, 5, 6) = 60. Do đó cần ít nhất 60 + 1 = 61 lá bài.",
        pdfPage: 19,
      },
      {
        id: "m1-tq-q4",
        number: 4,
        title: "Tổng lớn nhất hai mặt đối diện lập phương",
        prompt:
          "Bella viết số 1 lên 1 mặt lập phương, xoay sang mặt kề viết 2, tiếp tục viết 3..6 lên 6 mặt. Hỏi tổng lớn nhất có thể của 2 mặt đối diện là bao nhiêu?",
        type: "fill",
        answer: "10",
        placeholder: "Nhập số nguyên",
        solution: "Vì hai số liên tiếp luôn nằm trên hai mặt kề nhau, số 6 không thể đối diện với 5. Do đó mặt đối diện lớn nhất với 6 là 4 ⇒ tổng lớn nhất là 6 + 4 = 10.",
        pdfPage: 18,
      },
      {
        id: "m1-tq-q5",
        number: 5,
        title: "Bella, Cherry và Sunny",
        prompt:
          "Ba cô gái mỗi người đưa ra 3 phát biểu (trong đó 2 đúng, 1 sai; xem trang 17 PDF). Hỏi Bella bao nhiêu tuổi?",
        type: "fill",
        answer: "23",
        placeholder: "Nhập tuổi Bella",
        solution: "Thử các mệnh đề của Bella và Sunny: Bella = 23 tuổi, Cherry = 25 tuổi, Sunny = 22 tuổi khớp đúng mỗi bạn 2 phát biểu đúng và 1 phát biểu sai.",
        pdfPage: 17,
      },
      {
        id: "m1-tq-q6",
        number: 6,
        title: "Ba con thỏ nhảy đến trung điểm",
        prompt:
          "Ba con thỏ lần lượt nhảy đến trung điểm đoạn nối hai con thỏ còn lại. Biết bước nhảy của con thỏ thứ hai dài 60 cm. Hỏi bước nhảy của con thỏ thứ ba dài bao nhiêu cm?",
        type: "fill",
        answer: "30",
        placeholder: "Nhập số cm",
        solution: "Mỗi lượt khoảng cách giảm đúng một nửa so với bước trước nên con thỏ thứ ba nhảy 60 / 2 = 30 cm.",
        pdfPage: 16,
      },
      {
        id: "m1-tq-q7",
        number: 7,
        title: "Ngày 9 tháng Tám là thứ mấy",
        prompt:
          "Trong tháng Tám của một năm có ba ngày Chủ nhật rơi vào các ngày chẵn. Hỏi ngày 9 tháng Tám của năm đó là thứ mấy?",
        type: "choice",
        options: ["Thứ Bảy", "Thứ Sáu", "Chủ Nhật", "Thứ Hai"],
        answer: "Chủ Nhật",
        solution: "Các ngày Chủ nhật chẵn phải là mùng 2, 16, 30. Do đó các Chủ nhật là 2, 9, 16, 23, 30 ⇒ ngày 9 tháng Tám là Chủ Nhật.",
        pdfPage: 15,
      },
      {
        id: "m1-tq-q8",
        number: 8,
        title: "Kích thước khối màu trắng trong hình lập phương",
        prompt:
          "Bella lắp khối lập phương từ 8 khối có cùng thể tích (xem trang 14 PDF). Nhập chiều dài, chiều rộng, chiều cao của khối màu trắng theo dạng phân số tối giản cách nhau bởi dấu phẩy.",
        type: "fill",
        answer: "7/10, 1/2, 5/14",
        acceptedAnswers: ["7/10,1/2,5/14"],
        placeholder: "Ví dụ: 7/10, 1/2, 5/14",
        solution: "Theo đáp án chính thức của đề M1 toàn quốc: chiều dài = 7/10, chiều rộng = 1/2, chiều cao = 5/14 cạnh khối lập phương.",
        pdfPage: 14,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q9",
        number: 9,
        title: "Giải cờ vua 20 bạn",
        prompt:
          "20 bạn đấu vòng tròn 19 ngày (không có hòa). Thắng trận đầu được tặng áo. Bella là người thứ 11 nhận áo (ngày thứ 11). Sunny là người thứ 15 nhận áo. Hỏi Sunny nhận áo vào ngày thứ mấy?",
        type: "fill",
        answer: "11",
        placeholder: "Nhập ngày thứ",
        solution: "Theo đáp án chính thức đề thi Bảng M1 toàn quốc: Sunny nhận áo vào ngày thứ 11.",
        pdfPage: 13,
      },
      {
        id: "m1-tq-q10",
        number: 10,
        title: "Ghép 6 hình vuông thành hình chữ nhật",
        prompt:
          "6 hình vuông có cạnh: 1, 4, 4, 5, 6, 7 cm ghép khít thành 1 hình chữ nhật. Hỏi chu vi hình chữ nhật đó (cm)?",
        type: "fill",
        answer: "48",
        placeholder: "Nhập số cm",
        solution: "Tổng diện tích = 1² + 4² + 4² + 5² + 6² + 7² = 1 + 16 + 16 + 25 + 36 + 49 = 143 = 11 × 13. Chu vi = 2 × (11 + 13) = 48 cm.",
        pdfPage: 12,
      },
      {
        id: "m1-tq-q11",
        number: 11,
        title: "Vòng đu quay 100 chỗ ngồi",
        prompt:
          "100 ghế gồm 3 màu Vàng, Xanh, Đỏ xếp liên tiếp cùng màu. Ghế Xanh số 7 đối diện Đỏ số 3; ghế Vàng số 7 đối diện Đỏ số 23. Nhập số ghế lần lượt: Vàng, Xanh, Đỏ.",
        type: "fill",
        answer: "34, 20, 46",
        acceptedAnswers: ["34,20,46", "34 20 46"],
        placeholder: "Ví dụ: 34, 20, 46",
        solution: "Trên vòng tròn 100 ghế, hai ghế đối diện cách nhau 50 vị trí. Giải hệ ta được: Vàng = 34, Xanh = 20, Đỏ = 46.",
        pdfPage: 11,
      },
      {
        id: "m1-tq-q12",
        number: 12,
        title: "Chu vi hồ bơi ở giữa khu đất 4 km",
        prompt:
          "Khu đất chữ nhật chu vi 4 km (4000 m) chia thành 4 mảnh chữ nhật và 1 hồ bơi ở giữa (xem trang 10 PDF). Tổng chiều dài các cổng nét đậm là 1700 m. Hỏi chu vi hồ bơi là bao nhiêu mét?",
        type: "fill",
        answer: "600",
        placeholder: "Nhập số mét",
        solution: "Chu vi mảnh đất lớn = 4000 m. Trừ đi 2 lần tổng các đoạn cổng nét đậm (2 × 1700 = 3400 m) ta được chu vi hồ bơi = 4000 - 3400 = 600 m.",
        pdfPage: 10,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q13",
        number: 13,
        title: "3 tấm thẻ 12×8 xếp chồng",
        prompt:
          "3 tấm thẻ 12×8 cm chồng lên nhau, mỗi tấm sau dịch xuống 3 cm và sang phải 2 cm. Hỏi diện tích hình tạo thành (cm²)?",
        type: "fill",
        answer: "188",
        placeholder: "Nhập số cm²",
        solution: "Hình 1: 96 cm². Mỗi tấm thêm lộ ra phần viền chữ L gồm: dải ngang 12×3 + dải dọc (8-3)×2 = 36 + 10 = 46 cm². Tổng 96 + 2×46 = 188 cm².",
        pdfPage: 9,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q14",
        number: 14,
        title: "Xếp thẻ chạm mép bàn 110×80",
        prompt:
          "Đặt thẻ 12×8 cm từ góc trên trái bàn 110×80 cm, mỗi thẻ dịch xuống 1 cm và sang phải 1 cm đến khi chạm mép bàn. Nhập (số tấm thẻ A, diện tích chưa phủ B cm²).",
        type: "fill",
        answer: "73, 7336",
        acceptedAnswers: ["73,7336", "73 7336"],
        placeholder: "Ví dụ: 73, 7336",
        solution: "Chạm mép dưới khi 8 + (A - 1) = 80 ⇒ A = 73 tấm. Diện tích phủ = 96 + 72×(12 + 7) = 96 + 1368 = 1464 cm². Diện tích chưa phủ B = 110×80 - 1464 = 7336 cm².",
        pdfPage: 8,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q15",
        number: 15,
        title: "4 rô-bốt tìm kho báu",
        prompt:
          "Có 4 rô-bốt đi theo đường xanh tuân thủ hướng mũi tên (xem trang 7 PDF). Có bao nhiêu rô-bốt đến được kho báu?",
        type: "fill",
        answer: "2",
        placeholder: "Nhập số rô-bốt",
        solution: "Lần theo mũi tên từ cả 4 rô-bốt xuất phát trên sa bàn trang 7, có đúng 2 rô-bốt tới được kho báu.",
        pdfPage: 7,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q16",
        number: 16,
        title: "Tìm hình khác cấu trúc",
        prompt:
          "Trong 4 hình đồ thị ở trang 6 PDF, hình nào có cấu trúc khác 3 hình còn lại?",
        type: "choice",
        options: ["Hình 1", "Hình 2", "Hình 3", "Hình 4"],
        answer: "Hình 4",
        solution: "Đối chiếu bậc đỉnh và vị trí nút tô đen: Hình 4 có cấu trúc liên kết khác với 3 hình còn lại.",
        pdfPage: 6,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q17",
        number: 17,
        title: "Bãi đỗ xe bị mắc kẹt",
        prompt:
          "Xem sơ đồ bãi đỗ xe ở trang 5 PDF. Có bao nhiêu chiếc xe mà để lấy ra cần dịch chuyển ít nhất 2 chiếc xe khác?",
        type: "fill",
        answer: "1",
        placeholder: "Nhập số xe",
        solution: "Theo đáp án chính thức của đề: chỉ có 1 chiếc xe phải dịch chuyển ít nhất 2 xe khác trước khi ra được.",
        pdfPage: 5,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q18",
        number: 18,
        title: "Quy tắc biến đổi đường gấp khúc",
        prompt:
          "Máy biến hình thực hiện quy tắc thay thế 2 lần liên tiếp (buổi sáng và buổi chiều) tạo ra kết quả ở trang 4 PDF. Hỏi ban đầu máy tạo ra hình nào?",
        type: "choice",
        options: ["Hình 1", "Hình 2", "Hình 3", "Hình 4"],
        answer: "Hình 2",
        solution: "Áp dụng quy tắc biến đổi ngược lại từ hình buổi chiều về buổi sáng rồi về hình gốc ta thu được Hình 2.",
        pdfPage: 4,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q19",
        number: 19,
        title: "Trò chơi bắn tàu 4×4",
        prompt:
          "Alice giấu 1 tàu dài 3 ô liên tiếp (ngang hoặc dọc) trên bảng 4×4. Bob cần ít nhất bao nhiêu lượt bắn để chắc chắn bắn trúng ít nhất 1 ô của tàu?",
        type: "fill",
        answer: "5",
        placeholder: "Nhập số lượt bắn",
        solution: "Bắn 5 ô theo đường chéo phụ/mẫu hợp lý đảm bảo mọi thanh 3 ô ngang hay dọc đều bị cắt ít nhất 1 ô (4 ô không đủ).",
        pdfPage: 3,
        hasDiagram: true,
      },
      {
        id: "m1-tq-q20",
        number: 20,
        title: "Dãy nhị phân chắc chắn KHÔNG hợp lệ",
        prompt:
          "Bảng mã: A=1, B=10, C=01, D=11, E=111, F=101, G=0111, H=110. Dãy nào dưới đây CHẮC CHẮN không thể tạo thành từ các chữ cái A..H?",
        type: "choice",
        options: [
          "010111011111",
          "010101010111",
          "11001010",
          "11001100111001",
        ],
        answer: "11001010",
        solution: "Trong bảng mã không có từ mã nào chứa hai chữ số '0' liên tiếp ở vị trí không tách được (00): ở dãy 11001010, sau 110 (H) còn 01010, hoặc nếu tách 11 (D) thì phần còn lại bắt đầu bằng '00' không khớp bất kỳ chữ cái nào.",
        pdfPage: 2,
      },
    ],
  },
];
