import { AlgorithmProblem } from "../../types";

/**
 * Đề thi Bảng A - Nhóm 1: Dễ / Cơ bản (24 bài, sắp xếp từ dễ đến khó).
 * Đã loại bỏ các đề yêu cầu Scratch/vẽ hình, Assembly và tài liệu kế hoạch hội thi.
 */
export const BANG_A_EASY_PROBLEMS: AlgorithmProblem[] = [
  {
    id: "ba-01",
    title: "Nhân hai",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Cơ bản", "Phép nhân"],
    points: 20,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "LQDOJ - Nhân hai",
    problemStatement: "Cho số nguyên dương A. Hãy tính và in ra giá trị gấp đôi của A (tức 2 × A).",
    inputFormat: "Một dòng chứa số nguyên dương A (1 ≤ A ≤ 200).",
    outputFormat: "Một số nguyên duy nhất là kết quả 2 × A.",
    constraints: "1 ≤ A ≤ 200",
    sampleCases: [
      { input: "123", output: "246", explanation: "2 × 123 = 246." }
    ],
    starterCode: "a = int(input())\n# TODO: In ra 2 * a\n",
    hints: ["Đọc số nguyên bằng `int(input())` rồi in `2 * a`."],
    solutionExplanation: "Đọc số nguyên A và xuất ra `2 * A`.",
    sampleSolution: "a = int(input().strip())\nprint(a * 2)",
    testCases: [
      { id: "ba01-t1", input: "123", expectedOutput: "246", isHidden: false },
      { id: "ba01-t2", input: "1", expectedOutput: "2", isHidden: true },
      { id: "ba01-t3", input: "200", expectedOutput: "400", isHidden: true },
      { id: "ba01-t4", input: "75", expectedOutput: "150", isHidden: true }
    ]
  },
  {
    id: "ba-02",
    title: "Diện tích, chu vi",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Cơ bản", "Xuất dữ liệu"],
    points: 20,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "LQDOJ - Diện tích, chu vi",
    problemStatement: "Một hình chữ nhật có chiều dài 7.8 và chiều rộng 6.4. Hãy viết chương trình tính và in ra diện tích (DT) và chu vi (CV) của hình chữ nhật đó theo đúng định dạng.",
    inputFormat: "Không có dữ liệu vào.",
    outputFormat: "Gồm 2 dòng:\n- Dòng 1: `DT = 49.92`\n- Dòng 2: `CV = 28.4`",
    constraints: "Không có ràng buộc đặc biệt.",
    sampleCases: [
      { input: "", output: "DT = 49.92\nCV = 28.4", explanation: "DT = 7.8 × 6.4 = 49.92; CV = (7.8 + 6.4) × 2 = 28.4." }
    ],
    starterCode: "dai = 7.8\nrong = 6.4\n# TODO: Tính và in DT, CV\n",
    hints: ["Tính `dt = round(dai * rong, 2)` và `cv = round((dai + rong) * 2, 1)`."],
    solutionExplanation: "Dùng công thức diện tích `a * b` và chu vi `(a + b) * 2`, làm tròn để tránh sai số số thực.",
    sampleSolution: "a = 7.8\nb = 6.4\ndt = round(a * b, 2)\ncv = round((a + b) * 2, 1)\nprint(f'DT = {dt}')\nprint(f'CV = {cv}')",
    testCases: [
      { id: "ba02-t1", input: "", expectedOutput: "DT = 49.92\nCV = 28.4", isHidden: false }
    ]
  },
  {
    id: "ba-03",
    title: "Phép toán 1",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Cơ bản", "Phép toán"],
    points: 20,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "LQDOJ - Phép toán 1",
    problemStatement: "Cho hai số a = 343 và b = 43. Hãy in ra lần lượt trên 6 dòng kết quả của các phép toán: `a + b`, `a - b`, `a * b`, `a / b`, `a // b`, `a % b` (riêng phép chia thực làm tròn 2 chữ số thập phân).",
    inputFormat: "Không có dữ liệu vào.",
    outputFormat: "6 dòng lần lượt là kết quả của +, -, *, / (2 chữ số thập phân), //, %.",
    constraints: "a = 343, b = 43",
    sampleCases: [
      { input: "", output: "386\n300\n14749\n7.98\n7\n42", explanation: "Áp dụng các phép toán số học cơ bản trong Python." }
    ],
    starterCode: "a = 343\nb = 43\n# TODO: In kết quả 6 phép toán\n",
    hints: ["Dùng `f'{a / b:.2f}'` cho phép chia thực lấy 2 chữ số thập phân."],
    solutionExplanation: "Thực hiện lần lượt 6 phép toán số học cơ bản của Python.",
    sampleSolution: "a, b = 343, 43\nprint(a + b)\nprint(a - b)\nprint(a * b)\nprint(f'{a / b:.2f}')\nprint(a // b)\nprint(a % b)",
    testCases: [
      { id: "ba03-t1", input: "", expectedOutput: "386\n300\n14749\n7.98\n7\n42", isHidden: false }
    ]
  },
  {
    id: "ba-04",
    title: "Cây thông dấu sao",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Vòng lặp", "Vẽ hình"],
    points: 20,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "LQDOJ - Cây thông dấu sao",
    problemStatement: "Hãy in ra hình cây thông bằng dấu sao (`*`) gồm 6 tầng tán lá (số dấu `*` lần lượt là 1, 3, 5, 7, 9, 11 được căn giữa theo độ rộng 11) và 3 dòng thân cây (mỗi dòng 1 dấu `*` căn giữa).",
    inputFormat: "Không có dữ liệu vào.",
    outputFormat: "9 dòng tạo thành hình cây thông dấu sao.",
    constraints: "Không có ràng buộc đặc biệt.",
    sampleCases: [
      {
        input: "",
        output: "     *\n    ***\n   *****\n  *******\n *********\n***********\n     *\n     *\n     *",
        explanation: "Dòng i (0..5) có (5 - i) dấu cách ở đầu và (2*i + 1) dấu *. Thân cây có 5 dấu cách và 1 dấu *."
      }
    ],
    starterCode: "# TODO: In cây thông dấu sao\n",
    hints: ["Dùng vòng lặp `for i in range(6): print(' ' * (5 - i) + '*' * (2 * i + 1))`."],
    solutionExplanation: "Dùng vòng lặp in 6 dòng tán lá cân xứng và 3 dòng thân cây.",
    sampleSolution: "for i in range(6):\n    print(' ' * (5 - i) + '*' * (2 * i + 1))\nfor _ in range(3):\n    print(' ' * 5 + '*')",
    testCases: [
      {
        id: "ba04-t1",
        input: "",
        expectedOutput: "     *\n    ***\n   *****\n  *******\n *********\n***********\n     *\n     *\n     *",
        isHidden: false
      }
    ]
  },
  {
    id: "ba-05",
    title: "Print Number",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Nhập xuất", "Định dạng"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "LQDOJ - Print Number",
    problemStatement: "Nhập vào 5 dòng lần lượt gồm: số nguyên X, số nguyên lớn Y, ký tự C, số thực F và số thực D. Hãy in lại 5 giá trị đó trên 5 dòng, trong đó F in với 2 chữ số thập phân và D in với 9 chữ số thập phân.",
    inputFormat: "5 dòng lần lượt chứa X, Y, C, F, D.",
    outputFormat: "5 dòng kết quả đã định dạng (F lấy 2 chữ số thập phân, D lấy 9 chữ số thập phân).",
    constraints: "Định dạng chuẩn f-string.",
    sampleCases: [
      {
        input: "614\n9999999999999990528\nG\n19.088\n2.9648",
        output: "614\n9999999999999990528\nG\n19.09\n2.964800000",
        explanation: "Làm tròn F thành 19.09 (2 chữ số) và D thành 2.964800000 (9 chữ số)."
      }
    ],
    starterCode: "x = input().strip()\ny = input().strip()\nc = input().strip()\nf = float(input())\nd = float(input())\n# TODO: In theo đúng định dạng\n",
    hints: ["Dùng `f'{f:.2f}'` và `f'{d:.9f}'`."],
    solutionExplanation: "Đọc từng dòng dữ liệu và định dạng số thực bằng f-string.",
    sampleSolution: "x = input().strip()\ny = input().strip()\nc = input().strip()\nf = float(input().strip())\nd = float(input().strip())\nprint(x)\nprint(y)\nprint(c)\nprint(f'{f:.2f}')\nprint(f'{d:.9f}')",
    testCases: [
      { id: "ba05-t1", input: "614\n9999999999999990528\nG\n19.088\n2.9648", expectedOutput: "614\n9999999999999990528\nG\n19.09\n2.964800000", isHidden: false },
      { id: "ba05-t2", input: "10\n123456789012345\nA\n3.5\n1.25", expectedOutput: "10\n123456789012345\nA\n3.50\n1.250000000", isHidden: true }
    ]
  },
  {
    id: "ba-06",
    title: "a cộng b (số lớn)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Số nguyên lớn", "Phép cộng"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "LQDOJ - a cộng b",
    problemStatement: "Cho hai số nguyên không âm rất lớn a và b (có thể lên đến 10^255). Hãy tính tổng a + b.",
    inputFormat: "2 dòng, mỗi dòng chứa một số nguyên a, b.",
    outputFormat: "Một số nguyên duy nhất là a + b.",
    constraints: "0 ≤ a, b ≤ 10^255",
    sampleCases: [
      { input: "12345678901234567890\n98765432109876543210", output: "111111111011111111100", explanation: "Python hỗ trợ sẵn số nguyên độ chính xác tùy ý." }
    ],
    starterCode: "a = int(input())\nb = int(input())\n# TODO: In tổng a + b\n",
    hints: ["Trong Python, kiểu `int` tự động xử lý số nguyên rất lớn."],
    solutionExplanation: "Đọc trực tiếp hai số nguyên bằng `int(input())` và in `a + b`.",
    sampleSolution: "a = int(input().strip())\nb = int(input().strip())\nprint(a + b)",
    testCases: [
      { id: "ba06-t1", input: "12345678901234567890\n98765432109876543210", expectedOutput: "111111111011111111100", isHidden: false },
      { id: "ba06-t2", input: "999999999999999999999999999999\n1", expectedOutput: "1000000000000000000000000000000", isHidden: true },
      { id: "ba06-t3", input: "0\n0", expectedOutput: "0", isHidden: true }
    ]
  },
  {
    id: "ba-07",
    title: "A cộng B (nhiều bộ test)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Vòng lặp", "Phép cộng"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "LQDOJ - A cộng B",
    problemStatement: "Cho n cặp số nguyên (a, b). Với mỗi cặp, hãy in ra tổng a + b trên một dòng.",
    inputFormat: "Dòng 1: số nguyên n (1 ≤ n ≤ 1000).\n n dòng tiếp theo: mỗi dòng gồm 2 số nguyên a, b cách nhau bởi dấu cách.",
    outputFormat: "n dòng, mỗi dòng là tổng a + b tương ứng.",
    constraints: "1 ≤ n ≤ 1000",
    sampleCases: [
      { input: "2\n1 2\n10 25", output: "3\n35", explanation: "1 + 2 = 3; 10 + 25 = 35." }
    ],
    starterCode: "n = int(input())\nfor _ in range(n):\n    a, b = map(int, input().split())\n    # TODO: In tổng\n",
    hints: ["Dùng vòng lặp `for` đọc n lần, mỗi lần tách 2 số bằng `map(int, input().split())`."],
    solutionExplanation: "Đọc n, sau đó lặp n lần đọc cặp (a, b) và in `a + b`.",
    sampleSolution: "n = int(input().strip())\nfor _ in range(n):\n    a, b = map(int, input().split())\n    print(a + b)",
    testCases: [
      { id: "ba07-t1", input: "2\n1 2\n10 25", expectedOutput: "3\n35", isHidden: false },
      { id: "ba07-t2", input: "3\n-5 5\n100 200\n0 7", expectedOutput: "0\n300\n7", isHidden: true }
    ]
  },
  {
    id: "ba-08",
    title: "Tổng ba số",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Rẽ nhánh", "Chia hết"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "LQDOJ - Tổng ba số",
    problemStatement: "Cho số nguyên dương n. Kiểm tra xem n có thể viết thành tổng của 3 số nguyên dương liên tiếp hay không. Nếu có in `Yes`, ngược lại in `No`.",
    inputFormat: "Một dòng chứa số nguyên dương n (1 ≤ n ≤ 10^9).",
    outputFormat: "In `Yes` hoặc `No`.",
    constraints: "1 ≤ n ≤ 10^9",
    sampleCases: [
      { input: "60", output: "Yes", explanation: "60 = 19 + 20 + 21." },
      { input: "35", output: "No", explanation: "35 không chia hết cho 3." }
    ],
    starterCode: "n = int(input())\n# TODO: Kiểm tra điều kiện\n",
    hints: ["Tổng 3 số nguyên dương liên tiếp: (x-1) + x + (x+1) = 3x với x ≥ 2, tức n ≥ 6 và n chia hết cho 3."],
    solutionExplanation: "3 số nguyên dương liên tiếp có tổng là bội của 3 và nhỏ nhất là 1+2+3=6.",
    sampleSolution: "n = int(input().strip())\nprint('Yes' if n >= 6 and n % 3 == 0 else 'No')",
    testCases: [
      { id: "ba08-t1", input: "60", expectedOutput: "Yes", isHidden: false },
      { id: "ba08-t2", input: "35", expectedOutput: "No", isHidden: false },
      { id: "ba08-t3", input: "3", expectedOutput: "No", isHidden: true },
      { id: "ba08-t4", input: "6", expectedOutput: "Yes", isHidden: true },
      { id: "ba08-t5", input: "999999999", expectedOutput: "Yes", isHidden: true }
    ]
  },
  {
    id: "ba-09",
    title: "Kẹo (chênh lệch)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2025", "Toán thực tế"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG2",
    problemStatement: "An ban đầu có 20 viên kẹo và được cho thêm A viên. Bình ban đầu có 25 viên kẹo và được cho thêm B viên. Hỏi số kẹo của An và Bình chênh lệch nhau bao nhiêu viên?",
    inputFormat: "2 dòng (hoặc 2 số nguyên): A và B (0 ≤ A, B ≤ 10^9).",
    outputFormat: "Một số nguyên là độ chênh lệch số kẹo giữa hai bạn.",
    constraints: "0 ≤ A, B ≤ 10^9",
    sampleCases: [
      { input: "10\n2", output: "3", explanation: "An có 30, Bình có 27 → chênh lệch 3." },
      { input: "10\n20", output: "15", explanation: "An có 30, Bình có 45 → chênh lệch 15." }
    ],
    starterCode: "import sys\ndata = list(map(int, sys.stdin.read().split()))\na, b = data[0], data[1]\n# TODO: Tính chênh lệch\n",
    hints: ["Dùng hàm `abs((20 + a) - (25 + b))`."],
    solutionExplanation: "Chênh lệch luôn không âm nên dùng giá trị tuyệt đối `abs`.",
    sampleSolution: "import sys\ndata = list(map(int, sys.stdin.read().split()))\na, b = data[0], data[1]\nprint(abs((20 + a) - (25 + b)))",
    testCases: [
      { id: "ba09-t1", input: "10\n2", expectedOutput: "3", isHidden: false },
      { id: "ba09-t2", input: "10\n20", expectedOutput: "15", isHidden: false },
      { id: "ba09-t3", input: "5\n0", expectedOutput: "0", isHidden: true },
      { id: "ba09-t4", input: "0\n0", expectedOutput: "5", isHidden: true }
    ]
  },
  {
    id: "ba-10",
    title: "Khảo sát",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2024", "Tập hợp"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2024",
    problemStatement: "Một lớp gồm 100 học sinh tham gia khảo sát màu sắc yêu thích (xanh hoặc đỏ). Mỗi học sinh thích ít nhất một trong hai màu. Có A học sinh thích màu xanh và B học sinh thích màu đỏ. Hỏi có bao nhiêu học sinh thích cả hai màu?",
    inputFormat: "2 số nguyên A và B (0 ≤ A, B ≤ 100, A + B ≥ 100).",
    outputFormat: "Một số nguyên là số học sinh thích cả hai màu.",
    constraints: "0 ≤ A, B ≤ 100",
    sampleCases: [
      { input: "50\n50", output: "0", explanation: "50 + 50 - 100 = 0." },
      { input: "50\n60", output: "10", explanation: "50 + 60 - 100 = 10." }
    ],
    starterCode: "import sys\na, b = map(int, sys.stdin.read().split())\n# TODO: Tính số học sinh thích cả 2 màu\n",
    hints: ["Áp dụng công thức tập hợp: |X ∩ D| = A + B - 100."],
    solutionExplanation: "Theo nguyên lý bù trừ: số bạn thích cả hai màu bằng `A + B - 100`.",
    sampleSolution: "import sys\na, b = map(int, sys.stdin.read().split())\nprint(a + b - 100)",
    testCases: [
      { id: "ba10-t1", input: "50\n50", expectedOutput: "0", isHidden: false },
      { id: "ba10-t2", input: "50\n60", expectedOutput: "10", isHidden: false },
      { id: "ba10-t3", input: "100\n100", expectedOutput: "100", isHidden: true },
      { id: "ba10-t4", input: "73\n45", expectedOutput: "18", isHidden: true }
    ]
  },
  {
    id: "ba-11",
    title: "Chia bánh",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2022", "Chia lấy nguyên"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 KV Miền Trung - Bài 2",
    problemStatement: "Có N học sinh, mỗi học sinh cần 1 miếng bánh pizza. Mỗi chiếc bánh pizza được cắt thành 8 miếng bằng nhau. Hỏi cần mua ít nhất bao nhiêu chiếc bánh pizza để đủ chia cho tất cả học sinh?",
    inputFormat: "Một dòng chứa số nguyên dương N (1 ≤ N ≤ 10^9).",
    outputFormat: "Một số nguyên là số bánh pizza ít nhất cần mua.",
    constraints: "1 ≤ N ≤ 10^9",
    sampleCases: [
      { input: "12", output: "2", explanation: "1 bánh chỉ có 8 miếng chưa đủ; 2 bánh có 16 miếng đủ cho 12 bạn." }
    ],
    starterCode: "n = int(input())\n# TODO: Tính số bánh cần mua\n",
    hints: ["Làm tròn lên phép chia cho 8: `(n + 7) // 8`."],
    solutionExplanation: "Dùng công thức chia làm tròn lên `ceil(N / 8) = (N + 7) // 8`.",
    sampleSolution: "n = int(input().strip())\nprint((n + 7) // 8)",
    testCases: [
      { id: "ba11-t1", input: "12", expectedOutput: "2", isHidden: false },
      { id: "ba11-t2", input: "8", expectedOutput: "1", isHidden: true },
      { id: "ba11-t3", input: "9", expectedOutput: "2", isHidden: true },
      { id: "ba11-t4", input: "1", expectedOutput: "1", isHidden: true }
    ]
  },
  {
    id: "ba-12",
    title: "Trồng cây",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT", "Toán thực tế"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Dọc theo một con đường thẳng dài N mét, người ta trồng cây bắt đầu từ vị trí 0 mét, cứ cách nhau đúng K mét lại trồng một cây. Hỏi có thể trồng được tối đa bao nhiêu cây?",
    inputFormat: "2 số nguyên N và K (1 ≤ K, N ≤ 10^9).",
    outputFormat: "Một số nguyên là số cây trồng được.",
    constraints: "1 ≤ K, N ≤ 10^9",
    sampleCases: [
      { input: "10\n2", output: "6", explanation: "Các vị trí: 0, 2, 4, 6, 8, 10 → 6 cây." },
      { input: "7\n3", output: "3", explanation: "Các vị trí: 0, 3, 6 → 3 cây." }
    ],
    starterCode: "import sys\nn, k = map(int, sys.stdin.read().split())\n# TODO: Tính số cây\n",
    hints: ["Có `N // K` khoảng đầy đủ, cộng thêm 1 cây ở vị trí 0."],
    solutionExplanation: "Công thức trồng cây một đầu có sẵn: `N // K + 1`.",
    sampleSolution: "import sys\nn, k = map(int, sys.stdin.read().split())\nprint(n // k + 1)",
    testCases: [
      { id: "ba12-t1", input: "10\n2", expectedOutput: "6", isHidden: false },
      { id: "ba12-t2", input: "7\n3", expectedOutput: "3", isHidden: false },
      { id: "ba12-t3", input: "5\n10", expectedOutput: "1", isHidden: true },
      { id: "ba12-t4", input: "100\n5", expectedOutput: "21", isHidden: true }
    ]
  },
  {
    id: "ba-13",
    title: "Cạnh hình chữ nhật",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2022", "Hình học"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 KV Miền Bắc - Bài 2",
    problemStatement: "Cho độ dài 3 cạnh A, B, C của một hình chữ nhật. Hãy tìm độ dài cạnh thứ 4 còn lại của hình chữ nhật đó.",
    inputFormat: "3 số nguyên dương A, B, C.",
    outputFormat: "Một số nguyên là độ dài cạnh thứ 4.",
    constraints: "1 ≤ A, B, C ≤ 10^9",
    sampleCases: [
      { input: "3\n3\n4", output: "4", explanation: "Hình chữ nhật có 2 cặp cạnh bằng nhau: (3, 3) và (4, 4)." }
    ],
    starterCode: "import sys\na, b, c = map(int, sys.stdin.read().split())\n# TODO: Tìm cạnh thứ 4\n",
    hints: ["Nếu a == b thì đáp án là c, nếu a == c thì là b, ngược lại là a. Hoặc dùng phép XOR: `a ^ b ^ c`."],
    solutionExplanation: "Vì hai cạnh giống nhau triệt tiêu qua XOR, cạnh còn lại chính là `a ^ b ^ c`.",
    sampleSolution: "import sys\na, b, c = map(int, sys.stdin.read().split())\nprint(a ^ b ^ c)",
    testCases: [
      { id: "ba13-t1", input: "3\n3\n4", expectedOutput: "4", isHidden: false },
      { id: "ba13-t2", input: "5\n8\n5", expectedOutput: "8", isHidden: true },
      { id: "ba13-t3", input: "7\n7\n7", expectedOutput: "7", isHidden: true }
    ]
  },
  {
    id: "ba-14",
    title: "Ăn kẹo",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2023", "Chia lấy dư"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2023 Sơ khảo Quốc gia - Bài 2",
    problemStatement: "Bạn Nam có N viên kẹo. Mỗi ngày Nam ăn đúng 3 viên kẹo. Hỏi đến ngày cuối cùng còn kẹo để ăn, Nam ăn bao nhiêu viên kẹo?",
    inputFormat: "Một số nguyên dương N (1 ≤ N ≤ 10^9).",
    outputFormat: "Số viên kẹo Nam ăn vào ngày cuối cùng.",
    constraints: "1 ≤ N ≤ 10^9",
    sampleCases: [
      { input: "10", output: "1", explanation: "Ngày 1: 3, Ngày 2: 3, Ngày 3: 3, Ngày 4: còn 1 viên." },
      { input: "9", output: "3", explanation: "9 chia hết cho 3 nên ngày cuối ăn đủ 3 viên." }
    ],
    starterCode: "n = int(input())\n# TODO: Tính số kẹo ăn ngày cuối\n",
    hints: ["Nếu `n % 3 == 0` thì kết quả là 3, ngược lại là `n % 3`."],
    solutionExplanation: "Dùng biểu thức `n % 3 if n % 3 != 0 else 3` (hoặc `n % 3 or 3`).",
    sampleSolution: "n = int(input().strip())\nprint(n % 3 if n % 3 != 0 else 3)",
    testCases: [
      { id: "ba14-t1", input: "10", expectedOutput: "1", isHidden: false },
      { id: "ba14-t2", input: "9", expectedOutput: "3", isHidden: false },
      { id: "ba14-t3", input: "11", expectedOutput: "2", isHidden: true },
      { id: "ba14-t4", input: "1", expectedOutput: "1", isHidden: true }
    ]
  },
  {
    id: "ba-15",
    title: "Chia kẹo (thêm ít nhất)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2022", "Chia lấy dư"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 KV Miền Nam - Bài 2",
    problemStatement: "Cô giáo có M viên kẹo muốn chia đều cho N bạn học sinh (mỗi bạn nhận số kẹo bằng nhau). Hỏi cô giáo cần mua thêm ít nhất bao nhiêu viên kẹo để chia đều được hết?",
    inputFormat: "2 số nguyên dương M và N (1 ≤ M, N ≤ 10^9).",
    outputFormat: "Số viên kẹo ít nhất cần mua thêm.",
    constraints: "1 ≤ M, N ≤ 10^9",
    sampleCases: [
      { input: "12\n4", output: "0", explanation: "12 chia hết cho 4 nên không cần thêm." },
      { input: "12\n5", output: "3", explanation: "12 + 3 = 15 chia hết cho 5." }
    ],
    starterCode: "import sys\nm, n = map(int, sys.stdin.read().split())\n# TODO: Tính số kẹo cần thêm\n",
    hints: ["Nếu `m % n == 0` đáp án là 0; ngược lại là `n - (m % n)`."],
    solutionExplanation: "Công thức gọn: `(n - m % n) % n`.",
    sampleSolution: "import sys\nm, n = map(int, sys.stdin.read().split())\nprint((n - m % n) % n)",
    testCases: [
      { id: "ba15-t1", input: "12\n4", expectedOutput: "0", isHidden: false },
      { id: "ba15-t2", input: "12\n5", expectedOutput: "3", isHidden: false },
      { id: "ba15-t3", input: "1\n10", expectedOutput: "9", isHidden: true }
    ]
  },
  {
    id: "ba-16",
    title: "Chia kẹo vòng tròn",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2025", "Chia lấy dư"],
    points: 25,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG3",
    problemStatement: "Có N bạn học sinh đánh số từ 1 đến N ngồi thành một vòng tròn. Cô giáo phát lần lượt M viên kẹo theo thứ tự 1, 2, ..., N, 1, 2, ... Hỏi viên kẹo cuối cùng (viên thứ M) được phát cho bạn số mấy?",
    inputFormat: "2 số nguyên dương N và M (1 ≤ N, M ≤ 10^9).",
    outputFormat: "Số thứ tự của bạn nhận viên kẹo cuối cùng.",
    constraints: "1 ≤ N, M ≤ 10^9",
    sampleCases: [
      { input: "3\n10", output: "1", explanation: "10 = 3×3 + 1 nên viên thứ 10 về bạn số 1." }
    ],
    starterCode: "import sys\nn, m = map(int, sys.stdin.read().split())\n# TODO: Tìm bạn nhận viên kẹo cuối\n",
    hints: ["Dùng công thức `(m - 1) % n + 1`."],
    solutionExplanation: "Chuyển sang chỉ số 0..n-1 bằng `(m - 1) % n` rồi cộng lại 1.",
    sampleSolution: "import sys\nn, m = map(int, sys.stdin.read().split())\nprint((m - 1) % n + 1)",
    testCases: [
      { id: "ba16-t1", input: "3\n10", expectedOutput: "1", isHidden: false },
      { id: "ba16-t2", input: "3\n9", expectedOutput: "3", isHidden: true },
      { id: "ba16-t3", input: "5\n12", expectedOutput: "2", isHidden: true }
    ]
  },
  {
    id: "ba-17",
    title: "Ghép số",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2025", "Sắp xếp"],
    points: 30,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG3",
    problemStatement: "Cho 3 số nguyên có 2 chữ số. Hãy chọn 2 số khác vị trí và ghép lại nối tiếp nhau để tạo thành số có 4 chữ số nhỏ nhất có thể.",
    inputFormat: "3 số nguyên có 2 chữ số (10 ≤ a, b, c ≤ 99).",
    outputFormat: "Số có 4 chữ số nhỏ nhất ghép được.",
    constraints: "10 ≤ a, b, c ≤ 99",
    sampleCases: [
      { input: "10\n15\n21", output: "1015", explanation: "Chọn 10 và 15, ghép 1015 nhỏ hơn 1510." },
      { input: "23\n45\n12", output: "1223", explanation: "Chọn 12 và 23 → 1223." }
    ],
    starterCode: "import sys\nnums = sorted(map(int, sys.stdin.read().split()))\n# TODO: Ghép 2 số nhỏ nhất\n",
    hints: ["Sắp xếp tăng dần 3 số, rồi ghép số nhỏ nhất trước số nhỏ nhì."],
    solutionExplanation: "Sắp xếp `a <= b <= c`, số nhỏ nhất là ghép `str(a) + str(b)`.",
    sampleSolution: "import sys\nnums = sorted(map(int, sys.stdin.read().split()))\nprint(f'{nums[0]}{nums[1]}')",
    testCases: [
      { id: "ba17-t1", input: "10\n15\n21", expectedOutput: "1015", isHidden: false },
      { id: "ba17-t2", input: "23\n45\n12", expectedOutput: "1223", isHidden: false },
      { id: "ba17-t3", input: "99\n10\n10", expectedOutput: "1010", isHidden: true }
    ]
  },
  {
    id: "ba-18",
    title: "Ghép hình vuông",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2025", "Hình học"],
    points: 30,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 MB & MT",
    problemStatement: "Có 4 cột khối lập phương đặt cạnh nhau với độ cao lần lượt là a, b, c, d. Hỏi cần thêm ít nhất bao nhiêu khối lập phương nữa để tạo thành một hình vuông hoàn chỉnh (chiều rộng = chiều cao)?",
    inputFormat: "4 số nguyên dương a, b, c, d.",
    outputFormat: "Số khối lập phương ít nhất cần thêm.",
    constraints: "1 ≤ a, b, c, d ≤ 10^6",
    sampleCases: [
      { input: "1\n3\n6\n2", output: "24", explanation: "Cạnh hình vuông nhỏ nhất S = max(4, 1, 3, 6, 2) = 6. Cần 6×6 - (1+3+6+2) = 36 - 12 = 24." }
    ],
    starterCode: "import sys\na = list(map(int, sys.stdin.read().split()))\n# TODO: Tính số khối cần thêm\n",
    hints: ["Cạnh hình vuông tối thiểu phải ≥ 4 (số cột) và ≥ max(a, b, c, d)."],
    solutionExplanation: "Đặt `S = max(4, max(a))`, đáp án là `S * S - sum(a)`.",
    sampleSolution: "import sys\narr = list(map(int, sys.stdin.read().split()))\ns = max(4, max(arr))\nprint(s * s - sum(arr))",
    testCases: [
      { id: "ba18-t1", input: "1\n3\n6\n2", expectedOutput: "24", isHidden: false },
      { id: "ba18-t2", input: "1\n1\n1\n1", expectedOutput: "12", isHidden: true },
      { id: "ba18-t3", input: "4\n4\n4\n4", expectedOutput: "0", isHidden: true }
    ]
  },
  {
    id: "ba-19",
    title: "Chia hết 2",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2025", "Tổ hợp"],
    points: 30,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG2",
    problemStatement: "Cho 4 chữ số A, B, C, D. Hãy đếm có bao nhiêu số tự nhiên chẵn có 2 chữ số khác nhau về giá trị được lập từ 2 vị trí khác nhau trong 4 chữ số đã cho (không có chữ số 0 ở hàng chục).",
    inputFormat: "4 chữ số A, B, C, D.",
    outputFormat: "Số lượng số chẵn có 2 chữ số phân biệt lập được.",
    constraints: "0 ≤ A, B, C, D ≤ 9",
    sampleCases: [
      { input: "0\n3\n5\n2", output: "6", explanation: "Các số chẵn: 20, 30, 50, 32, 52 (đợi chút: 20, 30, 50, 32, 52 → kiểm tra kỹ vị trí)." },
      { input: "2\n4\n2\n4", output: "4", explanation: "Các số: 22, 24, 42, 44." }
    ],
    starterCode: "import sys\nd = list(map(int, sys.stdin.read().split()))\n# TODO: Dùng set đếm số chẵn có 2 chữ số\n",
    hints: ["Dùng 2 vòng lặp `for i in range(4)` và `for j in range(4)` với `i != j`, kiểm tra `d[i] != 0` và `d[j] % 2 == 0`, thêm vào `set`."],
    solutionExplanation: "Duyệt mọi cặp chỉ số (i, j) khác nhau, lọc số có 2 chữ số chẵn rồi đếm số phần tử phân biệt trong tập hợp `set`.",
    sampleSolution: "import sys\nd = list(map(int, sys.stdin.read().split()))\ns = set()\nfor i in range(4):\n    for j in range(4):\n        if i != j and d[i] != 0 and d[j] % 2 == 0:\n            s.add(d[i] * 10 + d[j])\nprint(len(s))",
    testCases: [
      { id: "ba19-t1", input: "0\n3\n5\n2", expectedOutput: "5", isHidden: false },
      { id: "ba19-t2", input: "2\n4\n2\n4", expectedOutput: "4", isHidden: false },
      { id: "ba19-t3", input: "1\n3\n5\n7", expectedOutput: "0", isHidden: true }
    ]
  },
  {
    id: "ba-20",
    title: "Mua bóng",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Tham lam", "Toán thực tế"],
    points: 30,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Cửa hàng bán bóng với 3 gói: 1 quả giá 2 đồng, túi 5 quả giá 9 đồng, túi 10 quả giá 17 đồng. Hãy tính số tiền ít nhất để mua đúng N quả bóng.",
    inputFormat: "Một số nguyên dương N (1 ≤ N ≤ 10^8).",
    outputFormat: "Số tiền ít nhất cần trả.",
    constraints: "1 ≤ N ≤ 10^8",
    sampleCases: [
      { input: "5", output: "9", explanation: "Mua 1 túi 5 quả giá 9 đồng." },
      { input: "11", output: "19", explanation: "Mua 1 túi 10 quả (17) + 1 quả lẻ (2) = 19." }
    ],
    starterCode: "n = int(input())\n# TODO: Tính chi phí ít nhất\n",
    hints: ["Giá trung bình mỗi quả: túi 10 (1.7) < túi 5 (1.8) < lẻ (2.0). Dùng chia nguyên lấy túi 10 trước, sau đó túi 5, còn lại mua lẻ."],
    solutionExplanation: "Ưu tiên tối đa túi 10 (`n // 10`), phần dư ưu tiên túi 5 (`rem // 5`), phần dư cuối mua lẻ (`rem % 5`).",
    sampleSolution: "n = int(input().strip())\nc10 = n // 10\nn %= 10\nc5 = n // 5\nc1 = n % 5\nprint(c10 * 17 + c5 * 9 + c1 * 2)",
    testCases: [
      { id: "ba20-t1", input: "5", expectedOutput: "9", isHidden: false },
      { id: "ba20-t2", input: "11", expectedOutput: "19", isHidden: false },
      { id: "ba20-t3", input: "100", expectedOutput: "170", isHidden: true },
      { id: "ba20-t4", input: "9", expectedOutput: "17", isHidden: true }
    ]
  },
  {
    id: "ba-21",
    title: "Phân số nhỏ nhất",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2022", "Ước chung lớn nhất"],
    points: 30,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 Sơ khảo Quốc gia - Bài 2",
    problemStatement: "Cho 3 số nguyên dương A, B, C. Hãy chọn 2 số để tạo thành phân số nhỏ nhất, rút gọn phân số đó về tối giản rồi in ra tổng của tử số và mẫu số.",
    inputFormat: "3 số nguyên dương A, B, C (1 ≤ A, B, C ≤ 10^9).",
    outputFormat: "Tổng tử số + mẫu số của phân số tối giản nhỏ nhất.",
    constraints: "1 ≤ A, B, C ≤ 10^9",
    sampleCases: [
      { input: "3\n2\n4", output: "3", explanation: "Phân số nhỏ nhất là 2/4 = 1/2 → 1 + 2 = 3." }
    ],
    starterCode: "import math, sys\nnums = list(map(int, sys.stdin.read().split()))\n# TODO: Tìm phân số nhỏ nhất và rút gọn\n",
    hints: ["Phân số nhỏ nhất có tử là `min(nums)` và mẫu là `max(nums)`."],
    solutionExplanation: "Chia cả `mn = min(nums)` và `mx = max(nums)` cho `math.gcd(mn, mx)` rồi cộng lại.",
    sampleSolution: "import math, sys\nnums = list(map(int, sys.stdin.read().split()))\nmn, mx = min(nums), max(nums)\ng = math.gcd(mn, mx)\nprint(mn // g + mx // g)",
    testCases: [
      { id: "ba21-t1", input: "3\n2\n4", expectedOutput: "3", isHidden: false },
      { id: "ba21-t2", input: "5\n5\n5", expectedOutput: "2", isHidden: true },
      { id: "ba21-t3", input: "6\n10\n15", expectedOutput: "7", isHidden: true }
    ]
  },
  {
    id: "ba-22",
    title: "Đồng hồ (kim phút)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "THT 2025", "Toán thực tế"],
    points: 35,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 KV Miền Nam",
    problemStatement: "Ban đầu kim phút chỉ vào vạch phút thứ `a` (0 ≤ a < 60). Sau khi kim phút đi qua số 12 đúng `n` lần thì dừng lại ở vạch chỉ số `k` (từ 1 đến 11, tương ứng `k × 5` phút). Hỏi đã trôi qua bao nhiêu phút?",
    inputFormat: "3 số nguyên a, n, k.",
    outputFormat: "Số phút đã trôi qua.",
    constraints: "0 ≤ a < 60, n ≥ 1, 0 ≤ k ≤ 11",
    sampleCases: [
      { input: "1\n1\n3", output: "74", explanation: "Từ 1 đến 12 mất 59 phút, quay tiếp tới số 3 (15 phút) → 59 + 15 = 74." }
    ],
    starterCode: "import sys\na, n, k = map(int, sys.stdin.read().split())\n# TODO: Tính số phút trôi qua\n",
    hints: ["Lần đầu tới số 12 mất `60 - a` phút, thêm `(n - 1)` vòng đầy đủ 60 phút và cuối cùng `k * 5` phút."],
    solutionExplanation: "Tổng số phút = `(60 - a) + (n - 1) * 60 + k * 5`.",
    sampleSolution: "import sys\na, n, k = map(int, sys.stdin.read().split())\nprint((60 - a) + (n - 1) * 60 + k * 5)",
    testCases: [
      { id: "ba22-t1", input: "1\n1\n3", expectedOutput: "74", isHidden: false },
      { id: "ba22-t2", input: "0\n2\n0", expectedOutput: "120", isHidden: true },
      { id: "ba22-t3", input: "30\n1\n6", expectedOutput: "60", isHidden: true }
    ]
  },
  {
    id: "ba-23",
    title: "Tìm quả cân",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Tư duy", "Logarit"],
    points: 35,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Có N quả cân giống hệt nhau về hình dáng, trong đó có đúng 1 quả nặng hơn các quả còn lại. Với một chiếc cân đĩa hai bên, hỏi cần cân ít nhất bao nhiêu lần để chắc chắn tìm ra quả cân nặng hơn?",
    inputFormat: "Một số nguyên dương N (2 ≤ N ≤ 1000).",
    outputFormat: "Số lần cân ít nhất.",
    constraints: "2 ≤ N ≤ 1000",
    sampleCases: [
      { input: "5", output: "2", explanation: "Chia thành 2-2-1: cân 2 với 2 để xác định nhóm có quả nặng, cân tiếp 1 lần nữa là tìm ra." }
    ],
    starterCode: "n = int(input())\n# TODO: Tìm số k nhỏ nhất sao cho 3^k >= n\n",
    hints: ["Mỗi lần cân chia 3 nhóm nên sau k lần cân phân biệt được tối đa 3^k quả."],
    solutionExplanation: "Tìm số nguyên k nhỏ nhất sao cho `3 ** k >= N`.",
    sampleSolution: "n = int(input().strip())\nk = 0\np = 1\nwhile p < n:\n    p *= 3\n    k += 1\nprint(k)",
    testCases: [
      { id: "ba23-t1", input: "5", expectedOutput: "2", isHidden: false },
      { id: "ba23-t2", input: "3", expectedOutput: "1", isHidden: true },
      { id: "ba23-t3", input: "9", expectedOutput: "2", isHidden: true },
      { id: "ba23-t4", input: "10", expectedOutput: "3", isHidden: true },
      { id: "ba23-t5", input: "1000", expectedOutput: "7", isHidden: true }
    ]
  },
  {
    id: "ba-24",
    title: "Xếp que diêm (3 chữ số)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Dễ",
    tags: ["Đề thi Bảng A", "Tư duy", "Vét cạn"],
    points: 40,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Các chữ số trên đồng hồ điện tử 7 đoạn cần số que diêm lần lượt là:\n0→6, 1→2, 2→5, 3→5, 4→4, 5→5, 6→6, 7→3, 8→7, 9→6.\nCho một số có 3 chữ số N. Hãy tìm số có 3 chữ số nhỏ nhất và lớn nhất có cùng tổng số que diêm với N.",
    inputFormat: "Một số nguyên có 3 chữ số N (100 ≤ N ≤ 999).",
    outputFormat: "Dòng 1: số nhỏ nhất.\nDòng 2: số lớn nhất.",
    constraints: "100 ≤ N ≤ 999",
    sampleCases: [
      { input: "123", output: "104\n977", explanation: "123 dùng 2 + 5 + 5 = 12 que. Nhỏ nhất dùng 12 que là 104 (2+6+4), lớn nhất là 977 (6+3+3)." }
    ],
    starterCode: "sticks = [6, 2, 5, 5, 4, 5, 6, 3, 7, 6]\nn = input().strip()\n# TODO: Tìm min và max trong khoảng 100..999\n",
    hints: ["Chỉ có 900 số có 3 chữ số từ 100 đến 999 nên có thể duyệt hết rất nhanh!"],
    solutionExplanation: "Tính tổng que diêm của N, sau đó duyệt tất cả `x` từ 100 đến 999 có cùng tổng que diêm để tìm min và max.",
    sampleSolution: "sticks = [6, 2, 5, 5, 4, 5, 6, 3, 7, 6]\nn = int(input().strip())\ndef cnt(x):\n    return sum(sticks[int(c)] for c in str(x))\ntarget = cnt(n)\nmatches = [x for x in range(100, 1000) if cnt(x) == target]\nprint(matches[0])\nprint(matches[-1])",
    testCases: [
      { id: "ba24-t1", input: "123", expectedOutput: "104\n977", isHidden: false },
      { id: "ba24-t2", input: "888", expectedOutput: "888\n888", isHidden: true },
      { id: "ba24-t3", input: "111", expectedOutput: "111\n111", isHidden: true }
    ]
  }
];
