import { Module } from "../../types";

export const TOPIC_14_NUMPY: Module = {
  id: "topic-14",
  title: "Chủ đề 14: Thư viện NumPy (Mảng & Tính toán khoa học)",
  description: "Làm chủ mảng đa chiều ndarray, cắt lát, kiểu dữ liệu, copy/view, biến đổi kích thước reshape, lọc dữ liệu, sinh số ngẫu nhiên và các hàm phổ quát (ufuncs) theo chuẩn W3Schools.",
  iconName: "Grid",
  order: 14,
  color: "from-sky-600 to-indigo-700",
  lessons: [
    {
      id: "t14-l1",
      moduleId: "topic-14",
      moduleTitle: "Chủ đề 14: Thư viện NumPy",
      order: 1,
      title: "Bài 1: Giới thiệu NumPy, Mảng ndarray, Chỉ mục, Cắt lát & Kiểu dữ liệu",
      description: "Khởi tạo mảng 0D/1D/2D/3D với np.array(), truy cập phần tử, cắt lát [start:end:step], kiểm tra dtype và ép kiểu astype().",
      durationMin: 25,
      xpReward: 70,
      theory: {
        summary: "**NumPy (Numerical Python)** là thư viện nền tảng cho tính toán khoa học với đối tượng mảng đa chiều `ndarray`, nhanh hơn Python `list` tới hàng chục lần nhờ lưu trữ liên tiếp trong bộ nhớ.",
        keyPoints: [
          "Nạp thư viện theo quy ước chuẩn: `import numpy as np`.",
          "Tạo mảng bằng `np.array(...)`: **0-D** (`42`), **1-D** (`[1, 2, 3]`), **2-D** (`[[1, 2], [3, 4]]`), **3-D** hoặc chỉ định số chiều `ndmin=5`.",
          "Truy cập phần tử: mảng 1-D dùng `arr[i]` (hỗ trợ chỉ số âm `arr[-1]`), mảng 2-D dùng `arr[hang, cot]`.",
          "Cắt lát (**Slicing**): `arr[start:end:step]` (mặc định `start=0`, `end=len`, `step=1`). Với mảng 2-D: `arr[hang, cot_bat_dau:cot_ket_thuc]`.",
          "Kiểu dữ liệu (**dtype**): `arr.dtype` cho biết kiểu (`int64`, `float64`, `bool`, `U...`); tạo sẵn kiểu bằng `dtype='f'` hoặc chuyển kiểu tạo mảng mới bằng `arr.astype('i')`."
        ],
        conceptIllustration: {
          type: "table",
          title: "Các thao tác nền tảng trên ndarray",
          description: "So sánh cách tạo mảng, lấy chỉ mục, cắt lát và ép kiểu trong NumPy",
          visualData: {
            table: [
              { op: "np.array([[1, 2], [3, 4]])", meaning: "Tạo mảng 2 chiều (ma trận 2×2)", result: "ndim = 2" },
              { op: "arr[1, 0]", meaning: "Lấy phần tử ở hàng 1, cột 0", result: "3" },
              { op: "arr[1:4:2]", meaning: "Cắt từ chỉ số 1 đến 3, bước 2", result: "Mảng con" },
              { op: "arr.astype('i')", meaning: "Ép kiểu các phần tử sang số nguyên", result: "ndarray mới" }
            ]
          }
        },
        examples: [
          {
            title: "Ví dụ 1: Tạo mảng 0-D, 1-D, 2-D và kiểm tra số chiều (ndim)",
            explanation: "Thuộc tính `.ndim` trả về số chiều của mảng; hàm `np.zeros`, `np.ones`, `np.arange` giúp tạo nhanh mảng theo quy luật.",
            code: "import numpy as np\n\na0 = np.array(42)\na1 = np.array([10, 20, 30, 40])\na2 = np.array([[1, 2, 3], [4, 5, 6]])\na5 = np.array([1, 2], ndmin=5)\n\nprint('Số chiều:', a0.ndim, a1.ndim, a2.ndim, a5.ndim)\nprint('arange(1, 10, 2):', np.arange(1, 10, 2).tolist())",
            output: "Số chiều: 0 1 2 5\narange(1, 10, 2): [1, 3, 5, 7, 9]"
          },
          {
            title: "Ví dụ 2: Chỉ mục & Cắt lát trên mảng 1-D và 2-D",
            explanation: "Với mảng 2-D, dấu phẩy ngăn cách trục hàng và trục cột; chỉ số âm đếm từ cuối mảng.",
            code: "import numpy as np\n\na = np.array([10, 20, 30, 40, 50, 60])\nprint('Từ 1 đến 4:', a[1:5].tolist())\nprint('Bước nhảy 2:', a[::2].tolist())\n\nm = np.array([[1, 2, 3, 4], [5, 6, 7, 8]])\nprint('Hàng 1, cột 2:', int(m[1, 2]))\nprint('Cả 2 hàng, cột 1..2:', m[0:2, 1:3].tolist())",
            output: "Từ 1 đến 4: [20, 30, 40, 50]\nBước nhảy 2: [10, 30, 50]\nHàng 1, cột 2: 7\nCả 2 hàng, cột 1..2: [[2, 3], [6, 7]]"
          },
          {
            title: "Ví dụ 3: Kiểm tra dtype và ép kiểu bằng astype()",
            explanation: "Mã kiểu ngắn gọn của NumPy: `'i'` (integer), `'f'` (float), `'b'` (boolean), `'S'` (byte string), `'U'` (unicode string).",
            code: "import numpy as np\n\narr = np.array([1.2, 2.8, 0.0, 4.5])\nnew_int = arr.astype('i')\nnew_bool = new_int.astype(bool)\n\nprint('Gốc:', arr.dtype, arr.tolist())\nprint('Sang int:', new_int.dtype, new_int.tolist())\nprint('Sang bool:', new_bool.tolist())",
            output: "Gốc: float64 [1.2, 2.8, 0.0, 4.5]\nSang int: int32 [1, 2, 0, 4]\nSang bool: [True, True, False, True]"
          }
        ],
        multipleChoice: {
          question: "Cho `m = np.array([[10, 20, 30], [40, 50, 60]])`. Biểu thức `m[1, 1:3]` trả về kết quả nào?",
          options: ["[20, 30]", "[50, 60]", "[40, 50]", "[[20, 30], [50, 60]]"],
          correctIndex: 1,
          explanation: "Chỉ số `1` chọn hàng thứ hai `[40, 50, 60]`, sau đó `1:3` cắt từ chỉ số 1 đến 2 là `[50, 60]`."
        }
      },
      practice: {
        id: "t14-p1",
        title: "Bài 1: Cắt lát & Ép kiểu mảng NumPy",
        difficulty: "Cơ bản",
        problemStatement: "Viết chương trình sử dụng **NumPy**:\n- Dòng 1: Nhập dãy số thực cách nhau bởi dấu cách.\n- Dòng 2: Nhập hai số nguyên `l` và `r` (`0 <= l < r <= n`).\n\nHãy tạo mảng `ndarray` các số thực đó, ép kiểu toàn bộ mảng sang số nguyên (`astype(int)`), sau đó cắt lát từ chỉ số `l` đến `r - 1`.\nIn ra 2 dòng:\n- Dòng 1: Các phần tử của mảng đã cắt lát, cách nhau bởi 1 dấu cách.\n- Dòng 2: Tổng các phần tử trong đoạn vừa cắt.",
        inputFormat: "Dòng 1: Các số thực cách nhau bởi dấu cách.\nDòng 2: Hai số nguyên l và r.",
        outputFormat: "Dòng 1: Các số nguyên trong đoạn [l, r) cách nhau bởi dấu cách.\nDòng 2: Một số nguyên là tổng đoạn đó.",
        constraints: "1 <= n <= 1000; 0 <= l < r <= n.",
        sampleCases: [
          {
            input: "1.9 2.1 3.8 4.2 5.7\n1 4",
            output: "2 3 4\n9",
            explanation: "Ép sang int được [1, 2, 3, 4, 5]. Cắt [1:4] được [2, 3, 4], tổng bằng 9."
          }
        ],
        starterCode: `import numpy as np

arr = np.array(list(map(float, input().split())))
l, r = map(int, input().split())

# TODO: Ép kiểu sang int, cắt lát [l:r] và in kết quả theo yêu cầu
`,
        testCases: [
          {
            id: "t14-1-tc1",
            input: "1.9 2.1 3.8 4.2 5.7\n1 4",
            expectedOutput: "2 3 4\n9",
            isHidden: false,
            explanation: "Kiểm tra ép kiểu astype(int) và cắt lát [1:4]."
          },
          {
            id: "t14-1-tc2",
            input: "10.5 20.9 30.1\n0 3",
            expectedOutput: "10 20 30\n60",
            isHidden: true,
            explanation: "Cắt toàn bộ mảng."
          }
        ],
        hints: [
          "Dùng `int_arr = arr.astype(int)` để ép kiểu phần tử.",
          "Cắt đoạn bằng `sub = int_arr[l:r]`.",
          "In từng phần tử cách nhau bởi dấu cách: `print(*sub.tolist())` và tổng: `print(int(np.sum(sub)))`."
        ],
        sampleSolution: `import numpy as np

arr = np.array(list(map(float, input().split())))
l, r = map(int, input().split())

sub = arr.astype(int)[l:r]
print(*sub.tolist())
print(int(np.sum(sub)))`
      }
    },
    {
      id: "t14-l2",
      moduleId: "topic-14",
      moduleTitle: "Chủ đề 14: Thư viện NumPy",
      order: 2,
      title: "Bài 2: Copy vs View, Shape, Reshape, Duyệt, Nối & Tách mảng",
      description: "Phân biệt copy() và view(), xem hình dạng shape, đổi chiều reshape(-1), duyệt với nditer(), nối concatenate/hstack/vstack và tách array_split().",
      durationMin: 25,
      xpReward: 70,
      theory: {
        summary: "Nắm vững cách bộ nhớ NumPy hoạt động qua **Copy vs View**, đổi hình dạng mảng linh hoạt bằng **`shape`/`reshape`** và ghép/tách dữ liệu nhiều chiều.",
        keyPoints: [
          "`arr.copy()` tạo **bản sao độc lập** (`copy.base` là `None`): sửa bản sao không ảnh hưởng mảng gốc.",
          "`arr.view()` tạo **khung nhìn** (`view.base` trỏ về mảng gốc): sửa view sẽ làm thay đổi mảng gốc và ngược lại.",
          "`arr.shape` trả về tuple kích thước các chiều (ví dụ `(2, 3)`). `arr.reshape(r, c)` đổi hình dạng; truyền **`-1`** để NumPy tự tính chiều còn lại (`arr.reshape(-1)` để làm phẳng thành 1-D).",
          "Duyệt phần tử: dùng `np.nditer(arr)` để duyệt qua mọi phần tử vô hướng bất kể số chiều; `np.ndenumerate(arr)` lấy kèm tọa độ chỉ mục.",
          "Nối mảng: `np.concatenate((a, b), axis=0)`, `np.hstack()` (theo hàng ngang), `np.vstack()` (xếp dọc); tách mảng thành `k` phần bằng `np.array_split(arr, k)`."
        ],
        conceptIllustration: {
          type: "table",
          title: "Biến đổi cấu trúc mảng trong NumPy",
          description: "Các phương thức thường dùng để thao tác hình dạng và kết hợp mảng",
          visualData: {
            table: [
              { op: "a.copy() / a.view()", meaning: "Tạo bản sao riêng vs khung nhìn chung dữ liệu", result: ".base: None / gốc" },
              { op: "a.reshape(2, -1)", meaning: "Đổi thành 2 hàng, tự tính số cột", result: "Mảng 2-D" },
              { op: "np.nditer(a)", meaning: "Duyệt mọi phần tử qua nhiều chiều", result: "Iterator" },
              { op: "np.vstack((a, b))", meaning: "Xếp chồng mảng theo chiều dọc", result: "Mảng 2-D" },
              { op: "np.array_split(a, 3)", meaning: "Tách mảng thành 3 phần (không cần chia hết)", result: "List mảng" }
            ]
          }
        },
        examples: [
          {
            title: "Ví dụ 1: Phân biệt Copy và View qua thuộc tính .base",
            explanation: "Thay đổi `x` (copy) giữ nguyên `arr`, nhưng thay đổi `y` (view) sẽ làm thay đổi `arr`.",
            code: "import numpy as np\n\narr = np.array([1, 2, 3, 4])\nx = arr.copy()\ny = arr.view()\nx[0] = 99\ny[1] = 88\n\nprint('arr gốc:', arr.tolist())\nprint('x (copy):', x.tolist(), 'base:', x.base)\nprint('y (view):', y.tolist(), 'base là arr?', y.base is arr)",
            output: "arr gốc: [1, 88, 3, 4]\nx (copy): [99, 2, 3, 4] base: None\ny (view): [1, 88, 3, 4] base là arr? True"
          },
          {
            title: "Ví dụ 2: Shape, Reshape với -1 và Duyệt bằng nditer",
            explanation: "Có thể dùng `-1` ở tối đa một chiều khi gọi `reshape`. `reshape(-1)` làm phẳng mảng nhiều chiều thành 1-D.",
            code: "import numpy as np\n\narr = np.array([1, 2, 3, 4, 5, 6])\nmat = arr.reshape(2, -1)\nprint('Shape:', mat.shape)\nprint('Ma trận:', mat.tolist())\nprint('Duyệt nditer:', [int(v) for v in np.nditer(mat)])",
            output: "Shape: (2, 3)\nMa trận: [[1, 2, 3], [4, 5, 6]]\nDuyệt nditer: [1, 2, 3, 4, 5, 6]"
          },
          {
            title: "Ví dụ 3: Nối (hstack, vstack) và Tách mảng (array_split)",
            explanation: "`np.array_split` linh hoạt hơn `np.split` vì tự chia đều kể cả khi độ dài mảng không chia hết.",
            code: "import numpy as np\n\na = np.array([1, 2, 3])\nb = np.array([4, 5, 6])\nprint('Nối ngang:', np.hstack((a, b)).tolist())\nprint('Xếp dọc:', np.vstack((a, b)).tolist())\n\nparts = np.array_split(np.array([1, 2, 3, 4, 5]), 3)\nprint('Tách 3 phần:', [p.tolist() for p in parts])",
            output: "Nối ngang: [1, 2, 3, 4, 5, 6]\nXếp dọc: [[1, 2, 3], [4, 5, 6]]\nTách 3 phần: [[1, 2], [3, 4], [5]]"
          }
        ],
        multipleChoice: {
          question: "Cho mảng 1-D gồm 12 phần tử: `arr = np.arange(12)`. Lệnh `arr.reshape(3, -1).shape` trả về giá trị nào?",
          options: ["(3, 12)", "(3, 4)", "(4, 3)", "Báo lỗi vì không thể dùng -1"],
          correctIndex: 1,
          explanation: "Tổng số phần tử là 12; khi đặt số hàng là 3 và số cột là `-1`, NumPy tự tính số cột = 12 / 3 = 4, nên `shape` là `(3, 4)`."
        }
      },
      practice: {
        id: "t14-p2",
        title: "Bài 2: Reshape ma trận & Tổng theo hàng, cột",
        difficulty: "Trung bình",
        problemStatement: "Viết chương trình đọc:\n- Dòng 1: Hai số nguyên dương `r` và `c` (số hàng, số cột).\n- Dòng 2: `r * c` số nguyên cách nhau bởi dấu cách.\n\nHãy chuyển dãy số thành mảng 2-D kích thước `(r, c)` bằng `reshape(r, c)`, sau đó tính:\n- Dòng 1: Tổng các phần tử của từng hàng (`axis=1`), cách nhau bởi dấu cách.\n- Dòng 2: Tổng các phần tử của từng cột (`axis=0`), cách nhau bởi dấu cách.",
        inputFormat: "Dòng 1: Hai số nguyên r và c.\nDòng 2: r * c số nguyên cách nhau bởi dấu cách.",
        outputFormat: "Dòng 1: r số nguyên là tổng từng hàng.\nDòng 2: c số nguyên là tổng từng cột.",
        constraints: "1 <= r, c <= 100.",
        sampleCases: [
          {
            input: "2 3\n1 2 3 4 5 6",
            output: "6 15\n5 7 9",
            explanation: "Ma trận [[1, 2, 3], [4, 5, 6]] có tổng 2 hàng là 6, 15 và tổng 3 cột là 5, 7, 9."
          }
        ],
        starterCode: `import numpy as np

r, c = map(int, input().split())
vals = list(map(int, input().split()))

# TODO: Tạo mảng, reshape(r, c), tính tổng hàng (axis=1) và tổng cột (axis=0)
`,
        testCases: [
          {
            id: "t14-2-tc1",
            input: "2 3\n1 2 3 4 5 6",
            expectedOutput: "6 15\n5 7 9",
            isHidden: false,
            explanation: "Ma trận 2x3 cơ bản."
          },
          {
            id: "t14-2-tc2",
            input: "3 2\n10 20 30 40 50 60",
            expectedOutput: "30 70 110\n90 120",
            isHidden: true,
            explanation: "Ma trận 3x2."
          }
        ],
        hints: [
          "Tạo ma trận: `mat = np.array(vals).reshape(r, c)`.",
          "Tổng theo từng hàng: `mat.sum(axis=1)`.",
          "Tổng theo từng cột: `mat.sum(axis=0)`."
        ],
        sampleSolution: `import numpy as np

r, c = map(int, input().split())
vals = list(map(int, input().split()))
mat = np.array(vals).reshape(r, c)
print(*mat.sum(axis=1).tolist())
print(*mat.sum(axis=0).tolist())`
      }
    },
    {
      id: "t14-l3",
      moduleId: "topic-14",
      moduleTitle: "Chủ đề 14: Thư viện NumPy",
      order: 3,
      title: "Bài 3: Tìm kiếm, Sắp xếp, Lọc mảng & NumPy Random",
      description: "Tìm vị trí bằng np.where(), searchsorted(), sắp xếp với np.sort(), lọc điều kiện bằng mảng Boolean và sinh số ngẫu nhiên numpy.random.",
      durationMin: 25,
      xpReward: 70,
      theory: {
        summary: "Xử lý và trích xuất dữ liệu hiệu quả không cần vòng lặp bằng **`np.where`**, **`np.sort`**, **lọc Boolean (Boolean Mask)**, đồng thời sinh dữ liệu mô phỏng với **`numpy.random`**.",
        keyPoints: [
          "**Tìm kiếm**: `np.where(arr == val)` hoặc `np.where(arr % 2 == 0)` trả về tuple chứa mảng chỉ số thỏa mãn; `np.searchsorted(arr, val)` tìm vị trí chèn để mảng vẫn giữ thứ tự tăng.",
          "**Sắp xếp**: `np.sort(arr)` trả về bản sao đã sắp xếp tăng dần (mảng gốc không đổi; hỗ trợ cả số, chuỗi và mảng 2-D theo từng hàng).",
          "**Lọc dữ liệu (Filtering)**: tạo mảng điều kiện `mask = arr > 10` rồi trích xuất `arr[mask]` (hoặc viết gọn `arr[(arr > 10) & (arr % 2 == 0)]`).",
          "**NumPy Random (`from numpy import random`)**: `random.randint(100, size=(5))` (số nguyên ngẫu nhiên), `random.rand(5)` (số thực 0..1), `random.choice(ds, p=xac_suat, size=...)`.",
          "**Hoán vị & Phân phối**: `random.shuffle(arr)` (trộn tại chỗ), `random.permutation(arr)` (trả mảng mới), cùng các phân phối xác suất `normal()`, `binomial()`, `poisson()`, `uniform()`."
        ],
        conceptIllustration: {
          type: "syntax",
          title: "Lọc Boolean & Sắp xếp trong một dòng",
          description: "Biểu thức điều kiện tạo mặt nạ True/False để lấy ngay các phần tử đạt chuẩn",
          visualData: {
            codeSnippet: "arr = np.array([12, 5, 18, 3, 25])\nket_qua = np.sort(arr[arr >= 10])\nprint(ket_qua.tolist())",
            outputPreview: "[12, 18, 25]",
            explanation: "Mặt nạ arr >= 10 là [True, False, True, False, True], sau đó np.sort sắp xếp tăng dần."
          }
        },
        examples: [
          {
            title: "Ví dụ 1: Tìm vị trí với where() và searchsorted()",
            explanation: "`np.where` trả về tuple `(array_indices,)`; dùng `[0]` để lấy mảng chỉ số.",
            code: "import numpy as np\n\narr = np.array([1, 2, 3, 4, 5, 4, 4])\nvi_tri = np.where(arr == 4)[0]\nprint('Vị trí số 4:', vi_tri.tolist())\n\nsorted_arr = np.array([6, 7, 8, 9])\nprint('Vị trí chèn 7:', int(np.searchsorted(sorted_arr, 7)))",
            output: "Vị trí số 4: [3, 5, 6]\nVị trí chèn 7: 1"
          },
          {
            title: "Ví dụ 2: Lọc dữ liệu bằng điều kiện kết hợp & Sắp xếp",
            explanation: "Khi kết hợp nhiều điều kiện trên mảng NumPy, dùng `&` (và), `|` (hoặc) kèm dấu ngoặc đơn quanh mỗi điều kiện.",
            code: "import numpy as np\n\ndiem = np.array([4.5, 8.2, 6.0, 9.5, 7.8, 5.0])\ngioi = np.sort(diem[diem >= 8.0])\nkha_hoac_chan = diem[(diem >= 6.0) & (diem < 8.0)]\n\nprint('Điểm giỏi tăng dần:', gioi.tolist())\nprint('Điểm khá:', kha_hoac_chan.tolist())",
            output: "Điểm giỏi tăng dần: [8.2, 9.5]\nĐiểm khá: [6.0, 7.8]"
          },
          {
            title: "Ví dụ 3: Sinh số ngẫu nhiên & Phân phối với numpy.random",
            explanation: "Đặt `np.random.seed(42)` khi cần kết quả ngẫu nhiên có thể tái lập giống nhau mỗi lần chạy.",
            code: "import numpy as np\n\nnp.random.seed(42)\nx = np.random.randint(1, 100, size=5)\ny = np.random.choice([10, 20, 30], p=[0.2, 0.5, 0.3], size=4)\nz = np.round(np.random.normal(loc=50, scale=5, size=3), 2)\n\nprint('Ngẫu nhiên:', x.tolist())\nprint('Chọn có xác suất:', y.tolist())\nprint('Phân phối chuẩn:', z.tolist())",
            output: "Ngẫu nhiên: [52, 93, 15, 72, 61]\nChọn có xác suất: [20, 20, 20, 10]\nPhân phối chuẩn: [57.9, 53.84, 47.65]"
          }
        ],
        multipleChoice: {
          question: "Trong NumPy, để lọc các phần tử vừa lớn hơn 5 vừa nhỏ hơn 15 từ mảng `arr`, cách viết nào đúng cú pháp?",
          options: [
            "arr[arr > 5 and arr < 15]",
            "arr[(arr > 5) & (arr < 15)]",
            "arr[arr > 5 && arr < 15]",
            "np.filter(arr, 5, 15)"
          ],
          correctIndex: 1,
          explanation: "Với mảng Boolean của NumPy, phải dùng toán tử bit `&` (AND) hoặc `|` (OR) và đặt mỗi điều kiện so sánh trong ngoặc đơn."
        }
      },
      practice: {
        id: "t14-p3",
        title: "Bài 3: Lọc và Sắp xếp mảng bằng NumPy",
        difficulty: "Cơ bản",
        problemStatement: "Viết chương trình sử dụng NumPy:\n- Dòng 1: Nhập dãy số nguyên cách nhau bởi dấu cách.\n- Dòng 2: Nhập ngưỡng nguyên `k`.\n\nHãy lọc lấy các phần tử có giá trị **lớn hơn hoặc bằng `k`** và sắp xếp tăng dần bằng `np.sort()`.\n- Nếu có ít nhất 1 phần tử thỏa mãn, in các phần tử đó trên 1 dòng, cách nhau bởi dấu cách.\n- Nếu không có phần tử nào, in ra `EMPTY`.",
        inputFormat: "Dòng 1: Các số nguyên cách nhau bởi dấu cách.\nDòng 2: Số nguyên k.",
        outputFormat: "Một dòng các số thỏa mãn theo thứ tự tăng dần, hoặc EMPTY.",
        constraints: "1 <= số lượng phần tử <= 1000.",
        sampleCases: [
          {
            input: "12 3 25 7 10 1\n10",
            output: "10 12 25",
            explanation: "Các phần tử >= 10 là 12, 25, 10; sắp xếp tăng dần thành 10 12 25."
          }
        ],
        starterCode: `import numpy as np

arr = np.array(list(map(int, input().split())))
k = int(input())

# TODO: Lọc các phần tử >= k, sắp xếp tăng dần và in kết quả (hoặc EMPTY)
`,
        testCases: [
          {
            id: "t14-3-tc1",
            input: "12 3 25 7 10 1\n10",
            expectedOutput: "10 12 25",
            isHidden: false,
            explanation: "Lọc và sắp xếp chuẩn."
          },
          {
            id: "t14-3-tc2",
            input: "1 2 3 4\n10",
            expectedOutput: "EMPTY",
            isHidden: true,
            explanation: "Không có phần tử nào đạt ngưỡng."
          }
        ],
        hints: [
          "Lọc và sắp xếp: `res = np.sort(arr[arr >= k])`.",
          "Kiểm tra rỗng bằng `if res.size == 0: print('EMPTY')`."
        ],
        sampleSolution: `import numpy as np

arr = np.array(list(map(int, input().split())))
k = int(input())

res = np.sort(arr[arr >= k])
if res.size == 0:
    print("EMPTY")
else:
    print(*res.tolist())`
      }
    },
    {
      id: "t14-l4",
      moduleId: "topic-14",
      moduleTitle: "Chủ đề 14: Thư viện NumPy",
      order: 4,
      title: "Bài 4: Hàm phổ quát (ufuncs) — Vector hóa & Phép toán tập hợp",
      description: "Thực hiện phép toán vector hóa (add, multiply, divide), làm tròn (around, floor, ceil), logarit, tổng/tích tích lũy (cumsum, diff) và tập hợp (unique, intersect1d, union1d).",
      durationMin: 25,
      xpReward: 70,
      theory: {
        summary: "**ufuncs (Universal Functions)** là các hàm NumPy thực thi trực tiếp trên từng phần tử của `ndarray` (**vector hóa**), giúp bỏ hoàn toàn vòng lặp `for` chậm chạp trong Python.",
        keyPoints: [
          "**Vector hóa & Tạo ufunc riêng**: có thể cộng trực tiếp `a + b` hoặc `np.add(a, b)`. Muốn biến hàm Python thường thành ufunc, dùng `np.frompyfunc(ham, so_vao, so_ra)`.",
          "**Số học & Làm tròn**: `np.add`, `np.subtract`, `np.multiply`, `np.divide`, `np.power`, `np.mod`; làm tròn với `np.trunc`/`np.fix` (bỏ phần thập phân), `np.around(x, 2)`, `np.floor()`, `np.ceil()`.",
          "**Tổng, tích, hiệu & Logarit**: `np.sum()`, `np.cumsum()` (tổng cộng dồn), `np.prod()` (tích), `np.diff()` (hiệu giữa 2 phần tử liên tiếp); `np.log()`, `np.log2()`, `np.log10()`.",
          "**Phép toán tập hợp (Set Operations)** trên mảng 1-D: `np.unique()` (lọc trùng), `np.union1d(a, b)` (hợp), `np.intersect1d(a, b)` (giao), `np.setdiff1d(a, b)` (hiệu)."
        ],
        conceptIllustration: {
          type: "table",
          title: "Nhóm hàm ufunc phổ biến trong NumPy",
          description: "Các hàm xử lý từng phần tử và gộp mảng nhanh bằng C vectorization",
          visualData: {
            table: [
              { op: "np.add(a, b) / np.multiply(a, b)", meaning: "Cộng / nhân từng phần tử tương ứng", result: "ndarray" },
              { op: "np.around(x, 2) / np.floor(x)", meaning: "Làm tròn 2 chữ số / làm tròn xuống", result: "ndarray" },
              { op: "np.cumsum(a) / np.diff(a)", meaning: "Tổng cộng dồn / hiệu phần tử kề nhau", result: "ndarray" },
              { op: "np.intersect1d(a, b)", meaning: "Tìm phần tử chung đã sắp xếp (giao 2 mảng)", result: "ndarray 1-D" }
            ]
          }
        },
        examples: [
          {
            title: "Ví dụ 1: Số học vector hóa và Tự tạo ufunc với frompyfunc",
            explanation: "Không cần viết `for i in range(len(x))`, các hàm ufunc tự áp dụng đồng loạt cho mọi phần tử.",
            code: "import numpy as np\n\na = np.array([10, 20, 30, 40])\nb = np.array([2, 4, 5, 8])\nprint('Cộng:', np.add(a, b).tolist())\nprint('Chia:', np.divide(a, b).tolist())\n\nmy_add = np.frompyfunc(lambda x, y: x + y, 2, 1)\nprint('ufunc riêng:', my_add([1, 2, 3], [4, 5, 6]).tolist())",
            output: "Cộng: [12, 24, 35, 48]\nChia: [5.0, 5.0, 6.0, 5.0]\nufunc riêng: [5, 7, 9]"
          },
          {
            title: "Ví dụ 2: Làm tròn, Tổng cộng dồn (cumsum) và Hiệu (diff)",
            explanation: "`np.diff` tính hiệu `arr[i+1] - arr[i]`; `np.cumsum` rất hay dùng trong bài toán tổng tiền tố.",
            code: "import numpy as np\n\narr = np.array([3.1666, -3.667])\nprint('around(2):', np.around(arr, 2).tolist())\nprint('floor:', np.floor(arr).tolist(), '| ceil:', np.ceil(arr).tolist())\n\nday = np.array([2, 5, 9, 14])\nprint('cumsum:', np.cumsum(day).tolist())\nprint('diff:', np.diff(day).tolist())",
            output: "around(2): [3.17, -3.67]\nfloor: [3.0, -4.0] | ceil: [4.0, -3.0]\ncumsum: [2, 7, 16, 30]\ndiff: [3, 4, 5]"
          },
          {
            title: "Ví dụ 3: Phép toán tập hợp (unique, union1d, intersect1d, setdiff1d)",
            explanation: "Các hàm tập hợp luôn tự loại bỏ phần tử trùng lặp và trả về mảng 1-D đã sắp xếp tăng dần.",
            code: "import numpy as np\n\na = np.array([1, 2, 2, 3, 4])\nb = np.array([3, 4, 5, 6])\nprint('unique(a):', np.unique(a).tolist())\nprint('Hợp:', np.union1d(a, b).tolist())\nprint('Giao:', np.intersect1d(a, b).tolist())\nprint('Hiệu a \\ b:', np.setdiff1d(a, b).tolist())",
            output: "unique(a): [1, 2, 3, 4]\nHợp: [1, 2, 3, 4, 5, 6]\nGiao: [3, 4]\nHiệu a \\ b: [1, 2]"
          }
        ],
        multipleChoice: {
          question: "Cho mảng `a = np.array([10, 15, 25, 5])`. Kết quả của `np.diff(a).tolist()` là gì?",
          options: ["[5, 10, -20]", "[10, 25, 50, 55]", "[5, 10, 20]", "[-5, -10, 20]"],
          correctIndex: 0,
          explanation: "`np.diff(a)` tính hiệu từng cặp liên tiếp từ trái sang phải: `15-10=5`, `25-15=10`, `5-25=-20`."
        }
      },
      practice: {
        id: "t14-p4",
        title: "Bài 4: Thao tác vector hóa & Giao tập hợp bằng ufuncs",
        difficulty: "Trung bình",
        problemStatement: "Viết chương trình nhập 2 dãy số nguyên `a` và `b` có cùng độ dài (`2` dòng).\nDùng các hàm ufunc của NumPy để tính và in ra 3 dòng:\n- Dòng 1: Tổng từng cặp phần tử `np.add(a, b)`, cách nhau bởi dấu cách.\n- Dòng 2: Tích vô hướng của `a` và `b` (tổng của `np.multiply(a, b)`).\n- Dòng 3: Các phần tử chung của `a` và `b` (tăng dần, không trùng) bằng `np.intersect1d(a, b)`, cách nhau bởi dấu cách (nếu không có phần tử chung, in `NONE`).",
        inputFormat: "Dòng 1: Các số nguyên của mảng a.\nDòng 2: Các số nguyên của mảng b.",
        outputFormat: "Dòng 1: Mảng tổng phần tử.\nDòng 2: Tích vô hướng (một số nguyên).\nDòng 3: Các phần tử chung hoặc NONE.",
        constraints: "1 <= len(a) = len(b) <= 1000.",
        sampleCases: [
          {
            input: "1 2 3 4\n3 4 5 6",
            output: "4 6 8 10\n50\n3 4",
            explanation: "Cộng từng phần tử: [4, 6, 8, 10]. Tích vô hướng: 1*3 + 2*4 + 3*5 + 4*6 = 50. Giao: [3, 4]."
          }
        ],
        starterCode: `import numpy as np

a = np.array(list(map(int, input().split())))
b = np.array(list(map(int, input().split())))

# TODO: Tính tổng từng phần tử, tích vô hướng và giao 2 mảng bằng ufunc
`,
        testCases: [
          {
            id: "t14-4-tc1",
            input: "1 2 3 4\n3 4 5 6",
            expectedOutput: "4 6 8 10\n50\n3 4",
            isHidden: false,
            explanation: "Kiểm tra add, multiply/sum và intersect1d."
          },
          {
            id: "t14-4-tc2",
            input: "1 2\n10 20",
            expectedOutput: "11 22\n50\nNONE",
            isHidden: true,
            explanation: "Trường hợp hai mảng không có phần tử chung."
          }
        ],
        hints: [
          "Tổng từng phần tử: `np.add(a, b)`.",
          "Tích vô hướng: `int(np.sum(np.multiply(a, b)))`.",
          "Phần tử chung: `common = np.intersect1d(a, b)`."
        ],
        sampleSolution: `import numpy as np

a = np.array(list(map(int, input().split())))
b = np.array(list(map(int, input().split())))

print(*np.add(a, b).tolist())
print(int(np.sum(np.multiply(a, b))))
common = np.intersect1d(a, b)
print("NONE" if common.size == 0 else " ".join(map(str, common.tolist())))`
      }
    }
  ]
};
