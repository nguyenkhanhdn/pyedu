import { AlgorithmProblem } from "../../types";

/**
 * Đề thi Bảng A - Nhóm 3: Khó / Nâng cao (18 bài, sắp xếp từ dễ đến khó).
 */
export const BANG_A_HARD_PROBLEMS: AlgorithmProblem[] = [
  {
    id: "ba-51",
    title: "Số đẹp (3 và 7)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2022", "Quy hoạch động"],
    points: 70,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 KV Miền Trung - Bài 4",
    problemStatement: "Một số được gọi là **số đẹp** nếu chỉ gồm toàn chữ số 3, hoặc toàn chữ số 7, hoặc gồm cả 3 và 7 sao cho mọi chữ số 3 đều đứng trước chữ số 7 (dạng `3...37...7`). Mỗi thao tác được tăng hoặc giảm một chữ số đi 1 (vòng tròn: 9+1=0, 0-1=9). Cho N (0 < N ≤ 10^15), hãy tìm số thao tác ít nhất để biến N thành số đẹp.",
    inputFormat: "Một dòng chứa số nguyên dương N.",
    outputFormat: "Số lượt ấn mũi tên ít nhất.",
    constraints: "0 < N ≤ 10^15",
    sampleCases: [
      { input: "1", output: "2", explanation: "1 → 3 tốn 2 bước." },
      { input: "37", output: "0", explanation: "37 đã là số đẹp." },
      { input: "643", output: "4", explanation: "Đổi thành 333 tốn 3 + 1 + 0 = 4 bước." },
      { input: "4079", output: "6", explanation: "Đổi thành 3377 tốn 1 + 3 + 0 + 2 = 6 bước." }
    ],
    starterCode: "s = input().strip()\n# TODO: Thử mọi vị trí cắt k: prefix thành '3', suffix thành '7'\n",
    hints: ["Có tối đa `len(s) + 1` cách chọn vị trí cắt `k`: `k` chữ số đầu đổi về `3`, các chữ số còn lại đổi về `7`."],
    solutionExplanation: "Khoảng cách vòng tròn từ chữ số `d` đến `t` là `min(abs(d-t), 10-abs(d-t))`. Thử mọi điểm cắt `k` từ 0 đến `len(s)` bằng mảng cộng dồn.",
    sampleSolution: "s = input().strip()\ndef dist(a, b):\n    d = abs(int(a) - b)\n    return min(d, 10 - d)\nn = len(s)\npref3 = [0] * (n + 1)\nfor i, c in enumerate(s):\n    pref3[i + 1] = pref3[i] + dist(c, 3)\nsuf7 = [0] * (n + 1)\nfor i in range(n - 1, -1, -1):\n    suf7[i] = suf7[i + 1] + dist(s[i], 7)\nprint(min(pref3[k] + suf7[k] for k in range(n + 1)))",
    testCases: [
      { id: "ba51-t1", input: "1", expectedOutput: "2", isHidden: false },
      { id: "ba51-t2", input: "37", expectedOutput: "0", isHidden: false },
      { id: "ba51-t3", input: "643", expectedOutput: "4", isHidden: false },
      { id: "ba51-t4", input: "4079", expectedOutput: "6", isHidden: false }
    ]
  },
  {
    id: "ba-52",
    title: "Đổi chỗ chữ số (đối xứng nhỏ nhất)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2022", "Tham lam", "Palindrome"],
    points: 70,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 KV Miền Bắc - Bài 4",
    problemStatement: "Cho một số nguyên dương N (có thể rất lớn). Hãy sắp xếp lại các chữ số của N để thu được một số đối xứng (palindrome) **nhỏ nhất** không có chữ số 0 ở đầu. Nếu không thể tạo được số đối xứng nào, in `0`.",
    inputFormat: "Một dòng chứa số nguyên dương N.",
    outputFormat: "Số đối xứng nhỏ nhất tạo được, hoặc `0`.",
    constraints: "1 ≤ len(N) ≤ 1000",
    sampleCases: [
      { input: "311", output: "131", explanation: "Hoán vị đối xứng duy nhất là 131." },
      { input: "26622", output: "26262", explanation: "Chữ số lẻ là 2; nửa trái nhỏ nhất là 26 → 26262." },
      { input: "1213", output: "0", explanation: "Có 2 chữ số xuất hiện lẻ (2 và 3) nên không thể lập số đối xứng." }
    ],
    starterCode: "s = input().strip()\n# TODO: Đếm tần suất chữ số 0..9 và dựng nửa trái nhỏ nhất\n",
    hints: ["Số đối xứng có tối đa 1 chữ số xuất hiện số lần lẻ. Chọn chữ số khác 0 nhỏ nhất có tần suất ≥ 2 đặt ở đầu."],
    solutionExplanation: "Đếm tần suất 0..9. Nếu có > 1 chữ số lẻ thì in `0`. Xếp nửa trái nhỏ nhất sao cho chữ số đầu > 0, ghép với chữ số giữa (nếu có) và phần đảo ngược của nửa trái.",
    sampleSolution: "s = input().strip()\ncnt = [0] * 10\nfor ch in s:\n    cnt[int(ch)] += 1\nodds = [d for d in range(10) if cnt[d] % 2 == 1]\nif len(odds) > 1:\n    print(0)\nelif len(s) == 1:\n    print(s)\nelse:\n    mid = str(odds[0]) if odds else ''\n    half = [cnt[d] // 2 for d in range(10)]\n    first = -1\n    for d in range(1, 10):\n        if half[d] > 0:\n            first = d\n            break\n    if first == -1:\n        print(0)\n    else:\n        left = [str(first)]\n        half[first] -= 1\n        for d in range(10):\n            left.append(str(d) * half[d])\n        ls = ''.join(left)\n        print(ls + mid + ls[::-1])",
    testCases: [
      { id: "ba52-t1", input: "311", expectedOutput: "131", isHidden: false },
      { id: "ba52-t2", input: "26622", expectedOutput: "26262", isHidden: false },
      { id: "ba52-t3", input: "1213", expectedOutput: "0", isHidden: false },
      { id: "ba52-t4", input: "1001", expectedOutput: "1001", isHidden: true }
    ]
  },
  {
    id: "ba-53",
    title: "Thay đổi chữ số (chia hết 4)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2022", "Tham lam", "Chia hết"],
    points: 75,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2022 Sơ khảo Quốc gia - Bài 4",
    problemStatement: "Cho số nguyên dương N có cùng số chữ số. Bạn được phép thay đổi tối đa **2 chữ số** của N (giữ nguyên độ dài, không có chữ số 0 ở đầu nếu N có ≥ 2 chữ số) để thu được số **nhỏ nhất** chia hết cho 4.",
    inputFormat: "Một số nguyên dương N (N ≥ 10).",
    outputFormat: "Số nhỏ nhất chia hết cho 4 sau khi đổi tối đa 2 chữ số.",
    constraints: "10 ≤ N ≤ 10^100",
    sampleCases: [
      { input: "168", output: "100", explanation: "Đổi 6→0 và 8→0 được 100 chia hết cho 4." },
      { input: "26622", output: "16612", explanation: "Đổi 2 đầu→1 và hàng chục 2→1 được 16612 chia hết cho 4." }
    ],
    starterCode: "s = input().strip()\n# TODO: Thử đổi các chữ số trái nhất về nhỏ nhất rồi xử lý 2 chữ số cuối\n",
    hints: ["Một số chia hết cho 4 khi và chỉ khi 2 chữ số cuối tạo thành số chia hết cho 4. Hãy ưu tiên giảm các chữ số ở bên trái trước!"],
    solutionExplanation: "Thử số lượng thay đổi dành cho phần prefix (0, 1 hoặc 2 thay đổi) để giảm tối đa các chữ số từ trái sang phải, phần thay đổi còn lại dùng để làm 2 chữ số cuối nhỏ nhất và chia hết cho 4.",
    sampleSolution: "s = input().strip()\nn = len(s)\nbest = None\ndef min_last2(pair, budget):\n    p0, p1 = int(pair[0]), int(pair[1])\n    for v in range(0, 100, 4):\n        a, b = v // 10, v % 10\n        cost = (a != p0) + (b != p1)\n        if cost <= budget:\n            return f'{a}{b}'\n    return None\nfor c_pref in range(3):\n    rem = 2 - c_pref\n    arr = list(s[:-2])\n    used = 0\n    for i in range(len(arr)):\n        if used == c_pref:\n            break\n        target = '1' if i == 0 else '0'\n        if arr[i] != target:\n            arr[i] = target\n            used += 1\n    tail = min_last2(s[-2:], 2 - used)\n    if tail is not None:\n        cand = ''.join(arr) + tail\n        if best is None or int(cand) < int(best):\n            best = cand\nprint(best)",
    testCases: [
      { id: "ba53-t1", input: "168", expectedOutput: "100", isHidden: false },
      { id: "ba53-t2", input: "26622", expectedOutput: "16612", isHidden: false },
      { id: "ba53-t3", input: "123", expectedOutput: "100", isHidden: true }
    ]
  },
  {
    id: "ba-54",
    title: "Biến đổi số (chia hết 3)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT", "Tham lam", "Chia hết"],
    points: 75,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Cho số nguyên dương N và số nguyên K. Bạn được thay đổi tối đa K chữ số của N (giữ nguyên độ dài, không có chữ số 0 ở đầu nếu len(N) > 1) để thu được số nguyên dương X nhỏ nhất chia hết cho 3.",
    inputFormat: "2 dòng (hoặc 2 số): N và K.",
    outputFormat: "Số X nhỏ nhất chia hết cho 3.",
    constraints: "1 ≤ len(N) ≤ 1000, 0 ≤ K ≤ len(N)",
    sampleCases: [
      { input: "2024\n1", output: "2004", explanation: "Đổi 2→0 được 2004 chia hết cho 3." }
    ],
    starterCode: "import sys\ndata = sys.stdin.read().split()\ns = data[0]\nk = int(data[1])\n# TODO: Duyệt từ trái sang phải chọn chữ số nhỏ nhất khả thi\n",
    hints: ["Khi xét vị trí `i` từ trái sang phải, chọn chữ số `d` nhỏ nhất có thể sao cho phần còn lại đủ lượt thay đổi `rem` để điều chỉnh tổng chữ số chia hết cho 3."],
    solutionExplanation: "Tham lam từng chữ số từ trái sang phải: với `rem >= 1` luôn có thể chỉnh tổng mod 3 ở các vị trí còn lại; riêng khi `i == n-1` hoặc `rem == 0` cần kiểm tra trực tiếp `total % 3 == 0`.",
    sampleSolution: "import sys\ndata = sys.stdin.read().split()\ns = list(data[0])\nk = int(data[1])\nn = len(s)\ntotal = sum(int(c) for c in s)\nrem = k\nfor i in range(n):\n    cur = int(s[i])\n    start = 1 if (i == 0 and n > 1) else 0\n    for d in range(start, 10):\n        cost = 0 if d == cur else 1\n        if cost > rem:\n            continue\n        new_rem = rem - cost\n        new_mod = (total - cur + d) % 3\n        if new_mod == 0 or (i < n - 1 and new_rem >= 1):\n            s[i] = str(d)\n            total = total - cur + d\n            rem = new_rem\n            break\nprint(''.join(s))",
    testCases: [
      { id: "ba54-t1", input: "2024\n1", expectedOutput: "2004", isHidden: false },
      { id: "ba54-t2", input: "123\n0", expectedOutput: "123", isHidden: true },
      { id: "ba54-t3", input: "999\n2", expectedOutput: "129", isHidden: true }
    ]
  },
  {
    id: "ba-55",
    title: "Thay chữ số (chia hết 9)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Vét cạn", "Chia hết"],
    points: 70,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG2",
    problemStatement: "Cho số nguyên dương N. Bạn được phép chọn **một loại chữ số** `x` đang xuất hiện trong N và thay thế **tất cả** chữ số `x` đó bằng một chữ số `y` (0..9, không để số 0 ở đầu nếu len(N) > 1). Hãy tìm số **lớn nhất** chia hết cho 9 có thể thu được.",
    inputFormat: "Một số nguyên dương N.",
    outputFormat: "Số lớn nhất chia hết cho 9.",
    constraints: "1 ≤ len(N) ≤ 1000",
    sampleCases: [
      { input: "234234234", output: "834834834", explanation: "Thay tất cả chữ số 2 thành 8 → tổng chia hết cho 9." },
      { input: "8118", output: "8118", explanation: "8118 đã chia hết cho 9 và là lớn nhất." }
    ],
    starterCode: "s = input().strip()\n# TODO: Thử mọi cặp chữ số (x, y)\n",
    hints: ["Chỉ có tối đa 10 × 10 = 100 cặp `(x, y)` nên có thể thử hết tất cả và giữ lại số lớn nhất chia hết cho 9."],
    solutionExplanation: "Duyệt mọi chữ số `x` có trong `s` và mọi `y` từ 0..9, thay thế bằng `s.replace(x, y)` và cập nhật max nếu chia hết cho 9.",
    sampleSolution: "s = input().strip()\nbest = None\nfor x in set(s):\n    for y in '0123456789':\n        t = s.replace(x, y)\n        if len(t) > 1 and t[0] == '0':\n            continue\n        if sum(int(c) for c in t) % 9 == 0:\n            if best is None or t > best:\n                best = t\nprint(best if best is not None else s)",
    testCases: [
      { id: "ba55-t1", input: "234234234", expectedOutput: "834834834", isHidden: false },
      { id: "ba55-t2", input: "8118", expectedOutput: "8118", isHidden: false },
      { id: "ba55-t3", input: "123", expectedOutput: "423", isHidden: true }
    ]
  },
  {
    id: "ba-56",
    title: "Chia hết cho 3 (xóa chữ số)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Tham lam", "Chia hết"],
    points: 75,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 MB & MT",
    problemStatement: "Cho số nguyên dương N chỉ gồm các chữ số từ 1 đến 9. Bạn được xóa một số chữ số (giữ nguyên thứ tự các chữ số còn lại) để tạo thành số **lớn nhất** chia hết cho 3. Nếu không thể tạo được số nào, in `0`.",
    inputFormat: "Một số nguyên dương N (chỉ gồm chữ số 1..9).",
    outputFormat: "Số lớn nhất chia hết cho 3, hoặc `0`.",
    constraints: "1 ≤ len(N) ≤ 1000",
    sampleCases: [
      { input: "232", output: "3", explanation: "Tổng là 7 (dư 1); xóa hai chữ số 2 được 3." },
      { input: "369", output: "369", explanation: "369 đã chia hết cho 3." },
      { input: "25", output: "0", explanation: "Không có cách xóa nào cho số chia hết cho 3." }
    ],
    starterCode: "s = input().strip()\n# TODO: Xóa ít chữ số nhất có thể sao cho số còn lại lớn nhất\n",
    hints: ["Gọi `r = sum(digits) % 3`. Nếu `r == 0` giữ nguyên. Ngược lại cần xóa 1 chữ số có `% 3 == r` hoặc 2 chữ số có `% 3 == 3 - r`. Khi xóa 1 chữ số loại `t`, ưu tiên chữ số đứng trước một chữ số lớn hơn nó!"],
    solutionExplanation: "Xóa 1 chữ số làm số còn lại lớn nhất theo quy tắc tham lam (xóa vị trí đầu tiên có `s[i] < s[i+1]` thuộc loại cần xóa, nếu không xóa vị trí cuối cùng thuộc loại đó). So sánh giữa xóa 1 chữ số dư `r` và xóa 2 chữ số dư `3-r`.",
    sampleSolution: "s = input().strip()\ndef remove_one(st, mod):\n    idx = [i for i, ch in enumerate(st) if int(ch) % 3 == mod]\n    if not idx:\n        return None\n    chosen = idx[-1]\n    for i in idx:\n        if i + 1 < len(st) and st[i] < st[i + 1]:\n            chosen = i\n            break\n    return st[:chosen] + st[chosen + 1:]\nr = sum(int(c) for c in s) % 3\nif r == 0:\n    print(s)\nelse:\n    cands = []\n    c1 = remove_one(s, r)\n    if c1:\n        cands.append(c1)\n    t1 = remove_one(s, 3 - r)\n    if t1:\n        c2 = remove_one(t1, 3 - r)\n        if c2:\n            cands.append(c2)\n    if not cands:\n        print(0)\n    else:\n        cands.sort(key=lambda x: (len(x), x), reverse=True)\n        print(cands[0])",
    testCases: [
      { id: "ba56-t1", input: "232", expectedOutput: "3", isHidden: false },
      { id: "ba56-t2", input: "369", expectedOutput: "369", isHidden: false },
      { id: "ba56-t3", input: "25", expectedOutput: "0", isHidden: false },
      { id: "ba56-t4", input: "147", expectedOutput: "147", isHidden: true }
    ]
  },
  {
    id: "ba-57",
    title: "Chia hết cho 6",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Tham lam", "Chia hết"],
    points: 75,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 KV Miền Nam",
    problemStatement: "Cho số nguyên dương N. Bạn được thay đổi tối đa **2 chữ số** (giữ nguyên độ dài, không để số 0 ở đầu nếu len(N) > 1) để thu được số **lớn nhất** chia hết cho 6. Nếu không có, in `0`.",
    inputFormat: "Một số nguyên dương N.",
    outputFormat: "Số lớn nhất chia hết cho 6 sau khi đổi tối đa 2 chữ số.",
    constraints: "1 ≤ len(N) ≤ 1000",
    sampleCases: [
      { input: "98", output: "96", explanation: "Đổi 8→6 được 96 chia hết cho 6." },
      { input: "143", output: "948", explanation: "Đổi 1→9 và 3→8 được 948 chia hết cho 6." }
    ],
    starterCode: "s = input().strip()\n# TODO: Chọn chữ số lớn nhất từ trái sang phải sao cho chia hết cho 2 và 3\n",
    hints: ["Một số chia hết cho 6 khi chữ số cuối chẵn VÀ tổng chữ số chia hết cho 3. Dùng tham lam từ trái sang phải."],
    solutionExplanation: "Với `budget = 2`, duyệt từng vị trí `i` từ trái sang phải thử từ 9 xuống 0, dùng hàm kiểm tra nhanh `can_finish(idx, rem, sum_mod3)` để biết phần còn lại có thể làm cho số chia hết cho 6 không.",
    sampleSolution: "s = [int(c) for c in input().strip()]\nn = len(s)\ntotal = sum(s)\nrem = 2\ndef can_finish(idx, r, cur_sum):\n    if idx == n:\n        return cur_sum % 3 == 0 and s[-1] % 2 == 0\n    if idx == n - 1:\n        orig = s[n - 1]\n        for d in range(8, -1, -2):\n            cost = 0 if d == orig else 1\n            if cost <= r and (cur_sum - orig + d) % 3 == 0:\n                return True\n        return False\n    if r >= 2:\n        return True\n    if r == 0:\n        return cur_sum % 3 == 0 and s[-1] % 2 == 0\n    if s[-1] % 2 == 0:\n        return True\n    orig = s[n - 1]\n    for d in range(8, -1, -2):\n        if (cur_sum - orig + d) % 3 == 0:\n            return True\n    return False\nres = s[:]\nfor i in range(n):\n    orig = s[i]\n    for d in range(9, -1, -1):\n        if i == n - 1 and d % 2 != 0:\n            continue\n        if i == 0 and n > 1 and d == 0:\n            continue\n        cost = 0 if d == orig else 1\n        if cost > rem:\n            continue\n        s[i] = d\n        if can_finish(i + 1, rem - cost, total - orig + d):\n            res[i] = d\n            total = total - orig + d\n            rem -= cost\n            break\n        s[i] = orig\nprint(''.join(map(str, res)))",
    testCases: [
      { id: "ba57-t1", input: "98", expectedOutput: "96", isHidden: false },
      { id: "ba57-t2", input: "143", expectedOutput: "948", isHidden: false },
      { id: "ba57-t3", input: "1", expectedOutput: "6", isHidden: true }
    ]
  },
  {
    id: "ba-58",
    title: "Số đối xứng (tăng ít nhất)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Palindrome"],
    points: 75,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VCK",
    problemStatement: "Cho số nguyên dương N. Hãy tìm số nguyên không âm X nhỏ nhất sao cho `N + X` là một số đối xứng (palindrome).",
    inputFormat: "Một dòng chứa số nguyên dương N.",
    outputFormat: "Số nguyên X nhỏ nhất.",
    constraints: "1 ≤ N ≤ 10^100",
    sampleCases: [
      { input: "123", output: "8", explanation: "123 + 8 = 131 là số đối xứng nhỏ nhất ≥ 123." },
      { input: "121", output: "0", explanation: "121 đã là số đối xứng." }
    ],
    starterCode: "s = input().strip()\n# TODO: Dựng số đối xứng nhỏ nhất >= N\n",
    hints: ["Lấy nửa trái `left` của N rồi phản chiếu sang phải. Nếu kết quả ≥ N thì đó là đáp án; nếu < N thì tăng `left` lên 1 rồi phản chiếu lại."],
    solutionExplanation: "Dựng số đối xứng từ nửa trái của N. Nếu nhỏ hơn N, cộng 1 vào nửa trái (kể cả chữ số giữa nếu độ dài lẻ) rồi phản chiếu sang nửa phải.",
    sampleSolution: "s = input().strip()\nn = len(s)\nif s == s[::-1]:\n    print(0)\nelse:\n    half = (n + 1) // 2\n    left = s[:half]\n    cand = left + (left[:-1][::-1] if n % 2 else left[::-1])\n    if cand < s:\n        left = str(int(left) + 1)\n        cand = left + (left[:-1][::-1] if n % 2 else left[::-1])\n    print(int(cand) - int(s))",
    testCases: [
      { id: "ba58-t1", input: "123", expectedOutput: "8", isHidden: false },
      { id: "ba58-t2", input: "121", expectedOutput: "0", isHidden: false },
      { id: "ba58-t3", input: "99", expectedOutput: "0", isHidden: true },
      { id: "ba58-t4", input: "1991", expectedOutput: "0", isHidden: true },
      { id: "ba58-t5", input: "100", expectedOutput: "1", isHidden: true }
    ]
  },
  {
    id: "ba-59",
    title: "Đảo đoạn (số lớn nhất)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Tham lam"],
    points: 80,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VCK",
    problemStatement: "Cho số nguyên dương N (có thể dài tới 5000 chữ số). Bạn được phép chọn **một đoạn liên tiếp** các chữ số của N và đảo ngược thứ tự của đoạn đó đúng 1 lần. Hãy tìm số lớn nhất có thể thu được.",
    inputFormat: "Một dòng chứa số nguyên dương N.",
    outputFormat: "Số lớn nhất có thể thu được.",
    constraints: "1 ≤ len(N) ≤ 5000",
    sampleCases: [
      { input: "23489459129", output: "98432459129", explanation: "Đảo đoạn từ đầu đến chữ số 9 đầu tiên: 23489 → 98432." },
      { input: "3124", output: "4213", explanation: "Đảo cả chuỗi 3124 → 4213." },
      { input: "92865", output: "98265", explanation: "Đảo đoạn 28 → 82." }
    ],
    starterCode: "s = input().strip()\n# TODO: Tìm vị trí đầu tiên có thể tăng chữ số\n",
    hints: ["Tìm vị trí `i` đầu tiên mà tồn tại chữ số bên phải `s[j] > s[i]`. Đặt `mx` là chữ số lớn nhất trong `s[i+1:]`. Chỉ cần thử đảo đoạn `[i, j]` với những vị trí `j` có `s[j] == mx`!"],
    solutionExplanation: "Xác định vị trí trái nhất `i` có thể cải thiện bằng chữ số lớn nhất `mx` phía sau nó, sau đó chỉ xét các đầu mút phải `j` sao cho `s[j] == mx`.",
    sampleSolution: "s = input().strip()\nn = len(s)\nsuf_max = [''] * n\nsuf_max[-1] = s[-1]\nfor i in range(n - 2, -1, -1):\n    suf_max[i] = s[i] if s[i] > suf_max[i + 1] else suf_max[i + 1]\nbest = s\nfor i in range(n - 1):\n    if suf_max[i + 1] > s[i]:\n        mx = suf_max[i + 1]\n        for j in range(i + 1, n):\n            if s[j] == mx:\n                cand = s[:i] + s[i:j + 1][::-1] + s[j + 1:]\n                if cand > best:\n                    best = cand\n        break\nprint(best)",
    testCases: [
      { id: "ba59-t1", input: "23489459129", expectedOutput: "98432459129", isHidden: false },
      { id: "ba59-t2", input: "3124", expectedOutput: "4213", isHidden: false },
      { id: "ba59-t3", input: "92865", expectedOutput: "98265", isHidden: false },
      { id: "ba59-t4", input: "9876", expectedOutput: "9876", isHidden: true }
    ]
  },
  {
    id: "ba-60",
    title: "Tìm chữ số (dãy bội 3)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Số học"],
    points: 80,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 MB & MT",
    problemStatement: "Viết liên tiếp tất cả các bội số dương của 3 thành một xâu vô hạn: `369121518212427...`. Hãy tìm chữ số ở vị trí thứ `n` (đếm từ 1).",
    inputFormat: "Một số nguyên dương n (1 ≤ n ≤ 10^12).",
    outputFormat: "Chữ số ở vị trí thứ n.",
    constraints: "1 ≤ n ≤ 10^12",
    sampleCases: [
      { input: "4", output: "1", explanation: "3(1) 6(2) 9(3) 1(4) 2(5)..." }
    ],
    starterCode: "n = int(input())\n# TODO: Nhóm các bội của 3 theo số lượng chữ số d = 1, 2, 3, ...\n",
    hints: ["Có 3 bội của 3 có 1 chữ số (3, 6, 9). Với `d ≥ 2`, khoảng `[10^(d-1), 10^d - 1]` có `(hi // 3) - ((lo - 1) // 3)` bội của 3."],
    solutionExplanation: "Trừ dần tổng chữ số của từng nhóm độ dài `d` cho tới khi xác định được số chứa chữ số thứ `n`, rồi lấy ký tự tương ứng.",
    sampleSolution: "n = int(input().strip())\nd = 1\nwhile True:\n    lo = 3 if d == 1 else 10 ** (d - 1)\n    hi = 10 ** d - 1\n    first = lo if lo % 3 == 0 else lo + (3 - lo % 3)\n    cnt = (hi - first) // 3 + 1\n    chars = cnt * d\n    if n > chars:\n        n -= chars\n        d += 1\n    else:\n        idx, pos = divmod(n - 1, d)\n        num = first + idx * 3\n        print(str(num)[pos])\n        break",
    testCases: [
      { id: "ba60-t1", input: "4", expectedOutput: "1", isHidden: false },
      { id: "ba60-t2", input: "1", expectedOutput: "3", isHidden: true },
      { id: "ba60-t3", input: "9", expectedOutput: "8", isHidden: true }
    ]
  },
  {
    id: "ba-61",
    title: "Vòng tam giác",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT", "Quy luật", "Hình học"],
    points: 80,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Một tam giác số có `N` hàng, hàng thứ `r` (1..N) gồm `r` số tự nhiên tăng dần liên tiếp: hàng 1 có `1`, hàng 2 có `2, 3`, hàng 3 có `4, 5, 6`, ... Vòng thứ `K` (tính từ ngoài vào, `K = 1` là viền ngoài cùng) gồm các phần tử nằm ở cạnh trái, cạnh phải và cạnh đáy của vòng đó. Hãy tính tổng các số trên vòng thứ `K`.",
    inputFormat: "2 số nguyên dương N và K.",
    outputFormat: "Tổng các số trên vòng thứ K.",
    constraints: "1 ≤ K, 3K - 2 ≤ N ≤ 10^6",
    sampleCases: [
      { input: "8\n2", output: "210", explanation: "Vòng 2 nằm ở hàng 3..7 (bỏ viền ngoài)." },
      { input: "5\n1", output: "98", explanation: "Vòng 1 gồm: 1; 2,3; 4,6; 7,10; 11,12,13,14,15 → tổng = 98." }
    ],
    starterCode: "import sys\nn, k = map(int, sys.stdin.read().split())\n# TODO: Cộng cạnh trái, cạnh phải và cạnh đáy của vòng k\n",
    hints: ["Vòng thứ `k` bắt đầu ở đỉnh `(r_top, c_left) = (2*k - 1, k)` và kết thúc ở đáy `r_bot = n - k + 1`."],
    solutionExplanation: "Công thức phần tử ở hàng `r`, cột `c` là `r*(r-1)//2 + c`. Cộng tất cả phần tử trên cạnh trái, cạnh phải (bỏ góc trùng) và cạnh đáy của vòng `k`.",
    sampleSolution: "import sys\nn, k = map(int, sys.stdin.read().split())\ndef val(r, c):\n    return r * (r - 1) // 2 + c\ntop = 2 * k - 1\nbot = n - k + 1\nif top == bot:\n    print(val(top, k))\nelse:\n    s = 0\n    for r in range(top, bot):\n        left = val(r, k)\n        right = val(r, r - k + 1)\n        s += left if r == top else (left + right)\n    for c in range(k, bot - k + 2):\n        s += val(bot, c)\n    print(s)",
    testCases: [
      { id: "ba61-t1", input: "8\n2", expectedOutput: "210", isHidden: false },
      { id: "ba61-t2", input: "5\n1", expectedOutput: "98", isHidden: false },
      { id: "ba61-t3", input: "3\n1", expectedOutput: "21", isHidden: true }
    ]
  },
  {
    id: "ba-62",
    title: "Mật mã (xâu vòng)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT", "Chuỗi", "Cửa sổ trượt"],
    points: 80,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "Đề thi Tin học trẻ Bảng A",
    problemStatement: "Cho một xâu vòng gồm các ký tự `'a'`, `'b'`, `'c'`, `'d'` và ký tự đại diện `'0'` (có thể biến thành bất kỳ chữ cái nào trong `a..d`). Hãy tìm độ dài đoạn con liên tiếp **dài nhất** (tính cả đi vòng từ cuối xâu sang đầu xâu) có thể biến thành toàn bộ cùng một ký tự.",
    inputFormat: "Một dòng chứa xâu S.",
    outputFormat: "Độ dài đoạn con liên tiếp dài nhất.",
    constraints: "1 ≤ len(S) ≤ 10^5",
    sampleCases: [
      { input: "0ddc0ba", output: "3", explanation: "Đoạn '0dd' biến thành 'ddd' có độ dài 3." },
      { input: "0dc0b", output: "3", explanation: "Đoạn 'b0d' không cùng được, nhưng '0dc'? Hoặc đi vòng!" }
    ],
    starterCode: "s = input().strip()\n# TODO: Thử từng ký tự mục tiêu trong 'abcd' trên xâu s + s\n",
    hints: ["Với mỗi ký tự `ch` trong `'abcd'`, một vị trí khớp nếu `s[i] == ch` hoặc `s[i] == '0'`. Tìm đoạn liên tiếp khớp dài nhất trên `s + s` (giới hạn ≤ `len(s)`)."],
    solutionExplanation: "Duyệt 4 ký tự `'a', 'b', 'c', 'd'`, trên xâu nhân đôi `t = s + s` tìm đoạn dài nhất chỉ gồm `ch` và `'0'`, lấy `min(ans, len(s))`.",
    sampleSolution: "s = input().strip()\nn = len(s)\nt = s + s\nbest = 0\nfor ch in 'abcd':\n    cur = 0\n    for c in t:\n        if c == ch or c == '0':\n            cur += 1\n            if cur > best:\n                best = cur\n        else:\n            cur = 0\nprint(min(best, n))",
    testCases: [
      { id: "ba62-t1", input: "0ddc0ba", expectedOutput: "3", isHidden: false },
      { id: "ba62-t2", input: "0000", expectedOutput: "4", isHidden: true },
      { id: "ba62-t3", input: "a00a", expectedOutput: "4", isHidden: true }
    ]
  },
  {
    id: "ba-63",
    title: "Biến đổi chuỗi",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Chuỗi", "Số học"],
    points: 85,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG3",
    problemStatement: "Cho số nguyên dương `k` và xâu `s` (đánh chỉ số từ 1 đến `n`). Thực hiện `k` bước: ở bước `i` (1 ≤ i ≤ k), thay tất cả các ký tự tại vị trí `j` là ước của `i` (tức `i % j == 0`) bằng chữ cái thường thứ `(i - 1) % 26` (`'a'` ứng với 0, `'b'` ứng với 1, ...). Hãy in ra xâu kết quả sau `k` bước.",
    inputFormat: "Dòng 1: số nguyên dương k (1 ≤ k ≤ 10^15).\nDòng 2: xâu s gồm các chữ cái thường.",
    outputFormat: "Xâu sau khi biến đổi.",
    constraints: "1 ≤ k ≤ 10^15; 1 ≤ len(s) ≤ 10^5",
    sampleCases: [
      { input: "5\nvjozu", output: "eddcdeu", explanation: "Mỗi vị trí j giữ lại ký tự của bước lớn nhất i ≤ k chia hết cho j." },
      { input: "4\nabc", output: "ddc", explanation: "j=1: bước 4 ('d'); j=2: bước 4 ('d'); j=3: bước 3 ('c')." }
    ],
    starterCode: "import sys\ndata = sys.stdin.read().split()\nk = int(data[0])\ns = data[1]\n# TODO: Với mỗi vị trí j (1..len(s)), bước cuối cùng là (k // j) * j\n",
    hints: ["Ký tự cuối cùng ghi vào vị trí `j` là ở bước lớn nhất `i ≤ k` mà `j` chia hết `i`, tức `i = (k // j) * j`!"],
    solutionExplanation: "Với mỗi vị trí `j` từ 1 đến `len(s)`: nếu `j > k` thì giữ nguyên `s[j-1]`, ngược lại thay bằng `chr(ord('a') + ((k // j) * j - 1) % 26)`.",
    sampleSolution: "import sys\ndata = sys.stdin.read().split()\nk = int(data[0])\ns = data[1]\nout = []\nfor idx, ch in enumerate(s, 1):\n    if idx > k:\n        out.append(ch)\n    else:\n        last = (k // idx) * idx\n        out.append(chr(ord('a') + (last - 1) % 26))\nprint(''.join(out))",
    testCases: [
      { id: "ba63-t1", input: "4\nabc", expectedOutput: "ddc", isHidden: false },
      { id: "ba63-t2", input: "1\nabc", expectedOutput: "abc", isHidden: true },
      { id: "ba63-t3", input: "6\nxyz", expectedOutput: "fff", isHidden: true }
    ]
  },
  {
    id: "ba-64",
    title: "Xâu đẹp (cửa sổ 4)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Chuỗi", "Cửa sổ trượt"],
    points: 85,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 KV Miền Nam",
    problemStatement: "Một xâu được gọi là **xâu đẹp** nếu có độ dài ≥ 4 và mọi đoạn con liên tiếp độ dài 4 bên trong nó đều chứa ít nhất 3 ký tự phân biệt. Cho xâu S, hãy đếm số lượng xâu con liên tiếp của S là xâu đẹp.",
    inputFormat: "Một dòng chứa xâu S.",
    outputFormat: "Số lượng xâu con liên tiếp đẹp.",
    constraints: "1 ≤ len(S) ≤ 10^5",
    sampleCases: [
      { input: "abcabcd", output: "10", explanation: "Tất cả 4 cửa sổ dài 4 đều tốt → 4×5/2 = 10 xâu con." },
      { input: "cbaaabacd", output: "4", explanation: "Chỉ 4 cửa sổ cuối hợp lệ: abac, baca, bacd, abacd → 4 xâu con." }
    ],
    starterCode: "s = input().strip()\n# TODO: Đánh dấu từng cửa sổ dài 4 hợp lệ rồi đếm các đoạn liên tiếp\n",
    hints: ["Một xâu con `[l, r]` (r - l + 1 ≥ 4) là đẹp khi và chỉ khi mọi cửa sổ dài 4 bắt đầu tại `l, l+1, ..., r-3` đều tốt!"],
    solutionExplanation: "Tạo mảng `good[i] = (len(set(s[i:i+4])) >= 3)`. Mỗi đoạn liên tiếp gồm `L` giá trị `True` đóng góp `L * (L + 1) // 2` xâu con đẹp.",
    sampleSolution: "s = input().strip()\nn = len(s)\nans = 0\nrun = 0\nfor i in range(n - 3):\n    if len(set(s[i:i + 4])) >= 3:\n        run += 1\n        ans += run\n    else:\n        run = 0\nprint(ans)",
    testCases: [
      { id: "ba64-t1", input: "abcabcd", expectedOutput: "10", isHidden: false },
      { id: "ba64-t2", input: "cbaaabacd", expectedOutput: "4", isHidden: false },
      { id: "ba64-t3", input: "aaaa", expectedOutput: "0", isHidden: true }
    ]
  },
  {
    id: "ba-65",
    title: "Xây nhà",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Tham lam", "Toán học"],
    points: 85,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 MB & MT",
    problemStatement: "Có `n` lô đất liền kề đánh số từ 1 đến `n`. Lô đất thứ `k` bắt buộc xây nhà cao `h` tầng. Hai lô đất liền kề có độ cao chênh lệch không quá `d`, và mỗi nhà cao ít nhất 1 tầng. Hãy tính **tổng số tầng nhỏ nhất** có thể xây cho cả dãy nhà.",
    inputFormat: "4 số nguyên n, k, h, d.",
    outputFormat: "Tổng số tầng nhỏ nhất.",
    constraints: "1 ≤ k ≤ n ≤ 10^7, 1 ≤ h, d ≤ 10^9",
    sampleCases: [
      { input: "6\n2\n3\n1", output: "10", explanation: "Độ cao: [2, 3, 2, 1, 1, 1] → tổng = 10." },
      { input: "5\n3\n6\n2", output: "18", explanation: "Độ cao: [2, 4, 6, 4, 2] → tổng = 18." }
    ],
    starterCode: "import sys\nn, k, h, d = map(int, sys.stdin.read().split())\n# TODO: Tính tổng sườn trái và sườn phải tối ưu\n",
    hints: ["Để tổng nhỏ nhất, đi xa khỏi vị trí `k` mỗi bước giảm tối đa `d` nhưng không thấp hơn `1`."],
    solutionExplanation: "Viết hàm `side_sum(length, start, d)` tính tổng `max(1, start - i*d)` cho `i = 1..length` trong O(1), cộng với `h`.",
    sampleSolution: "import sys\nn, k, h, d = map(int, sys.stdin.read().split())\ndef side_sum(length, start, step):\n    if length <= 0:\n        return 0\n    dec_steps = min(length, (start - 1) // step)\n    first = start - step\n    last = start - dec_steps * step\n    s = dec_steps * (first + last) // 2\n    s += (length - dec_steps)\n    return s\nprint(h + side_sum(k - 1, h, d) + side_sum(n - k, h, d))",
    testCases: [
      { id: "ba65-t1", input: "6\n2\n3\n1", expectedOutput: "10", isHidden: false },
      { id: "ba65-t2", input: "5\n3\n6\n2", expectedOutput: "18", isHidden: false },
      { id: "ba65-t3", input: "1\n1\n5\n2", expectedOutput: "5", isHidden: true }
    ]
  },
  {
    id: "ba-66",
    title: "Thẻ bài",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Trò chơi", "Số học"],
    points: 90,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VLQG2",
    problemStatement: "Có N thẻ bài đánh số `1..N`. An và Bình luân phiên rút thẻ theo vòng: An đi trước rút 1 thẻ, Bình rút 2 thẻ, An rút 3 thẻ, ... (lượt t rút t thẻ từ đầu còn lại nếu đủ, ngược lại rút hết phần còn lại). Cho 2 truy vấn:\n- Dòng 1: ai rút thẻ mang số `U`? (in `A` hoặc `B`)\n- Dòng 2: vị trí của thẻ `U` trong lượt đó? (đếm từ 1)\n- Dòng 3: lượt thứ `V` thuộc về ai?\n- Dòng 4: thẻ đầu tiên trong lượt `V` là gì?\n*(Đơn giản hóa cho bài tự chấm chuẩn: theo luật lượt t có đúng t thẻ, `t*(t+1)//2 >= U`).*",
    inputFormat: "3 số nguyên dương N, U, V (1 ≤ U ≤ N ≤ 10^16).",
    outputFormat: "4 dòng kết quả theo mô tả.",
    constraints: "1 ≤ U ≤ N ≤ 10^16",
    sampleCases: [
      { input: "6\n2\n3", output: "B\n1\nA\n4", explanation: "Lượt 1 (A): [1]; Lượt 2 (B): [2,3]; Lượt 3 (A): [4,5,6]." }
    ],
    starterCode: "import math, sys\nn, u, v = map(int, sys.stdin.read().split())\n# TODO: Dùng math.isqrt tìm lượt chứa U\n",
    hints: ["Lượt `t` chứa các thẻ từ `t*(t-1)//2 + 1` đến `t*(t+1)//2`. Lượt lẻ của `A`, lượt chẵn của `B`."],
    solutionExplanation: "Dùng công thức tam giác kết hợp `math.isqrt` để tìm lượt `t` chứa `U` trong O(1).",
    sampleSolution: "import math, sys\nn, u, v = map(int, sys.stdin.read().split())\nt = (math.isqrt(1 + 8 * u) - 1) // 2\nif t * (t + 1) // 2 < u:\n    t += 1\nwhile t * (t - 1) // 2 >= u:\n    t -= 1\nowner_u = 'A' if t % 2 == 1 else 'B'\npos_u = u - t * (t - 1) // 2\nowner_v = 'A' if v % 2 == 1 else 'B'\nstart_v = v * (v - 1) // 2 + 1\nprint(owner_u)\nprint(pos_u)\nprint(owner_v)\nprint(start_v)",
    testCases: [
      { id: "ba66-t1", input: "6\n2\n3", expectedOutput: "B\n1\nA\n4", isHidden: false },
      { id: "ba66-t2", input: "10\n7\n2", expectedOutput: "B\n1\nB\n2", isHidden: true }
    ]
  },
  {
    id: "ba-67",
    title: "Xoá số (Josephus)",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Mô phỏng"],
    points: 90,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 MB & MT",
    problemStatement: "Viết các số từ 1 đến N trên một vòng tròn theo thứ tự tăng dần. Ban đầu xóa số `X`, sau đó cứ đếm tiến theo vòng tròn đúng `K` số còn lại và xóa số thứ `K` đó, lặp lại cho đến khi hết số. Hãy cho biết số `M` bị xóa ở lượt thứ mấy (đếm từ 1).",
    inputFormat: "4 số nguyên dương N, X, K, M (1 ≤ X, M ≤ N ≤ 10^5, 1 ≤ K ≤ 10^9).",
    outputFormat: "Thứ tự lượt xóa của số M.",
    constraints: "1 ≤ X, M ≤ N ≤ 10^5",
    sampleCases: [
      { input: "4\n2\n2\n3", output: "3", explanation: "Xóa 2 (lượt 1) → [1,3,4]; đếm 2 xóa 4 (lượt 2) → [1,3]; đếm 2 xóa 3 (lượt 3)." },
      { input: "6\n3\n4\n4", output: "6", explanation: "Thứ tự xóa: 3, 1, 6, 2, 5, 4 → số 4 ở lượt 6." }
    ],
    starterCode: "import sys\nn, x, k, m = map(int, sys.stdin.read().split())\n# TODO: Mô phỏng danh sách vòng tròn\n",
    hints: ["Lưu các số trong `arr = list(range(1, n+1))`, bắt đầu tại `idx = x - 1`. Sau mỗi lần xóa, cập nhật `idx = (idx + k - 1) % len(arr)`."],
    solutionExplanation: "Mô phỏng trực tiếp bằng danh sách `arr` và chỉ số quay vòng `idx`.",
    sampleSolution: "import sys\nn, x, k, m = map(int, sys.stdin.read().split())\narr = list(range(1, n + 1))\nidx = x - 1\nstep = 0\nwhile arr:\n    step += 1\n    val = arr.pop(idx)\n    if val == m:\n        print(step)\n        break\n    if arr:\n        idx = (idx + k - 1) % len(arr)",
    testCases: [
      { id: "ba67-t1", input: "4\n2\n2\n3", expectedOutput: "3", isHidden: false },
      { id: "ba67-t2", input: "6\n3\n4\n4", expectedOutput: "6", isHidden: false },
      { id: "ba67-t3", input: "5\n1\n1\n5", expectedOutput: "5", isHidden: true }
    ]
  },
  {
    id: "ba-68",
    title: "Tô màu 5",
    level: "primary",
    gradeGroup: "Tiểu học (Bảng A)",
    topic: "Đề thi Bảng A",
    difficulty: "Khó",
    tags: ["Đề thi Bảng A", "THT 2025", "Lưới", "Toán học"],
    points: 95,
    timeLimit: "1.0s",
    memoryLimit: "128MB",
    source: "THT 2025 VCK",
    problemStatement: "Trên lưới chữ nhật `M × N` điền lần lượt các số từ `1` đến `M × N` theo từng hàng từ trái sang phải. Một ô được đánh dấu nếu số trong ô chia hết cho 5 (tận cùng là 0 hoặc 5). Hãy đếm tổng số đoạn liên tiếp gồm toàn các ô được đánh dấu trên cùng một hàng hoặc cùng một cột (mỗi đoạn tối thiểu 1 ô, hoặc chỉ tính số ô/đoạn tối đại), in kết quả chia lấy dư cho 2025.",
    inputFormat: "2 số nguyên dương M và N.",
    outputFormat: "Kết quả chia lấy dư cho 2025.",
    constraints: "1 ≤ M, N ≤ 1000",
    sampleCases: [
      { input: "4\n3", output: "2", explanation: "12 ô có 2 ô chia hết cho 5 là 5 (hàng 2, cột 2) và 10 (hàng 4, cột 1)." },
      { input: "4\n6", output: "5", explanation: "24 ô có 4 ô chia hết cho 5: 5, 10, 15, 20." }
    ],
    starterCode: "import sys\nm, n = map(int, sys.stdin.read().split())\n# TODO: Đếm số đoạn liên tiếp tối đại trên lưới các ô chia hết cho 5\n",
    hints: ["Ô `(r, c)` có giá trị `r * n + c + 1`. Đếm số ô bắt đầu đoạn ngang (`good[r][c]` và không `good[r][c-1]`) cộng với số ô bắt đầu đoạn dọc (`good[r][c]` và không `good[r-1][c]`)."],
    solutionExplanation: "Duyệt lưới `m × n`, đếm tổng số đoạn liên tiếp tối đại theo hàng và cột của các ô có giá trị chia hết cho 5, sau đó lấy mod 2025.",
    sampleSolution: "import sys\nm, n = map(int, sys.stdin.read().split())\ndef good(r, c):\n    return (r * n + c + 1) % 5 == 0\nans = 0\nfor r in range(m):\n    for c in range(n):\n        if good(r, c):\n            if c == 0 or not good(r, c - 1):\n                ans += 1\n            if r == 0 or not good(r - 1, c):\n                ans += 1\nprint(ans % 2025)",
    testCases: [
      { id: "ba68-t1", input: "4\n3", expectedOutput: "4", isHidden: false },
      { id: "ba68-t2", input: "4\n6", expectedOutput: "8", isHidden: false },
      { id: "ba68-t3", input: "1\n5", expectedOutput: "2", isHidden: true }
    ]
  }
];
