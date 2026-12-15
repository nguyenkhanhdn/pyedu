import { AlgorithmProblem } from "../../types";

/**
 * Đề thi Bảng A - Nhóm 2: Trung bình (26 bài, sắp xếp từ dễ đến khó).
 */
export const BANG_A_MEDIUM_PROBLEMS: AlgorithmProblem[] = [
  {
    id: "ba-25",
    title: "Số may mắn",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2022", "Vòng lặp", "Toán học"],
    points: 45,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 KV Miền Nam - Bài 3",
    problemStatement: "Một số nguyên dương được gọi là số may mắn nếu nó không chia hết cho 5 và không chia 5 dư 3. Hãy tính tổng các số may mắn nhỏ hơn N.",
    inputFormat: "Một số nguyên dương N (1 ≤ N ≤ 10^9).",
    outputFormat: "Tổng các số may mắn nhỏ hơn N.",
    constraints: "1 ≤ N ≤ 10^9",
    sampleCases: [
      { input: "15", output: "66", explanation: "Các số < 15 không chia hết 5 và %5!=3: 1,2,4,6,7,9,11,12,14. Tổng = 66." }
    ],
    starterCode: "n = int(input())\n# TODO: Tính tổng số may mắn < n (dùng công thức O(1))\n",
    hints: ["Tổng tất cả số từ 1 đến N-1 là `M*(M+1)//2` với `M = N-1`. Trừ đi tổng các số ≡ 0 (mod 5) và ≡ 3 (mod 5)."],
    solutionExplanation: "Dùng công thức cấp số cộng O(1) để tính tổng [1..N-1] trừ tổng các số có dạng `5k` và `5k+3`.",
    sampleSolution: "n = int(input().strip())\nm = n - 1\ntotal = m * (m + 1) // 2\nc0 = m // 5\ns0 = 5 * c0 * (c0 + 1) // 2\nif m >= 3:\n    c3 = (m - 3) // 5 + 1\n    s3 = c3 * (3 + 3 + (c3 - 1) * 5) // 2\nelse:\n    s3 = 0\nprint(total - s0 - s3)",
    testCases: [
      { id: "ba25-t1", input: "15", expectedOutput: "66", isHidden: false },
      { id: "ba25-t2", input: "1", expectedOutput: "0", isHidden: true },
      { id: "ba25-t3", input: "10", expectedOutput: "29", isHidden: true },
      { id: "ba25-t4", input: "100000", expectedOutput: "2999990000", isHidden: true }
    ]
  },
  {
    id: "ba-26",
    title: "Tô màu bóng",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Bù trừ"],
    points: 45,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Có N quả bóng đánh số từ 1 đến N. Bạn tô màu đỏ các bóng chia hết cho a, tô màu xanh các bóng chia hết cho b. Hỏi có bao nhiêu quả bóng không được tô màu nào?",
    inputFormat: "3 số nguyên dương N, a, b (1 ≤ N, a, b ≤ 10^12).",
    outputFormat: "Số lượng bóng không được tô màu.",
    constraints: "1 ≤ N, a, b ≤ 10^12",
    sampleCases: [
      { input: "10\n2\n5", output: "4", explanation: "Các bóng không chia hết cho 2 và 5 là: 1, 3, 7, 9 → 4 quả." }
    ],
    starterCode: "import math, sys\nn, a, b = map(int, sys.stdin.read().split())\n# TODO: Dùng nguyên lý bù trừ\n",
    hints: ["Số bóng được tô = `N//a + N//b - N//lcm(a, b)`."],
    solutionExplanation: "Áp dụng nguyên lý bù trừ với `lcm(a, b) = a // gcd(a, b) * b`.",
    sampleSolution: "import math, sys\nn, a, b = map(int, sys.stdin.read().split())\nlcm = a // math.gcd(a, b) * b\ncolored = n // a + n // b - n // lcm\nprint(n - colored)",
    testCases: [
      { id: "ba26-t1", input: "10\n2\n5", expectedOutput: "4", isHidden: false },
      { id: "ba26-t2", input: "12\n2\n3", expectedOutput: "4", isHidden: true },
      { id: "ba26-t3", input: "1000000000000\n2\n3", expectedOutput: "333333333333", isHidden: true }
    ]
  },
  {
    id: "ba-27",
    title: "Đếm ngày (năm nhuận)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2025", "Năm nhuận"],
    points: 45,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG2",
    problemStatement: "Tính tổng số ngày từ năm `x` đến hết năm `y` (bao gồm cả năm x và năm y). Năm nhuận có 366 ngày, năm thường có 365 ngày. Năm nhuận là năm chia hết cho 400, hoặc chia hết cho 4 nhưng không chia hết cho 100.",
    inputFormat: "2 số nguyên dương x và y (1 ≤ x ≤ y < 10^12).",
    outputFormat: "Tổng số ngày từ năm x đến hết năm y.",
    constraints: "1 ≤ x ≤ y < 10^12",
    sampleCases: [
      { input: "2024\n2028", output: "1827", explanation: "Có 5 năm (2024, 2028 nhuận) → 5×365 + 2 = 1827." },
      { input: "2025\n2124", output: "36524", explanation: "100 năm nhưng 2100 không nhuận → 100×365 + 24 = 36524." }
    ],
    starterCode: "import sys\nx, y = map(int, sys.stdin.read().split())\n# TODO: Đếm số năm nhuận trong [x, y]\n",
    hints: ["Số năm nhuận từ 1 đến k là `k//4 - k//100 + k//400`."],
    solutionExplanation: "Đếm năm nhuận trong đoạn `[x, y]` bằng hàm tiền tố `leap(y) - leap(x - 1)`.",
    sampleSolution: "import sys\nx, y = map(int, sys.stdin.read().split())\ndef leap(k):\n    return k // 4 - k // 100 + k // 400\nprint((y - x + 1) * 365 + (leap(y) - leap(x - 1)))",
    testCases: [
      { id: "ba27-t1", input: "2024\n2028", expectedOutput: "1827", isHidden: false },
      { id: "ba27-t2", input: "2025\n2124", expectedOutput: "36524", isHidden: false },
      { id: "ba27-t3", input: "2000\n2000", expectedOutput: "366", isHidden: true },
      { id: "ba27-t4", input: "1900\n1900", expectedOutput: "365", isHidden: true }
    ]
  },
  {
    id: "ba-28",
    title: "Đếm ngày (tập luyện)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2025", "Chu kỳ tuần"],
    points: 45,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG3",
    problemStatement: "Các ngày trong tuần đánh số từ 1 (Thứ 2) đến 7 (Chủ nhật). Một vận động viên bắt đầu tập từ thứ `k`, tập liên tục trong `d` ngày. Mỗi tuần vận động viên nghỉ đúng vào thứ `m` và không tập. Hỏi vận động viên thực sự tập bao nhiêu ngày?",
    inputFormat: "3 số nguyên k, d, m (1 ≤ k, m ≤ 7, 1 ≤ d ≤ 10^15).",
    outputFormat: "Số ngày tập luyện thực tế.",
    constraints: "1 ≤ k, m ≤ 7; 1 ≤ d ≤ 10^15",
    sampleCases: [
      { input: "5\n10\n6", output: "8", explanation: "Trong 10 ngày bắt đầu từ thứ 5 có 2 ngày thứ 6 → tập 8 ngày." },
      { input: "7\n7\n6", output: "6", explanation: "Đủ 1 tuần có đúng 1 ngày thứ 6 → tập 6 ngày." }
    ],
    starterCode: "import sys\nk, d, m = map(int, sys.stdin.read().split())\n# TODO: Tính số ngày nghỉ trong d ngày\n",
    hints: ["Số ngày nghỉ = số tuần nguyên `d // 7` cộng thêm 1 nếu ngày thứ `m` rơi vào phần dư `d % 7` ngày."],
    solutionExplanation: "Khoảng cách từ thứ `k` đến thứ `m` là `dist = (m - k) % 7`. Số ngày nghỉ là `d // 7 + (1 if dist < d % 7 else 0)`.",
    sampleSolution: "import sys\nk, d, m = map(int, sys.stdin.read().split())\ndist = (m - k) % 7\nrest = d // 7 + (1 if dist < d % 7 else 0)\nprint(d - rest)",
    testCases: [
      { id: "ba28-t1", input: "5\n10\n6", expectedOutput: "8", isHidden: false },
      { id: "ba28-t2", input: "7\n7\n6", expectedOutput: "6", isHidden: false },
      { id: "ba28-t3", input: "1\n1\n1", expectedOutput: "0", isHidden: true },
      { id: "ba28-t4", input: "1\n14\n3", expectedOutput: "12", isHidden: true }
    ]
  },
  {
    id: "ba-29",
    title: "Đếm ô màu (hàng cột)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2025", "Lưới"],
    points: 45,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VCK",
    problemStatement: "Trên bảng ô vuông kích thước N×N, người ta tô màu toàn bộ hàng `a`, hàng `x`, cột `b` và cột `y`. Hỏi có tổng cộng bao nhiêu ô được tô màu?",
    inputFormat: "5 số nguyên N, a, b, x, y (1 ≤ a, b, x, y ≤ N ≤ 10^9).",
    outputFormat: "Số lượng ô được tô màu.",
    constraints: "1 ≤ a, b, x, y ≤ N ≤ 10^9",
    sampleCases: [
      { input: "7\n5\n2\n2\n5", output: "24", explanation: "2 hàng phân biệt (5, 2) và 2 cột phân biệt (2, 5): 2×7 + 2×7 - 2×2 = 24." }
    ],
    starterCode: "import sys\nn, a, b, x, y = map(int, sys.stdin.read().split())\n# TODO: Đếm số hàng, cột phân biệt rồi tính bù trừ\n",
    hints: ["Gọi `r = len({a, x})` là số hàng phân biệt và `c = len({b, y})` là số cột phân biệt. Số ô tô màu là `r * N + c * N - r * c`."],
    solutionExplanation: "Dùng tập hợp đếm số hàng khác nhau `r` và số cột khác nhau `c`, đáp án là `r*N + c*N - r*c`.",
    sampleSolution: "import sys\nn, a, b, x, y = map(int, sys.stdin.read().split())\nr = len({a, x})\nc = len({b, y})\nprint(r * n + c * n - r * c)",
    testCases: [
      { id: "ba29-t1", input: "7\n5\n2\n2\n5", expectedOutput: "24", isHidden: false },
      { id: "ba29-t2", input: "5\n1\n1\n1\n1", expectedOutput: "9", isHidden: true },
      { id: "ba29-t3", input: "10\n2\n3\n2\n5", expectedOutput: "28", isHidden: true }
    ]
  },
  {
    id: "ba-30",
    title: "Đếm ô (bàn cờ)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2025", "Bàn cờ"],
    points: 45,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG3",
    problemStatement: "Trên bàn cờ N×N tô màu xen kẽ đen - trắng, ô (1, 1) màu đen (tức ô (i, j) màu đen khi `i + j` chẵn). Cho hình chữ nhật con từ ô (x1, y1) đến (x2, y2). Hãy đếm số ô màu đen và số ô màu trắng trong hình chữ nhật đó.",
    inputFormat: "5 số nguyên N, x1, y1, x2, y2.",
    outputFormat: "Dòng 1: số ô đen.\nDòng 2: số ô trắng.",
    constraints: "1 ≤ x1 ≤ x2 ≤ N ≤ 10^9, 1 ≤ y1 ≤ y2 ≤ N ≤ 10^9",
    sampleCases: [
      { input: "7\n2\n3\n6\n5", output: "7\n8", explanation: "Hình chữ nhật 5×3 = 15 ô; góc (2,3) có 2+3=5 (lẻ→trắng) nên trắng nhiều hơn: 7 đen, 8 trắng." },
      { input: "5\n1\n1\n5\n5", output: "13\n12", explanation: "Bàn cờ 5×5 có 13 ô đen, 12 ô trắng." }
    ],
    starterCode: "import sys\nn, x1, y1, x2, y2 = map(int, sys.stdin.read().split())\n# TODO: Đếm ô đen và trắng\n",
    hints: ["Tổng số ô là `area = (x2-x1+1)*(y2-y1+1)`. Nếu diện tích chẵn thì đen = trắng = area//2. Nếu lẻ thì ô góc (x1, y1) quyết định màu nhiều hơn 1 ô."],
    solutionExplanation: "Dựa vào tính chẵn lẻ của diện tích và tổng tọa độ góc `(x1 + y1) % 2`.",
    sampleSolution: "import sys\nn, x1, y1, x2, y2 = map(int, sys.stdin.read().split())\narea = (x2 - x1 + 1) * (y2 - y1 + 1)\nif area % 2 == 0:\n    print(area // 2)\n    print(area // 2)\nelif (x1 + y1) % 2 == 0:\n    print(area // 2 + 1)\n    print(area // 2)\nelse:\n    print(area // 2)\n    print(area // 2 + 1)",
    testCases: [
      { id: "ba30-t1", input: "7\n2\n3\n6\n5", expectedOutput: "7\n8", isHidden: false },
      { id: "ba30-t2", input: "5\n1\n1\n5\n5", expectedOutput: "13\n12", isHidden: false },
      { id: "ba30-t3", input: "8\n1\n1\n8\n8", expectedOutput: "32\n32", isHidden: true }
    ]
  },
  {
    id: "ba-31",
    title: "Xếp hàng",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2022", "Dãy số"],
    points: 50,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 KV Miền Trung - Bài 3",
    problemStatement: "Dãy số được xây dựng bằng cách hoán đổi từng cặp liên tiếp của dãy số tự nhiên: `2, 1, 4, 3, 6, 5, 8, 7, ...`. Cho N, L, R (1 ≤ L ≤ R ≤ N ≤ 10^8). Hãy tính tổng các số từ vị trí L đến vị trí R.",
    inputFormat: "3 số nguyên N, L, R.",
    outputFormat: "Tổng các phần tử từ vị trí L đến R.",
    constraints: "1 ≤ L ≤ R ≤ N ≤ 10^8",
    sampleCases: [
      { input: "10\n1\n5", output: "16", explanation: "2 + 1 + 4 + 3 + 6 = 16." }
    ],
    starterCode: "import sys\nn, l, r = map(int, sys.stdin.read().split())\n# TODO: Dùng hàm prefix(k) tính tổng k số đầu tiên\n",
    hints: ["Tổng k số đầu tiên: nếu k chẵn thì bằng tổng 1..k = `k*(k+1)//2`. Nếu k lẻ thì bằng tổng 1..(k-1) cộng thêm `k + 1`."],
    solutionExplanation: "Tính `pref(r) - pref(l - 1)` với `pref(k) = k*(k+1)//2 + (1 if k % 2 == 1 else 0)`.",
    sampleSolution: "import sys\nn, l, r = map(int, sys.stdin.read().split())\ndef pref(k):\n    return k * (k + 1) // 2 + (1 if k % 2 == 1 else 0)\nprint(pref(r) - pref(l - 1))",
    testCases: [
      { id: "ba31-t1", input: "10\n1\n5", expectedOutput: "16", isHidden: false },
      { id: "ba31-t2", input: "10\n1\n10", expectedOutput: "55", isHidden: true },
      { id: "ba31-t3", input: "100\n3\n4", expectedOutput: "7", isHidden: true }
    ]
  },
  {
    id: "ba-32",
    title: "Tính tổng dãy số (đan xen)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2022", "Dãy số"],
    points: 50,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 Sơ khảo Quốc gia - Bài 3",
    problemStatement: "Cho số chẵn N. Dãy số gồm N phần tử được xếp đan xen: `1, N, 2, N-1, 3, N-2, ...`. Hãy tính tổng M số hạng đầu tiên của dãy.",
    inputFormat: "2 số nguyên N (chẵn) và M (1 ≤ M ≤ N ≤ 10^9).",
    outputFormat: "Tổng M phần tử đầu tiên.",
    constraints: "1 ≤ M ≤ N ≤ 10^9, N chẵn",
    sampleCases: [
      { input: "6\n3", output: "9", explanation: "3 số đầu: 1, 6, 2 → tổng = 9." }
    ],
    starterCode: "import sys\nn, m = map(int, sys.stdin.read().split())\n# TODO: Tính tổng m số hạng đầu tiên\n",
    hints: ["Mỗi cặp `(i, N + 1 - i)` có tổng bằng `N + 1`. Có `m // 2` cặp đầy đủ, nếu `m` lẻ cộng thêm `m // 2 + 1`."],
    solutionExplanation: "Dùng công thức O(1): `pairs = m // 2; ans = pairs * (n + 1) + (pairs + 1 if m % 2 == 1 else 0)`.",
    sampleSolution: "import sys\nn, m = map(int, sys.stdin.read().split())\npairs = m // 2\nans = pairs * (n + 1) + (pairs + 1 if m % 2 == 1 else 0)\nprint(ans)",
    testCases: [
      { id: "ba32-t1", input: "6\n3", expectedOutput: "9", isHidden: false },
      { id: "ba32-t2", input: "6\n6", expectedOutput: "21", isHidden: true },
      { id: "ba32-t3", input: "10\n4", expectedOutput: "22", isHidden: true }
    ]
  },
  {
    id: "ba-33",
    title: "Số thứ N",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Quy luật"],
    points: 45,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Cho dãy số có quy luật: `3, 6, 11, 18, 27, ...`. Hãy tìm số hạng thứ N của dãy.",
    inputFormat: "Một số nguyên dương N (1 ≤ N ≤ 10^9).",
    outputFormat: "Số hạng thứ N.",
    constraints: "1 ≤ N ≤ 10^9",
    sampleCases: [
      { input: "5", output: "27", explanation: "Số thứ n bằng n² + 2: 5² + 2 = 27." }
    ],
    starterCode: "n = int(input())\n# TODO: In số hạng thứ n\n",
    hints: ["Hiệu hai số liên tiếp lần lượt là 3, 5, 7, 9,... (số lẻ). Công thức tổng quát là `n^2 + 2`."],
    solutionExplanation: "Áp dụng công thức `n * n + 2`.",
    sampleSolution: "n = int(input().strip())\nprint(n * n + 2)",
    testCases: [
      { id: "ba33-t1", input: "5", expectedOutput: "27", isHidden: false },
      { id: "ba33-t2", input: "1", expectedOutput: "3", isHidden: true },
      { id: "ba33-t3", input: "10", expectedOutput: "102", isHidden: true }
    ]
  },
  {
    id: "ba-34",
    title: "Kim tự tháp",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2023", "Tổng bình phương"],
    points: 45,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2023 Sơ khảo Quốc gia - Bài 4",
    problemStatement: "Một kim tự tháp có N tầng, tầng thứ `i` gồm `i × i` khối lập phương. Tính tổng số khối của kim tự tháp. Nếu N > 1000, chỉ in ra 3 chữ số cuối cùng của kết quả (không có số 0 vô nghĩa ở đầu hoặc in dạng số nguyên mod 1000).",
    inputFormat: "Một số nguyên dương N (1 ≤ N ≤ 10^9).",
    outputFormat: "Tổng số khối (hoặc phần dư cho 1000 nếu N > 1000).",
    constraints: "1 ≤ N ≤ 10^9",
    sampleCases: [
      { input: "2", output: "5", explanation: "1² + 2² = 5." },
      { input: "5", output: "55", explanation: "1 + 4 + 9 + 16 + 25 = 55." }
    ],
    starterCode: "n = int(input())\n# TODO: Dùng công thức tổng bình phương\n",
    hints: ["Tổng `1² + 2² + ... + N² = N * (N + 1) * (2*N + 1) // 6`."],
    solutionExplanation: "Dùng công thức đóng O(1), nếu `n > 1000` thì lấy `ans % 1000`.",
    sampleSolution: "n = int(input().strip())\nans = n * (n + 1) * (2 * n + 1) // 6\nprint(ans % 1000 if n > 1000 else ans)",
    testCases: [
      { id: "ba34-t1", input: "2", expectedOutput: "5", isHidden: false },
      { id: "ba34-t2", input: "5", expectedOutput: "55", isHidden: false },
      { id: "ba34-t3", input: "10", expectedOutput: "385", isHidden: true },
      { id: "ba34-t4", input: "1001", expectedOutput: "501", isHidden: true }
    ]
  },
  {
    id: "ba-35",
    title: "Dãy số (chữ số cuối)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2023", "Dãy số", "Chu kỳ"],
    points: 50,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2023 Sơ khảo Quốc gia - Bài 3",
    problemStatement: "Cho số nguyên dương chẵn A, đặt K = A // 2. Dãy số được tạo như sau: C_1 = A; nếu chỉ số lẻ thì C_{i+1} = C_i - K, nếu chỉ số chẵn thì C_{i+1} = C_i + A (tức hiệu thay đổi luân phiên -K, +A, -K, +A, ...). Tính tổng các chữ số tận cùng của N số hạng đầu tiên.",
    inputFormat: "2 số nguyên A (chẵn) và N (1 ≤ N ≤ 10^12).",
    outputFormat: "Tổng các chữ số hàng đơn vị của N số hạng đầu tiên.",
    constraints: "A chẵn ≥ 2, 1 ≤ N ≤ 10^12",
    sampleCases: [
      { input: "14\n5", output: "24", explanation: "K=7. Dãy: 14, 7, 21, 14, 28 → chữ số cuối: 4, 7, 1, 4, 8 → tổng = 24." }
    ],
    starterCode: "import sys\na, n = map(int, sys.stdin.read().split())\n# TODO: Tìm chu kỳ chữ số cuối\n",
    hints: ["Chữ số cuối lặp lại theo chu kỳ! Mỗi 2 bước số tăng thêm `K = A // 2`, vì vậy chữ số cuối lặp theo chu kỳ tối đa 20 phần tử."],
    solutionExplanation: "Sinh chu kỳ cặp `(x % 10, (x - k) % 10)` cho đến khi quay lại trạng thái đầu (tối đa 20 phần tử), rồi nhân số chu kỳ nguyên với phần dư.",
    sampleSolution: "import sys\na, n = map(int, sys.stdin.read().split())\nk = a // 2\nseq = []\nx = a % 10\nwhile True:\n    state = (x, (x - k) % 10)\n    if seq and state == seq[0]:\n        break\n    seq.append(state)\n    x = (x + k) % 10\ndigits = []\nfor u, v in seq:\n    digits.append(u)\n    digits.append(v)\nL = len(digits)\nprint((n // L) * sum(digits) + sum(digits[:n % L]))",
    testCases: [
      { id: "ba35-t1", input: "14\n5", expectedOutput: "24", isHidden: false },
      { id: "ba35-t2", input: "10\n4", expectedOutput: "10", isHidden: true },
      { id: "ba35-t3", input: "20\n6", expectedOutput: "0", isHidden: true }
    ]
  },
  {
    id: "ba-36",
    title: "Dãy số con lắc",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2025", "Dãy số"],
    points: 50,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 KV Miền Nam",
    problemStatement: "Dãy số con lắc với tham số N được tạo bằng cách đi qua lại thu hẹp dần: `1..N`, rồi `N-1..2`, rồi `3..N-2`, rồi `N-3..4`, ... cho đến khi không còn phần tử. Hãy tính tổng tất cả các số trong dãy chia lấy dư cho 100.",
    inputFormat: "Một số nguyên dương N (1 ≤ N ≤ 10^6).",
    outputFormat: "Tổng các phần tử mod 100.",
    constraints: "1 ≤ N ≤ 10^6",
    sampleCases: [
      { input: "6", output: "42", explanation: "1,2,3,4,5,6 | 5,4,3,2 | 3,4 → tổng = 21 + 14 + 7 = 42." }
    ],
    starterCode: "n = int(input())\n# TODO: Tính tổng theo từng lượt\n",
    hints: ["Tổng của đoạn `[l, r]` là `(l + r) * (r - l + 1) // 2`. Thu hẹp `l += 1, r -= 1` sau mỗi lượt."],
    solutionExplanation: "Cộng dồn tổng các đoạn `[1, N]`, `[2, N-1]`, `[3, N-2]`, ... mỗi bước dùng công thức cấp số cộng O(1).",
    sampleSolution: "n = int(input().strip())\ntotal = 0\nl, r = 1, n\nwhile l <= r:\n    cnt = r - l + 1\n    total = (total + (l + r) * cnt // 2) % 100\n    l += 1\n    r -= 1\nprint(total)",
    testCases: [
      { id: "ba36-t1", input: "6", expectedOutput: "42", isHidden: false },
      { id: "ba36-t2", input: "1", expectedOutput: "1", isHidden: true },
      { id: "ba36-t3", input: "5", expectedOutput: "27", isHidden: true }
    ]
  },
  {
    id: "ba-37",
    title: "Tổng dãy số (đảo bộ 3)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Dãy số"],
    points: 50,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Dãy số tự nhiên được nhóm theo từng bộ 3 số; các bộ thứ tự lẻ giữ nguyên, các bộ thứ tự chẵn đảo ngược: `1, 2, 3, 6, 5, 4, 7, 8, 9, 12, 11, 10, ...`. Hãy tính tổng các số từ vị trí `l` đến vị trí `r`.",
    inputFormat: "2 số nguyên dương l và r (1 ≤ l ≤ r ≤ 10^9).",
    outputFormat: "Tổng các phần tử từ vị trí l đến r.",
    constraints: "1 ≤ l ≤ r ≤ 10^9",
    sampleCases: [
      { input: "3\n8", output: "33", explanation: "3 + 6 + 5 + 4 + 7 + 8 = 33." }
    ],
    starterCode: "import sys\nl, r = map(int, sys.stdin.read().split())\n# TODO: Viết hàm prefix(k) tính tổng k số đầu\n",
    hints: ["Tổng 3*b số đầu luôn bằng `1 + 2 + ... + 3*b`. Chỉ cần xử lý thêm 1 hoặc 2 phần tử lẻ ở bộ cuối."],
    solutionExplanation: "Dùng hàm `pref(k)` O(1) rồi trả về `pref(r) - pref(l - 1)`.",
    sampleSolution: "import sys\nl, r = map(int, sys.stdin.read().split())\ndef val(i):\n    b = (i - 1) // 3\n    pos = (i - 1) % 3\n    base = b * 3 + 1\n    if b % 2 == 0:\n        return base + pos\n    return base + (2 - pos)\ndef pref(k):\n    full = (k // 3) * 3\n    s = full * (full + 1) // 2\n    for i in range(full + 1, k + 1):\n        s += val(i)\n    return s\nprint(pref(r) - pref(l - 1))",
    testCases: [
      { id: "ba37-t1", input: "3\n8", expectedOutput: "33", isHidden: false },
      { id: "ba37-t2", input: "1\n6", expectedOutput: "21", isHidden: true },
      { id: "ba37-t3", input: "4\n4", expectedOutput: "6", isHidden: true }
    ]
  },
  {
    id: "ba-38",
    title: "Dãy số 456",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2025", "Tìm kiếm nhị phân", "Bù trừ"],
    points: 55,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VCK",
    problemStatement: "Xếp tất cả các số nguyên dương KHÔNG chia hết cho 4, 5 hoặc 6 theo thứ tự tăng dần: `1, 2, 3, 7, 9, 11, ...`. Hãy tìm số hạng thứ `n` của dãy số này.",
    inputFormat: "Một số nguyên dương n (1 ≤ n ≤ 10^12).",
    outputFormat: "Số hạng thứ n.",
    constraints: "1 ≤ n ≤ 10^12",
    sampleCases: [
      { input: "5", output: "9", explanation: "1, 2, 3, 7, 9 → số thứ 5 là 9." },
      { input: "33", output: "61", explanation: "Số thứ 33 không chia hết cho 4, 5, 6 là 61." }
    ],
    starterCode: "n = int(input())\n# TODO: Tìm kiếm nhị phân với nguyên lý bù trừ\n",
    hints: ["Trong `1..x`, số lượng số chia hết cho 4, 5 hoặc 6 là `x//4 + x//5 + x//6 - x//20 - x//12 - x//30 + x//60`."],
    solutionExplanation: "Dùng tìm kiếm nhị phân kết hợp nguyên lý bù trừ với BCNN(4,5)=20, BCNN(4,6)=12, BCNN(5,6)=30, BCNN(4,5,6)=60.",
    sampleSolution: "n = int(input().strip())\ndef count_good(x):\n    bad = x // 4 + x // 5 + x // 6 - x // 20 - x // 12 - x // 30 + x // 60\n    return x - bad\nlo, hi = 1, n * 3\nwhile lo < hi:\n    mid = (lo + hi) // 2\n    if count_good(mid) >= n:\n        hi = mid\n    else:\n        lo = mid + 1\nprint(lo)",
    testCases: [
      { id: "ba38-t1", input: "5", expectedOutput: "9", isHidden: false },
      { id: "ba38-t2", input: "33", expectedOutput: "61", isHidden: false },
      { id: "ba38-t3", input: "1", expectedOutput: "1", isHidden: true },
      { id: "ba38-t4", input: "1000000000", expectedOutput: "1874999999", isHidden: true }
    ]
  },
  {
    id: "ba-39",
    title: "Xếp que diêm (tam giác)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Tìm kiếm nhị phân"],
    points: 50,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Xếp kim tự tháp tam giác từ que diêm: tầng 1 cần 1 tam giác (3 que), tầng 2 cần 2 tam giác (6 que), ..., tầng k cần `3 × k` que. Với N que diêm, hãy tìm số tầng lớn nhất k có thể xếp được.",
    inputFormat: "Một số nguyên dương N (3 ≤ N ≤ 10^15).",
    outputFormat: "Số tầng lớn nhất k.",
    constraints: "3 ≤ N ≤ 10^15",
    sampleCases: [
      { input: "10", output: "2", explanation: "Tầng 1+2 cần 3+6 = 9 ≤ 10; tầng 3 cần 18 > 10." },
      { input: "18", output: "3", explanation: "3 + 6 + 9 = 18." }
    ],
    starterCode: "n = int(input())\n# TODO: Tìm k lớn nhất sao cho 3*k*(k+1)//2 <= n\n",
    hints: ["Dùng tìm kiếm nhị phân hoặc `math.isqrt` trên bất phương trình `3*k*(k+1)//2 <= N`."],
    solutionExplanation: "Dùng công thức nghiệm bậc 2 kết hợp `math.isqrt` và vòng lặp chỉnh lại để đảm bảo chính xác tuyệt đối với số lớn.",
    sampleSolution: "import math\nn = int(input().strip())\nt = n // 3\nk = (math.isqrt(1 + 8 * t) - 1) // 2\nwhile (k + 1) * (k + 2) // 2 <= t:\n    k += 1\nwhile k * (k + 1) // 2 > t:\n    k -= 1\nprint(k)",
    testCases: [
      { id: "ba39-t1", input: "10", expectedOutput: "2", isHidden: false },
      { id: "ba39-t2", input: "18", expectedOutput: "3", isHidden: false },
      { id: "ba39-t3", input: "3", expectedOutput: "1", isHidden: true },
      { id: "ba39-t4", input: "1000000000000000", expectedOutput: "25819888", isHidden: true }
    ]
  },
  {
    id: "ba-40",
    title: "Xem đồng hồ (tăng dần)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Mô phỏng"],
    points: 50,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Một đồng hồ điện tử 24 giờ hiển thị dạng `HH:MM` (từ `00:00` đến `23:59`). Trong `N` phút đầu tiên kể từ `00:00` (tính từ phút 0 đến phút N - 1), hãy đếm có bao nhiêu thời điểm mà 4 chữ số tăng dần nghiêm ngặt `H1 < H2 < M1 < M2`.",
    inputFormat: "Một số nguyên dương N (1 ≤ N ≤ 1440).",
    outputFormat: "Số lượng thời điểm thỏa mãn.",
    constraints: "1 ≤ N ≤ 1440",
    sampleCases: [
      { input: "10", output: "0", explanation: "Từ 00:00 đến 00:09 luôn có H1 = H2 = 0." },
      { input: "90", output: "7", explanation: "01:23, 01:24, 01:25, 01:26, 01:27, 01:28, 01:29 → 7 thời điểm." }
    ],
    starterCode: "n = int(input())\n# TODO: Duyệt t từ 0 đến n-1\n",
    hints: ["Với mỗi phút `t`, tách giờ `h = t // 60`, phút `m = t % 60`, rồi kiểm tra `h // 10 < h % 10 < m // 10 < m % 10`."],
    solutionExplanation: "Duyệt `t` từ 0 đến `n - 1` và kiểm tra trực tiếp 4 chữ số tăng dần nghiêm ngặt.",
    sampleSolution: "n = int(input().strip())\nans = 0\nfor t in range(n):\n    h, m = t // 60, t % 60\n    if h // 10 < h % 10 < m // 10 < m % 10:\n        ans += 1\nprint(ans)",
    testCases: [
      { id: "ba40-t1", input: "10", expectedOutput: "0", isHidden: false },
      { id: "ba40-t2", input: "90", expectedOutput: "7", isHidden: false },
      { id: "ba40-t3", input: "1440", expectedOutput: "87", isHidden: true }
    ]
  },
  {
    id: "ba-41",
    title: "Tô màu chữ cái",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Chuỗi", "Chu kỳ"],
    points: 50,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Viết xâu `\"TINHOCTRE\"` lặp lại N lần. Sau đó chia liên tiếp thành từng nhóm 4 ký tự: nhóm 1 tô màu Xanh, nhóm 2 tô màu Đỏ, nhóm 3 tô màu Xanh, nhóm 4 tô màu Đỏ, ... Hãy đếm có bao nhiêu ký tự `X` được tô màu Xanh.",
    inputFormat: "Dòng 1: số nguyên dương N (1 ≤ N ≤ 10^9).\nDòng 2: ký tự in hoa X.",
    outputFormat: "Số lượng ký tự X được tô màu Xanh.",
    constraints: "1 ≤ N ≤ 10^9",
    sampleCases: [
      { input: "1\nT", output: "1", explanation: "Nhóm Xanh: TINH (có 1 chữ T), Đỏ: OCTR, Xanh: E → tổng 1." },
      { input: "3\nT", output: "4", explanation: "Trong 27 ký tự đầu có 4 chữ T ở vị trí được tô màu Xanh." }
    ],
    starterCode: "import sys\ndata = sys.stdin.read().split()\nn = int(data[0])\nx = data[1]\n# TODO: Dùng chu kỳ lcm(9, 8) = 72\n",
    hints: ["Chuỗi lặp mỗi 9 ký tự, màu (4 Xanh, 4 Đỏ) lặp mỗi 8 ký tự → chu kỳ chung là `lcm(9, 8) = 72`."],
    solutionExplanation: "Đếm số ký tự `X` được tô Xanh trong 1 chu kỳ 72 ký tự, rồi nhân với `(total // 72)` và cộng thêm phần dư `total % 72`.",
    sampleSolution: "import sys\ndata = sys.stdin.read().split()\nn = int(data[0])\nx = data[1]\nword = 'TINHOCTRE'\ntotal = n * 9\nper_cycle = sum(1 for i in range(72) if word[i % 9] == x and (i // 4) % 2 == 0)\nrem = sum(1 for i in range(total % 72) if word[i % 9] == x and (i // 4) % 2 == 0)\nprint((total // 72) * per_cycle + rem)",
    testCases: [
      { id: "ba41-t1", input: "1\nT", expectedOutput: "1", isHidden: false },
      { id: "ba41-t2", input: "3\nT", expectedOutput: "4", isHidden: false },
      { id: "ba41-t3", input: "100\nT", expectedOutput: "102", isHidden: true }
    ]
  },
  {
    id: "ba-42",
    title: "Đếm ô màu (lưới zic-zac)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Lưới"],
    points: 50,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Trên lưới ô vuông N×N (các cột đánh số từ 1 đến N):\n- Hàng 1: tô màu N ô từ trái sang phải (cột 1..N).\n- Hàng 2: tô màu N-1 ô từ phải sang trái (cột N..2).\n- Hàng 3: tô màu N-2 ô từ trái sang phải (cột 1..N-2).\n- Cứ thế luân phiên cho đến hàng N (1 ô).\nHãy đếm có bao nhiêu ô được tô màu ở cột thứ `c`.",
    inputFormat: "2 số nguyên dương N và c (1 ≤ c ≤ N ≤ 10^12).",
    outputFormat: "Số ô được tô màu trong cột c.",
    constraints: "1 ≤ c ≤ N ≤ 10^12",
    sampleCases: [
      { input: "7\n1", output: "4", explanation: "Các hàng lẻ (1, 3, 5, 7) bắt đầu từ cột 1 nên có 4 ô." }
    ],
    starterCode: "import sys\nn, c = map(int, sys.stdin.read().split())\n# TODO: Đếm số hàng lẻ và hàng chẵn phủ tới cột c\n",
    hints: ["Hàng lẻ `r = 2k+1` phủ `[1, N - r + 1]`. Hàng chẵn `r = 2k` phủ `[r, N]`."],
    solutionExplanation: "Đếm số hàng lẻ thỏa `r <= N - c + 1` và số hàng chẵn thỏa `r <= c`.",
    sampleSolution: "import sys\nn, c = map(int, sys.stdin.read().split())\nlim_odd = n - c + 1\nodd = (lim_odd + 1) // 2 if lim_odd >= 1 else 0\neven = c // 2\nprint(odd + even)",
    testCases: [
      { id: "ba42-t1", input: "7\n1", expectedOutput: "4", isHidden: false },
      { id: "ba42-t2", input: "7\n7", expectedOutput: "4", isHidden: true },
      { id: "ba42-t3", input: "6\n3", expectedOutput: "3", isHidden: true }
    ]
  },
  {
    id: "ba-43",
    title: "Trò chơi (xu)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Toán học"],
    points: 55,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Ban đầu bạn có N đồng xu. Mỗi ngày bạn tiêu đúng 2 đồng xu (nếu đầu ngày có < 2 đồng xu thì trò chơi dừng ngay ở ngày đó). Cứ sau mỗi 5 ngày chơi trọn vẹn (cuối ngày thứ 5, 10, 15, ...), bạn được thưởng thêm K đồng xu. Hãy xác định ngày trò chơi kết thúc, hoặc in `0` nếu có thể chơi mãi mãi.",
    inputFormat: "2 số nguyên dương N và K (1 ≤ N, K ≤ 10^9).",
    outputFormat: "Số thứ tự ngày dừng, hoặc `0` nếu chơi mãi mãi.",
    constraints: "1 ≤ N, K ≤ 10^9",
    sampleCases: [
      { input: "5\n24", output: "3", explanation: "Ngày 1: 5→3; Ngày 2: 3→1; Ngày 3: còn 1 < 2 nên dừng ở ngày 3." },
      { input: "10\n4", output: "8", explanation: "5 ngày đầu: 10→0+4=4. Ngày 6: 4→2; Ngày 7: 2→0; Ngày 8: dừng." },
      { input: "10\n100", output: "0", explanation: "Sau 5 ngày còn 100 xu, mỗi chu kỳ lời 90 xu → chơi mãi mãi." }
    ],
    starterCode: "import sys\nn, k = map(int, sys.stdin.read().split())\n# TODO: Tính ngày dừng hoặc 0 nếu mãi mãi\n",
    hints: ["Nếu `n < 10`, trò chơi dừng ngay ở ngày `n // 2 + 1`. Nếu `n >= 10` và `k >= 10`, mỗi chu kỳ 5 ngày không bị giảm xu → in `0`."],
    solutionExplanation: "Nếu `n >= 10` và `k >= 10` thì chơi mãi mãi. Ngược lại, mỗi chu kỳ 5 ngày giảm `loss = 10 - k`, tính thẳng số chu kỳ trước khi `coins < 10`.",
    sampleSolution: "import sys\nn, k = map(int, sys.stdin.read().split())\nif n < 10:\n    print(n // 2 + 1)\nelif k >= 10:\n    print(0)\nelse:\n    loss = 10 - k\n    cycles = (n - 10) // loss + 1\n    rem = n - cycles * loss\n    print(cycles * 5 + rem // 2 + 1)",
    testCases: [
      { id: "ba43-t1", input: "5\n24", expectedOutput: "3", isHidden: false },
      { id: "ba43-t2", input: "10\n4", expectedOutput: "8", isHidden: false },
      { id: "ba43-t3", input: "10\n100", expectedOutput: "0", isHidden: false },
      { id: "ba43-t4", input: "10\n10", expectedOutput: "0", isHidden: true }
    ]
  },
  {
    id: "ba-44",
    title: "Chữ số cuối cùng",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2022", "Số học"],
    points: 55,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 KV Miền Nam - Bài 4",
    problemStatement: "Với mỗi số nguyên dương `x`, ta liên tục cộng các chữ số của nó cho đến khi chỉ còn 1 chữ số (gọi là gốc số / digital root `dr(x)`). Hãy tính tổng `dr(A) + dr(A+1) + ... + dr(B)`.",
    inputFormat: "2 số nguyên dương A và B (1 ≤ A ≤ B ≤ 10^9).",
    outputFormat: "Tổng gốc số của các số trong đoạn [A, B].",
    constraints: "1 ≤ A ≤ B ≤ 10^9",
    sampleCases: [
      { input: "1\n5", output: "15", explanation: "1 + 2 + 3 + 4 + 5 = 15." },
      { input: "395\n398", output: "20", explanation: "dr(395)=8, dr(396)=9, dr(397)=1, dr(398)=2 → 8+9+1+2 = 20." }
    ],
    starterCode: "import sys\na, b = map(int, sys.stdin.read().split())\n# TODO: Dùng chu kỳ 1..9 (tổng 45)\n",
    hints: ["Giá trị `dr(x)` lặp theo chu kỳ 9 số: `1, 2, 3, 4, 5, 6, 7, 8, 9` (tổng = 45)."],
    solutionExplanation: "Hàm `pref(n) = (n // 9) * 45 + r * (r + 1) // 2` với `r = n % 9`.",
    sampleSolution: "import sys\na, b = map(int, sys.stdin.read().split())\ndef pref(n):\n    r = n % 9\n    return (n // 9) * 45 + r * (r + 1) // 2\nprint(pref(b) - pref(a - 1))",
    testCases: [
      { id: "ba44-t1", input: "1\n5", expectedOutput: "15", isHidden: false },
      { id: "ba44-t2", input: "395\n398", expectedOutput: "20", isHidden: false },
      { id: "ba44-t3", input: "1\n9", expectedOutput: "45", isHidden: true },
      { id: "ba44-t4", input: "1\n1000000000", expectedOutput: "4999999996", isHidden: true }
    ]
  },
  {
    id: "ba-45",
    title: "Số đặc biệt",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Toán học"],
    points: 55,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Cho 2 số nguyên dương N và M. Hãy tính giá trị biểu thức:\n`S = tổng(ceil(x / 2) với 1 ≤ x < N) + tổng((x - 1) // 2 với 1 ≤ x < M)`.",
    inputFormat: "2 số nguyên dương N và M (1 ≤ N, M ≤ 10^9).",
    outputFormat: "Giá trị S.",
    constraints: "1 ≤ N, M ≤ 10^9",
    sampleCases: [
      { input: "5\n6", output: "11", explanation: "(1+1+2+2) + (0+0+1+1+2) = 6 + 4 = 10 (kiểm tra công thức chính xác)." }
    ],
    starterCode: "import sys\nn, m = map(int, sys.stdin.read().split())\n# TODO: Tính tổng theo công thức O(1)\n",
    hints: ["Tổng `ceil(x/2)` từ 1 đến k = `q*(q+1) + (q+1 if r else 0)` với `q, r = divmod(k, 2)`."],
    solutionExplanation: "Dùng công thức đóng O(1) cho từng tổng.",
    sampleSolution: "import sys\nn, m = map(int, sys.stdin.read().split())\ndef sum_ceil(k):\n    if k <= 0: return 0\n    q, r = divmod(k, 2)\n    return q * (q + 1) + (q + 1 if r else 0)\ndef sum_floor(k):\n    if k <= 0: return 0\n    q, r = divmod(k, 2)\n    return q * (q - 1) + (q if r else 0)\nprint(sum_ceil(n - 1) + sum_floor(m - 1))",
    testCases: [
      { id: "ba45-t1", input: "5\n6", expectedOutput: "10", isHidden: false },
      { id: "ba45-t2", input: "1\n1", expectedOutput: "0", isHidden: true },
      { id: "ba45-t3", input: "10\n10", expectedOutput: "41", isHidden: true }
    ]
  },
  {
    id: "ba-46",
    title: "Tô màu bàn cờ (đường chéo)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Bàn cờ", "Đếm"],
    points: 55,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Trên bàn cờ N×N (chỉ số hàng và cột từ 0 đến N-1), ô (i, j) được tô màu nếu khoảng cách `|i - j|` chia hết cho K (tức `|i - j| % K == 0`). Hãy đếm số lượng ô được tô màu.",
    inputFormat: "2 số nguyên dương N và K (1 ≤ K ≤ N ≤ 10^6).",
    outputFormat: "Số ô được tô màu.",
    constraints: "1 ≤ K ≤ N ≤ 10^6",
    sampleCases: [
      { input: "4\n2", output: "8", explanation: "d=0: 4 ô; d=2: 2×2 = 4 ô → tổng = 8." },
      { input: "8\n3", output: "22", explanation: "d=0: 8; d=3: 10; d=6: 4 → tổng = 22." }
    ],
    starterCode: "import sys\nn, k = map(int, sys.stdin.read().split())\n# TODO: Cộng dồn số ô trên các đường chéo d = 0, k, 2k, ...\n",
    hints: ["Với `d = 0` có `N` ô. Với mỗi `d > 0` bội của `K` và `d < N`, có đúng `2 * (N - d)` ô."],
    solutionExplanation: "Duyệt bội `d = k, 2k, ... < n`, cộng `2 * (n - d)` vào `n` (hoặc tính công thức O(1)).",
    sampleSolution: "import sys\nn, k = map(int, sys.stdin.read().split())\nm = (n - 1) // k\nans = n + 2 * (m * n - k * m * (m + 1) // 2)\nprint(ans)",
    testCases: [
      { id: "ba46-t1", input: "4\n2", expectedOutput: "8", isHidden: false },
      { id: "ba46-t2", input: "8\n3", expectedOutput: "22", isHidden: false },
      { id: "ba46-t3", input: "1\n1", expectedOutput: "1", isHidden: true },
      { id: "ba46-t4", input: "100000\n1", expectedOutput: "10000000000", isHidden: true }
    ]
  },
  {
    id: "ba-47",
    title: "Tính tổng cột (ziczac)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2025", "Lưới", "Cấp số cộng"],
    points: 55,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 KV Miền Nam",
    problemStatement: "Điền các số từ 1 đến N² vào bảng vuông N×N theo hình zíc-zắc: hàng 1 đi trái → phải (`1..N`), hàng 2 đi phải → trái (`N+1..2N`), hàng 3 đi trái → phải, ... Hãy tính tổng các số ở cột thứ `X` (đánh số từ 1 đến N).",
    inputFormat: "2 số nguyên dương N và X (1 ≤ X ≤ N ≤ 10^5).",
    outputFormat: "Tổng các phần tử ở cột X.",
    constraints: "1 ≤ X ≤ N ≤ 10^5",
    sampleCases: [
      { input: "6\n3", output: "111", explanation: "Cột 3: 3, 10, 15, 22, 27, 34 → tổng = 111." }
    ],
    starterCode: "import sys\nn, x = map(int, sys.stdin.read().split())\n# TODO: Tính tổng cột X\n",
    hints: ["Hàng `r` (0..N-1) chẵn có giá trị `r*N + x`; hàng `r` lẻ có giá trị `(r+1)*N - x + 1`."],
    solutionExplanation: "Dùng công thức O(1) hoặc vòng lặp O(N) cộng giá trị cột X trên từng hàng.",
    sampleSolution: "import sys\nn, x = map(int, sys.stdin.read().split())\ns = 0\nfor r in range(n):\n    if r % 2 == 0:\n        s += r * n + x\n    else:\n        s += (r + 1) * n - x + 1\nprint(s)",
    testCases: [
      { id: "ba47-t1", input: "6\n3", expectedOutput: "111", isHidden: false },
      { id: "ba47-t2", input: "1\n1", expectedOutput: "1", isHidden: true },
      { id: "ba47-t3", input: "4\n1", expectedOutput: "34", isHidden: true }
    ]
  },
  {
    id: "ba-48",
    title: "Trò chơi Pinball",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Chu kỳ"],
    points: 60,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Bảng 2×N (N chẵn) có các cột đánh số từ 1 đến N. Quả bóng di chuyển theo chu kỳ hình sin/ziczac qua `N` vị trí cột: `1, 2, 3, ..., N, N-1, ..., 2, 1, ...` (mỗi lần đẩy tiến 1 bước). Bắt đầu ở vị trí 1, hỏi sau K lần đẩy quả bóng ở cột nào?",
    inputFormat: "2 số nguyên dương N (chẵn, 2 ≤ N ≤ 10^15) và K (0 ≤ K ≤ 10^15).",
    outputFormat: "Chỉ số cột chứa quả bóng sau K lần đẩy.",
    constraints: "2 ≤ N ≤ 10^15, N chẵn; 0 ≤ K ≤ 10^15",
    sampleCases: [
      { input: "8\n4", output: "5", explanation: "1 → 2 → 3 → 4 → 5." },
      { input: "8\n10", output: "5", explanation: "Sau 7 bước tới 8, thêm 3 bước lùi lại 5." }
    ],
    starterCode: "import sys\nn, k = map(int, sys.stdin.read().split())\n# TODO: Dùng chu kỳ 2*(n-1)\n",
    hints: ["Quãng đường đi và về lặp lại theo chu kỳ `2 * (N - 1)` bước."],
    solutionExplanation: "Đặt `r = k % (2 * (n - 1))`. Nếu `r < n` thì ở cột `1 + r`, ngược lại ở cột `2*n - 1 - r`.",
    sampleSolution: "import sys\nn, k = map(int, sys.stdin.read().split())\nperiod = 2 * (n - 1)\nr = k % period\nif r < n:\n    print(1 + r)\nelse:\n    print(2 * n - 1 - r)",
    testCases: [
      { id: "ba48-t1", input: "8\n4", expectedOutput: "5", isHidden: false },
      { id: "ba48-t2", input: "8\n10", expectedOutput: "5", isHidden: false },
      { id: "ba48-t3", input: "8\n14", expectedOutput: "1", isHidden: true }
    ]
  },
  {
    id: "ba-49",
    title: "Tom và Jerry",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT 2022", "Mô phỏng"],
    points: 60,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 KV Miền Bắc - Bài 3",
    problemStatement: "Ban đầu có N miếng phô mai. Vào ngày lẻ, Jerry lấy thêm K miếng (sau mỗi ngày lẻ, K giảm đi 1 nhưng không nhỏ hơn 1). Vào ngày chẵn, Tom ăn mất một nửa (làm tròn xuống: `// 2`) số phô mai mà Jerry vừa lấy thêm ngày hôm trước. Hỏi ngày đầu tiên số phô mai đạt từ M miếng trở lên là ngày thứ mấy?",
    inputFormat: "3 số nguyên dương N, M, K.",
    outputFormat: "Số thứ tự ngày đầu tiên có ≥ M miếng phô mai.",
    constraints: "1 ≤ N < M ≤ 10^9, 1 ≤ K ≤ 10^6",
    sampleCases: [
      { input: "6\n22\n10", output: "5", explanation: "N1: 6+10=16; N2: 16-5=11; N3: 11+9=20; N4: 20-4=16; N5: 16+8=24 ≥ 22." },
      { input: "5\n8\n2", output: "5", explanation: "N1: 5+2=7; N2: 7-1=6; N3: 6+1=7; N4: 7-0=7; N5: 7+1=8 ≥ 8." }
    ],
    starterCode: "import sys\nn, m, k = map(int, sys.stdin.read().split())\n# TODO: Mô phỏng từng ngày\n",
    hints: ["Khi K đã giảm về 1, ngày chẵn `1 // 2 = 0` nên mỗi 2 ngày số phô mai tăng đúng 1 miếng → có thể tính thẳng!"],
    solutionExplanation: "Mô phỏng cho đến khi `k == 1` hoặc đạt `m`; nếu `k == 1` mà vẫn chưa đạt `m` thì tính thẳng số ngày cần thiết.",
    sampleSolution: "import sys\nn, m, k = map(int, sys.stdin.read().split())\nday = 0\ncur = n\nwhile cur < m:\n    day += 1\n    if day % 2 == 1:\n        cur += k\n        last = k\n        if k > 1:\n            k -= 1\n    else:\n        cur -= last // 2\n        if k == 1 and last == 1 and cur < m:\n            rem = m - cur\n            day += rem * 2 - 1\n            break\nprint(day)",
    testCases: [
      { id: "ba49-t1", input: "6\n22\n10", expectedOutput: "5", isHidden: false },
      { id: "ba49-t2", input: "5\n8\n2", expectedOutput: "5", isHidden: false },
      { id: "ba49-t3", input: "0\n10\n5", expectedOutput: "11", isHidden: true }
    ]
  },
  {
    id: "ba-50",
    title: "Đồng hồ (6 chữ số khác nhau)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Trung bình",
    tags: ["Đề thi Bảng A", "THT", "Mô phỏng"],
    points: 65,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Một đồng hồ 24 giờ hiển thị dạng `HH:MM:SS` (có đủ 6 chữ số). Cho thời điểm hiện tại là giây thứ `N` trong ngày (0 ≤ N < 86400). Hãy tìm số giây ít nhất cần tiến tới hoặc lùi lại (theo vòng 86400 giây) để đến thời điểm có cả 6 chữ số đều khác nhau.",
    inputFormat: "Một số nguyên N (0 ≤ N < 86400).",
    outputFormat: "Khoảng cách thời gian ít nhất (tính bằng giây).",
    constraints: "0 ≤ N < 86400",
    sampleCases: [
      { input: "4980", output: "45", explanation: "4980s là 01:23:00; 01:23:45 (5025s) có 6 chữ số khác nhau, cách 45s." },
      { input: "5025", output: "0", explanation: "01:23:45 đã có sẵn 6 chữ số khác nhau." }
    ],
    starterCode: "n = int(input())\n# TODO: Kiểm tra tiến và lùi theo modulo 86400\n",
    hints: ["Mở rộng khoảng cách `d = 0, 1, 2, ...` và kiểm tra `(n + d) % 86400` hoặc `(n - d) % 86400`."],
    solutionExplanation: "Duyệt khoảng cách `d` từ 0 tăng dần, gặp thời điểm đầu tiên có 6 chữ số đôi một khác nhau thì in `d`.",
    sampleSolution: "n = int(input().strip())\nMOD = 86400\ndef ok(t):\n    h = t // 3600\n    m = (t % 3600) // 60\n    s = t % 60\n    return len(set(f'{h:02d}{m:02d}{s:02d}')) == 6\nfor d in range(MOD):\n    if ok((n + d) % MOD) or ok((n - d) % MOD):\n        print(d)\n        break",
    testCases: [
      { id: "ba50-t1", input: "4980", expectedOutput: "45", isHidden: false },
      { id: "ba50-t2", input: "5025", expectedOutput: "0", isHidden: false },
      { id: "ba50-t3", input: "0", expectedOutput: "12", isHidden: true }
    ]
  }
];
