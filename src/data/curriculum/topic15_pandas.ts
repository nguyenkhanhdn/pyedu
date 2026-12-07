import { Module } from "../../types";

export const TOPIC_15_PANDAS: Module = {
  id: "topic-15",
  title: "Chủ đề 15: Thư viện Pandas (Xử lý & Phân tích dữ liệu)",
  description: "Làm chủ Series, DataFrame, đọc/phân tích CSV & JSON, làm sạch dữ liệu (dropna, fillna, to_datetime, drop_duplicates), tính tương quan (corr) và vẽ biểu đồ (plot) theo chuẩn W3Schools.",
  iconName: "Table",
  order: 15,
  color: "from-teal-600 to-emerald-700",
  lessons: [
    {
      id: "t15-l1",
      moduleId: "topic-15",
      moduleTitle: "Chủ đề 15: Thư viện Pandas",
      order: 1,
      title: "Bài 1: Giới thiệu Pandas, Series & DataFrame",
      description: "Khởi tạo Series với nhãn index tùy chỉnh, tạo bảng 2 chiều DataFrame từ dictionary, truy xuất hàng bằng loc[] và iloc[].",
      durationMin: 25,
      xpReward: 70,
      theory: {
        summary: "**Pandas** là thư viện hàng đầu trong Python để phân tích, làm sạch và xử lý dữ liệu dạng bảng với hai cấu trúc cốt lõi: **`Series`** (cột dữ liệu 1-D kèm nhãn) và **`DataFrame`** (bảng dữ liệu 2-D gồm nhiều hàng và cột).",
        keyPoints: [
          "Nạp thư viện theo quy ước chuẩn: `import pandas as pd`.",
          "**`pd.Series(data, index=...)`**: Tương tự 1 cột trong Excel; mặc định đánh chỉ số từ `0, 1, 2...`, có thể gán nhãn tùy chỉnh (`index=['a', 'b']`) hoặc tạo trực tiếp từ `dict`.",
          "**`pd.DataFrame(data, index=...)`**: Bảng 2 chiều tạo từ dictionary dạng `{ten_cot: danh_sach_gia_tri}`.",
          "**Truy xuất hàng & cột**: `df['TenCot']` lấy ra 1 `Series`; `df.loc[nhan_hang]` lấy theo **tên nhãn** (hỗ trợ danh sách nhãn `df.loc[['day1', 'day2']]`); `df.iloc[vi_tri]` lấy theo **chỉ số số nguyên**.",
          "**Lọc có điều kiện**: `df[df['Diem'] >= 8.0]` chọn các dòng thỏa mãn điều kiện."
        ],
        conceptIllustration: {
          type: "table",
          title: "Cấu trúc Series và DataFrame trong Pandas",
          description: "Các lệnh khởi tạo và truy vấn cơ bản trên bảng dữ liệu",
          visualData: {
            table: [
              { op: "pd.Series([1, 7, 2], index=['x', 'y', 'z'])", meaning: "Tạo Series có nhãn x, y, z", result: "s['y'] = 7" },
              { op: "pd.DataFrame({'cal': [420, 380], 'min': [50, 40]})", meaning: "Tạo bảng 2 cột cal và min", result: "Bảng 2×2" },
              { op: "df.loc[0] / df.loc['day1']", meaning: "Lấy hàng theo nhãn chỉ mục", result: "Series hàng" },
              { op: "df.iloc[0, 1]", meaning: "Lấy ô tại hàng 0, cột 1 theo số thứ tự", result: "Giá trị ô" }
            ]
          }
        },
        examples: [
          {
            title: "Ví dụ 1: Tạo Series với nhãn tùy chỉnh và từ Dictionary",
            explanation: "Khi tạo Series từ `dict`, các khóa của dictionary tự động trở thành nhãn `index`; có thể chọn lọc một số khóa bằng tham số `index=[...]`.",
            code: "import pandas as pd\n\ns = pd.Series([10, 25, 30], index=['Toan', 'Ly', 'Hoa'])\nprint('Điểm Lý:', s['Ly'])\n\ncalo = {'day1': 420, 'day2': 380, 'day3': 390}\ns2 = pd.Series(calo, index=['day1', 'day2'])\nprint('2 ngày đầu:', s2.to_dict())",
            output: "Điểm Lý: 25\n2 ngày đầu: {'day1': 420, 'day2': 380}"
          },
          {
            title: "Ví dụ 2: Tạo DataFrame và truy cập hàng với loc[]",
            explanation: "Tham số `index=` cho phép đặt tên từng hàng cho `DataFrame`, giúp gọi `df.loc['ten_hang']` trực quan.",
            code: "import pandas as pd\n\ndata = {\n  'calories': [420, 380, 390],\n  'duration': [50, 40, 45]\n}\ndf = pd.DataFrame(data, index=['day1', 'day2', 'day3'])\nprint('Ngày 2:', df.loc['day2'].to_dict())\nprint('Lọc calories >= 390:', df[df['calories'] >= 390].index.tolist())",
            output: "Ngày 2: {'calories': 380, 'duration': 40}\nLọc calories >= 390: ['day1', 'day3']"
          },
          {
            title: "Ví dụ 3: Đọc/sửa từng cột và thống kê nhanh",
            explanation: "Có thể tạo cột mới trực tiếp từ các cột cũ và dùng `.mean()`, `.max()`, `.min()` trên từng cột `Series`.",
            code: "import pandas as pd\n\ndf = pd.DataFrame({'Ten': ['An', 'Binh', 'Chi'], 'Diem': [8.5, 7.0, 9.5]})\ndf['Dat'] = df['Diem'] >= 8.0\nprint('Điểm TB:', round(df['Diem'].mean(), 2))\nprint('HS đạt >= 8:', df[df['Dat']]['Ten'].tolist())",
            output: "Điểm TB: 8.33\nHS đạt >= 8: ['An', 'Chi']"
          }
        ],
        multipleChoice: {
          question: "Trong Pandas, thuộc tính nào dùng để lấy hàng dựa trên **tên nhãn (label)** của chỉ mục?",
          options: ["df.getrow()", "df.loc[]", "df.indexof()", "df.slice()"],
          correctIndex: 1,
          explanation: "`df.loc[nhan]` truy xuất theo nhãn hàng/cột (còn `df.iloc[vi_tri]` truy xuất theo số thứ tự nguyên từ 0)."
        }
      },
      practice: {
        id: "t15-p1",
        title: "Bài 1: Quản lý bảng điểm bằng DataFrame",
        difficulty: "Cơ bản",
        problemStatement: "Viết chương trình sử dụng **Pandas DataFrame**:\n- Dòng 1: Nhập số nguyên `n` (số học sinh).\n- `n` dòng tiếp theo: Mỗi dòng gồm `<Ten> <Diem>` cách nhau bởi dấu cách (`Ten` viết liền không dấu, `Diem` là số thực).\n- Dòng cuối: Nhập ngưỡng điểm thực `k`.\n\nHãy tạo DataFrame có 2 cột `'Ten'` và `'Diem'`, lọc những học sinh có `Diem >= k` theo thứ tự xuất hiện ban đầu.\nIn ra 2 dòng:\n- Dòng 1: Tên các học sinh đạt `>= k`, cách nhau bởi dấu cách (nếu không có ai, in `NONE`).\n- Dòng 2: Điểm trung bình của cả lớp (làm tròn đúng 2 chữ số thập phân, ví dụ `7.50`).",
        inputFormat: "Dòng 1: Số nguyên n.\nn dòng tiếp theo: Ten Diem.\nDòng cuối: Số thực k.",
        outputFormat: "Dòng 1: Danh sách tên đạt điểm >= k hoặc NONE.\nDòng 2: Điểm trung bình cả lớp định dạng 2 chữ số thập phân.",
        constraints: "1 <= n <= 500; 0.0 <= Diem <= 10.0.",
        sampleCases: [
          {
            input: "3\nAn 8.5\nBinh 6.0\nChi 9.5\n8.0",
            output: "An Chi\n8.00",
            explanation: "An (8.5) và Chi (9.5) đạt >= 8.0. Trung bình cả lớp = (8.5 + 6.0 + 9.5)/3 = 8.00."
          }
        ],
        starterCode: `import pandas as pd

n = int(input())
rows = []
for _ in range(n):
    ten, diem = input().split()
    rows.append({"Ten": ten, "Diem": float(diem)})
k = float(input())

# TODO: Tạo pd.DataFrame(rows), lọc Diem >= k và in kết quả
`,
        testCases: [
          {
            id: "t15-1-tc1",
            input: "3\nAn 8.5\nBinh 6.0\nChi 9.5\n8.0",
            expectedOutput: "An Chi\n8.00",
            isHidden: false,
            explanation: "Có 2 học sinh đạt ngưỡng 8.0."
          },
          {
            id: "t15-1-tc2",
            input: "2\nLan 5.0\nMinh 7.0\n9.0",
            expectedOutput: "NONE\n6.00",
            isHidden: true,
            explanation: "Không có học sinh nào đạt ngưỡng."
          }
        ],
        hints: [
          "Tạo bảng: `df = pd.DataFrame(rows)`.",
          "Lọc tên đạt chuẩn: `passed = df[df['Diem'] >= k]['Ten'].tolist()`.",
          "Điểm trung bình: `f\"{df['Diem'].mean():.2f}\"`."
        ],
        sampleSolution: `import pandas as pd

n = int(input())
rows = []
for _ in range(n):
    ten, diem = input().split()
    rows.append({"Ten": ten, "Diem": float(diem)})
k = float(input())

df = pd.DataFrame(rows)
passed = df[df["Diem"] >= k]["Ten"].tolist()
print(" ".join(passed) if passed else "NONE")
print(f"{df['Diem'].mean():.2f}")`
      }
    },
    {
      id: "t15-l2",
      moduleId: "topic-15",
      moduleTitle: "Chủ đề 15: Thư viện Pandas",
      order: 2,
      title: "Bài 2: Đọc CSV / JSON & Khám phá DataFrame",
      description: "Nạp dữ liệu dạng CSV bằng pd.read_csv(), JSON bằng pd.read_json(), thiết lập max_rows và phân tích tổng quan với head(), tail(), info(), describe().",
      durationMin: 25,
      xpReward: 70,
      theory: {
        summary: "Trong thực tế, dữ liệu thường được lưu trong tệp **CSV** hoặc **JSON**. Pandas cho phép đọc trực tiếp chỉ bằng một dòng lệnh và cung cấp các phương thức kiểm tra nhanh cấu trúc bảng.",
        keyPoints: [
          "**Đọc CSV (`pd.read_csv(...)`)**: Đọc tệp `.csv` hoặc luồng chuỗi `io.StringIO(text)`. Dùng `df.to_string()` nếu muốn in toàn bộ bảng thay vì chỉ 5 dòng đầu và 5 dòng cuối.",
          "**Kiểm soát hiển thị**: `pd.options.display.max_rows` xem/đặt số dòng tối đa tự động hiển thị.",
          "**Đọc JSON (`pd.read_json(...)`)**: Đọc tệp hoặc chuỗi JSON thành `DataFrame` (lưu ý chuỗi JSON có cấu trúc tương tự Python dictionary).",
          "**Khám phá dữ liệu (Analyzing DataFrames)**:\n  - `df.head(n)` xem `n` dòng đầu (mặc định 5).\n  - `df.tail(n)` xem `n` dòng cuối (mặc định 5).\n  - `df.info()` cho biết số dòng, tên cột, kiểu dữ liệu (`dtype`) và số giá trị không bị khuyết (`Non-Null`).\n  - `df.describe()` thống kê `count`, `mean`, `std`, `min`, `max` cho các cột số; `df.shape` trả về `(so_hang, so_cot)`."
        ],
        conceptIllustration: {
          type: "table",
          title: "Các hàm đọc và khám phá dữ liệu phổ biến",
          description: "Tổng hợp quy trình nạp và kiểm tra chất lượng tập dữ liệu ban đầu",
          visualData: {
            table: [
              { op: "pd.read_csv('data.csv')", meaning: "Đọc dữ liệu từ tệp hoặc chuỗi CSV", result: "DataFrame" },
              { op: "pd.read_json('data.json')", meaning: "Đọc dữ liệu từ tệp hoặc chuỗi JSON", result: "DataFrame" },
              { op: "df.head(5) / df.tail(5)", meaning: "Xem 5 dòng đầu / 5 dòng cuối của bảng", result: "DataFrame con" },
              { op: "df.info() / df.describe()", meaning: "Kiểm tra kiểu dữ liệu, null và thống kê mô tả", result: "Tổng quan bảng" }
            ]
          }
        },
        examples: [
          {
            title: "Ví dụ 1: Đọc dữ liệu CSV bằng io.StringIO và xem head/tail",
            explanation: "Khi dữ liệu CSV nằm trong biến chuỗi (hoặc đọc từ stdin), bọc bằng `io.StringIO(...)` để truyền cho `pd.read_csv()`.",
            code: "import io\nimport pandas as pd\n\ncsv_text = \"\"\"Duration,Pulse,Calories\n60,110,409.1\n60,117,479.0\n45,103,340.0\n45,109,282.4\"\"\"\n\ndf = pd.read_csv(io.StringIO(csv_text))\nprint('Kích thước (hàng, cột):', df.shape)\nprint('2 dòng đầu:')\nprint(df.head(2).to_string(index=False))",
            output: "Kích thước (hàng, cột): (4, 3)\n2 dòng đầu:\n Duration  Pulse  Calories\n       60    110     409.1\n       60    117     479.0"
          },
          {
            title: "Ví dụ 2: Đọc dữ liệu JSON với pd.read_json()",
            explanation: "Chuỗi JSON dạng `{cột: {chỉ_mục: giá_trị}}` được Pandas chuyển ngay thành bảng chuẩn.",
            code: "import io\nimport pandas as pd\n\njson_text = '{\"Duration\":{\"0\":60,\"1\":45},\"Pulse\":{\"0\":110,\"1\":103}}'\ndf = pd.read_json(io.StringIO(json_text))\nprint('Các cột:', df.columns.tolist())\nprint('Trung bình Pulse:', df['Pulse'].mean())",
            output: "Các cột: ['Duration', 'Pulse']\nTrung bình Pulse: 106.5"
          },
          {
            title: "Ví dụ 3: Kiểm tra giá trị thiếu và thống kê với info() / describe()",
            explanation: "Hàm `df.isna().sum()` cho biết mỗi cột đang thiếu bao nhiêu giá trị `NaN`/`None`.",
            code: "import pandas as pd\n\ndf = pd.DataFrame({\n  'Duration': [60, 45, None, 30],\n  'Calories': [409.0, 282.0, 310.0, None]\n})\nprint('Số ô trống mỗi cột:', df.isna().sum().to_dict())\nprint('Max Calories:', df['Calories'].max())",
            output: "Số ô trống mỗi cột: {'Duration': 1, 'Calories': 1}\nMax Calories: 409.0"
          }
        ],
        multipleChoice: {
          question: "Phương thức nào của DataFrame hiển thị thông tin tổng quan gồm số dòng, tên các cột, kiểu dữ liệu và số lượng ô không bị rỗng (Non-Null)?",
          options: ["df.head()", "df.info()", "df.to_string()", "df.columns"],
          correctIndex: 1,
          explanation: "`df.info()` cung cấp bản tóm tắt cấu trúc DataFrame, giúp phát hiện nhanh cột nào chứa dữ liệu khuyết (`null`/`NaN`) hoặc sai kiểu dữ liệu."
        }
      },
      practice: {
        id: "t15-p2",
        title: "Bài 2: Phân tích bảng dữ liệu CSV",
        difficulty: "Cơ bản",
        problemStatement: "Viết chương trình đọc dữ liệu dạng **CSV** gồm tiêu đề `Item,Qty,Price` và `n` dòng sản phẩm:\n- Dòng 1: Nhập số nguyên dương `n` (`n >= 2`).\n- `n + 1` dòng tiếp theo: Dòng tiêu đề `Item,Qty,Price` và `n` dòng dữ liệu CSV.\n\nHãy dùng `pd.read_csv(io.StringIO(...))` để nạp thành `df`, tính tổng doanh thu từng mặt hàng (`Total = Qty * Price`), sau đó in ra 3 dòng:\n- Dòng 1: Số dòng và số cột của bảng ban đầu (gồm 3 cột gốc) dạng `rows cols`.\n- Dòng 2: Tổng doanh thu toàn bộ sản phẩm (`:.2f`).\n- Dòng 3: Tên `Item` của 2 dòng đầu tiên (`df.head(2)`), cách nhau bởi dấu cách.",
        inputFormat: "Dòng 1: Số nguyên n.\nDòng 2: Tiêu đề Item,Qty,Price.\nn dòng tiếp theo: Dữ liệu CSV.",
        outputFormat: "Dòng 1: rows cols.\nDòng 2: Tổng doanh thu (2 chữ số thập phân).\nDòng 3: 2 tên Item đầu tiên cách nhau bởi dấu cách.",
        constraints: "2 <= n <= 500.",
        sampleCases: [
          {
            input: "3\nItem,Qty,Price\nBut,2,5.0\nVo,3,10.0\nThuoc,1,4.5",
            output: "3 3\n44.50\nBut Vo",
            explanation: "Bảng gốc có 3 hàng, 3 cột. Tổng doanh thu = 2*5.0 + 3*10.0 + 1*4.5 = 44.50. Hai mặt hàng đầu là But và Vo."
          }
        ],
        starterCode: `import io
import pandas as pd

n = int(input())
lines = [input().strip() for _ in range(n + 1)]
csv_data = "\\n".join(lines)

# TODO: Đọc CSV bằng pd.read_csv(io.StringIO(csv_data)) và xuất kết quả
`,
        testCases: [
          {
            id: "t15-2-tc1",
            input: "3\nItem,Qty,Price\nBut,2,5.0\nVo,3,10.0\nThuoc,1,4.5",
            expectedOutput: "3 3\n44.50\nBut Vo",
            isHidden: false,
            explanation: "Kiểm tra đọc CSV, shape và head(2)."
          },
          {
            id: "t15-2-tc2",
            input: "2\nItem,Qty,Price\nAo,4,100.0\nMu,1,25.5",
            expectedOutput: "2 3\n425.50\nAo Mu",
            isHidden: true,
            explanation: "Bảng 2 dòng."
          }
        ],
        hints: [
          "Đọc bảng: `df = pd.read_csv(io.StringIO(csv_data))`.",
          "Lấy kích thước trước khi thêm cột mới: `rows, cols = df.shape`.",
          "Tổng doanh thu: `total = (df['Qty'] * df['Price']).sum()` và tên 2 hàng đầu: `df.head(2)['Item'].tolist()`."
        ],
        sampleSolution: `import io
import pandas as pd

n = int(input())
lines = [input().strip() for _ in range(n + 1)]
df = pd.read_csv(io.StringIO("\\n".join(lines)))

rows, cols = df.shape
total = float((df["Qty"] * df["Price"]).sum())
top2 = df.head(2)["Item"].tolist()

print(rows, cols)
print(f"{total:.2f}")
print(" ".join(top2))`
      }
    },
    {
      id: "t15-l3",
      moduleId: "topic-15",
      moduleTitle: "Chủ đề 15: Thư viện Pandas",
      order: 3,
      title: "Bài 3: Làm sạch dữ liệu (Cleaning Data)",
      description: "Xử lý ô trống (dropna, fillna với mean/median/mode), chuẩn hóa định dạng ngày (to_datetime), sửa dữ liệu sai bằng loc và xóa dòng trùng lặp (drop_duplicates).",
      durationMin: 30,
      xpReward: 75,
      theory: {
        summary: "Dữ liệu thực tế thường có 4 lỗi phổ biến: **ô trống (Empty cells)**, **sai định dạng (Wrong format)**, **giá trị bất thường (Wrong data)** và **dòng trùng lặp (Duplicates)**. Pandas xử lý trọn vẹn cả 4 bước chỉ với vài phương thức ngắn gọn.",
        keyPoints: [
          "**1. Xử lý ô trống (`NaN`/`None`)**:\n  - `df.dropna(inplace=True)`: Xóa các hàng có chứa ô trống (bỏ `inplace=True` nếu muốn trả về bảng mới).\n  - `df.fillna(gia_tri)`: Điền giá trị cố định hoặc điền thống kê của cột như `df['Calories'].mean()`, `.median()`, `.mode()[0]`.",
          "**2. Sửa sai định dạng**:\n  - `df['Date'] = pd.to_datetime(df['Date'], format='mixed')` chuẩn hóa các chuỗi ngày lộn xộn về kiểu `datetime64`; dòng không thể chuyển có thể bỏ bằng `df.dropna(subset=['Date'])`.",
          "**3. Sửa giá trị sai (Wrong data)**:\n  - Sửa trực tiếp 1 ô: `df.loc[7, 'Duration'] = 45`.\n  - Dùng vòng lặp hoặc điều kiện gán: `df.loc[df['Duration'] > 120, 'Duration'] = 120` hoặc xóa hàng sai bằng `df.drop(idx)`.",
          "**4. Xử lý trùng lặp (Duplicates)**:\n  - `df.duplicated()` trả về Series `True`/`False` đánh dấu các hàng lặp lại.\n  - `df.drop_duplicates(inplace=True)` loại bỏ mọi bản sao trùng lặp."
        ],
        conceptIllustration: {
          type: "table",
          title: "4 bước làm sạch dữ liệu chuẩn trong Pandas",
          description: "Đối chiếu lỗi dữ liệu thường gặp và phương pháp xử lý tương ứng",
          visualData: {
            table: [
              { error: "Ô trống (NaN)", method: "df.dropna() / df.fillna(mean)", note: "Xóa hàng thiếu hoặc điền trung bình/trung vị" },
              { error: "Sai định dạng ngày", method: "pd.to_datetime(df['Date'])", note: "Chuẩn hóa về datetime thống nhất" },
              { error: "Giá trị phi lý (vd Duration=450)", method: "df.loc[cond, 'Col'] = val", note: "Chặn trần hoặc thay thế bằng loc" },
              { error: "Hàng bị lặp giống hệt", method: "df.drop_duplicates()", note: "Giữ lại lần xuất hiện đầu tiên" }
            ]
          }
        },
        examples: [
          {
            title: "Ví dụ 1: Điền giá trị khuyết bằng Trung bình (mean) & Xóa trùng lặp",
            explanation: "Thông thường nên xóa các hàng trùng lặp trước khi tính trung bình để tránh giá trị lặp làm lệch kết quả thống kê.",
            code: "import pandas as pd\n\ndf = pd.DataFrame({\n  'Ten': ['An', 'Binh', 'An', 'Chi'],\n  'Diem': [8.0, None, 8.0, 10.0]\n})\ndf = df.drop_duplicates()\ndf['Diem'] = df['Diem'].fillna(df['Diem'].mean())\nprint(df.to_dict(orient='records'))",
            output: "[{'Ten': 'An', 'Diem': 8.0}, {'Ten': 'Binh', 'Diem': 9.0}, {'Ten': 'Chi', 'Diem': 10.0}]"
          },
          {
            title: "Ví dụ 2: Chuẩn hóa ngày với pd.to_datetime() và sửa dữ liệu bất thường",
            explanation: "Có thể kết hợp điều kiện trong `.loc[điều_kiện, cột]` để sửa hàng loạt giá trị sai mà không cần viết vòng lặp `for`.",
            code: "import pandas as pd\n\ndf = pd.DataFrame({\n  'Ngay': ['2026/11/01', '20261102', '2026-11-03'],\n  'Phut': [45, 450, 60]\n})\ndf['Ngay'] = pd.to_datetime(df['Ngay'], format='mixed')\ndf.loc[df['Phut'] > 120, 'Phut'] = 120\nprint('Ngày hợp lệ:', df['Ngay'].dt.strftime('%Y-%m-%d').tolist())\nprint('Phút đã chuẩn hóa:', df['Phut'].tolist())",
            output: "Ngày hợp lệ: ['2026-11-01', '2026-11-02', '2026-11-03']\nPhút đã chuẩn hóa: [45, 120, 60]"
          }
        ],
        multipleChoice: {
          question: "Trong Pandas, hàm nào dùng để vừa xóa các dòng trùng lặp vừa giữ lại dòng xuất hiện đầu tiên?",
          options: ["df.duplicated()", "df.drop_duplicates()", "df.dropna()", "df.unique()"],
          correctIndex: 1,
          explanation: "`df.duplicated()` chỉ trả về mảng True/False để kiểm tra, còn `df.drop_duplicates()` mới thực sự loại bỏ các hàng trùng lặp."
        }
      },
      practice: {
        id: "t15-p3",
        title: "Bài 3: Làm sạch bảng điểm khuyết & trùng lặp",
        difficulty: "Trung bình",
        problemStatement: "Viết chương trình đọc dữ liệu bảng điểm gồm `n` dòng (`Ten,Diem`), trong đó có thể có:\n- Các dòng trùng lặp giống hệt nhau.\n- Các dòng bị thiếu điểm (giá trị rỗng hoặc chữ `NaN`).\n\nHãy thực hiện đúng quy trình làm sạch bằng Pandas:\n1. Tạo DataFrame từ dữ liệu CSV có tiêu đề `Ten,Diem`.\n2. Xóa các dòng trùng lặp bằng `drop_duplicates()`.\n3. Ép cột `Diem` sang số (`pd.to_numeric(df['Diem'], errors='coerce')`) rồi điền các ô `NaN` bằng **giá trị trung bình** của các điểm hợp lệ còn lại (`fillna(df['Diem'].mean())`).\n\nIn ra 2 dòng:\n- Dòng 1: Số dòng sạch còn lại sau khi bỏ trùng lặp.\n- Dòng 2: Các giá trị điểm sau khi làm sạch theo thứ tự hàng, mỗi số định dạng `:.2f`, cách nhau bởi dấu cách.",
        inputFormat: "Dòng 1: Số nguyên n.\nn + 1 dòng tiếp theo: Tiêu đề Ten,Diem và n dòng CSV.",
        outputFormat: "Dòng 1: Số nguyên là số dòng sau khi drop_duplicates.\nDòng 2: Danh sách điểm sau làm sạch (:.2f) cách nhau bởi dấu cách.",
        constraints: "2 <= n <= 500; luôn có ít nhất 1 giá trị điểm hợp lệ.",
        sampleCases: [
          {
            input: "4\nTen,Diem\nAn,8.0\nBinh,NaN\nAn,8.0\nChi,10.0",
            output: "3\n8.00 9.00 10.00",
            explanation: "Sau khi bỏ dòng trùng An,8.0 còn 3 dòng: An (8.0), Binh (NaN), Chi (10.0). Trung bình các điểm hợp lệ là (8.0 + 10.0)/2 = 9.00 nên Binh được điền 9.00."
          }
        ],
        starterCode: `import io
import pandas as pd

n = int(input())
lines = [input().strip() for _ in range(n + 1)]
df = pd.read_csv(io.StringIO("\\n".join(lines)))

# TODO: drop_duplicates(), to_numeric, fillna với mean(), rồi in số dòng và danh sách điểm
`,
        testCases: [
          {
            id: "t15-3-tc1",
            input: "4\nTen,Diem\nAn,8.0\nBinh,NaN\nAn,8.0\nChi,10.0",
            expectedOutput: "3\n8.00 9.00 10.00",
            isHidden: false,
            explanation: "Vừa có trùng lặp vừa có NaN."
          },
          {
            id: "t15-3-tc2",
            input: "3\nTen,Diem\nLan,6.0\nHoa,\nMinh,8.0",
            expectedOutput: "3\n6.00 7.00 8.00",
            isHidden: true,
            explanation: "Ô rỗng sau dấu phẩy."
          }
        ],
        hints: [
          "Xóa trùng lặp: `df = df.drop_duplicates()`.",
          "Chuyển số và điền trung bình: `df['Diem'] = pd.to_numeric(df['Diem'], errors='coerce'); df['Diem'] = df['Diem'].fillna(df['Diem'].mean())`.",
          "In điểm: `print(\" \".join(f\"{v:.2f}\" for v in df['Diem']))`."
        ],
        sampleSolution: `import io
import pandas as pd

n = int(input())
lines = [input().strip() for _ in range(n + 1)]
df = pd.read_csv(io.StringIO("\\n".join(lines)))

df = df.drop_duplicates()
df["Diem"] = pd.to_numeric(df["Diem"], errors="coerce")
df["Diem"] = df["Diem"].fillna(df["Diem"].mean())

print(len(df))
print(" ".join(f"{v:.2f}" for v in df["Diem"]))`
      }
    },
    {
      id: "t15-l4",
      moduleId: "topic-15",
      moduleTitle: "Chủ đề 15: Thư viện Pandas",
      order: 4,
      title: "Bài 4: Tương quan dữ liệu (corr) & Trực quan hóa (Plotting)",
      description: "Đo mối liên hệ tuyến tính giữa các cột bằng df.corr() và vẽ biểu đồ đường, biểu đồ phân tán (scatter), biểu đồ tần suất (hist) bằng df.plot().",
      durationMin: 25,
      xpReward: 70,
      theory: {
        summary: "Sau khi làm sạch dữ liệu, bước quan trọng tiếp theo trong khoa học dữ liệu là khám phá mối liên hệ giữa các biến bằng **tương quan (`corr`)** và trực quan hóa xu hướng bằng **biểu đồ (`plot`)**.",
        keyPoints: [
          "**Hệ số tương quan (`df.corr(numeric_only=True)`)**: Trả về bảng hệ số Pearson nằm từ **`-1` đến `+1`**:\n  - Gần **`+1`**: Tương quan **thuận mạnh** (cột này tăng thì cột kia tăng).\n  - Gần **`-1`**: Tương quan **nghịch mạnh** (cột này tăng thì cột kia giảm).\n  - Gần **`0`** (ví dụ `|r| < 0.2`): Gần như **không tương quan**; `|r| >= 0.6` thường xem là tương quan rõ rệt.",
          "Tính trực tiếp giữa 2 cột: `df['A'].corr(df['B'])`.",
          "**Vẽ biểu đồ (`df.plot()`)** kết hợp `matplotlib.pyplot as plt`:\n  - Mặc định `df.plot()` vẽ biểu đồ đường (line plot) cho mọi cột số.\n  - `df.plot(kind='scatter', x='Duration', y='Calories')`: Biểu đồ phân tán (cần chỉ định trục `x`, `y`).\n  - `df['Duration'].plot(kind='hist')`: Biểu đồ tần suất (histogram) xem phân bố của 1 cột."
        ],
        conceptIllustration: {
          type: "table",
          title: "Diễn giải hệ số tương quan & Các loại biểu đồ",
          description: "Cách đọc bảng ma trận tương quan corr() và chọn loại biểu đồ phù hợp",
          visualData: {
            table: [
              { item: "r ≈ +1.0", meaning: "Tương quan thuận hoàn hảo / rất mạnh", example: "Duration vs Calories ≈ 0.92" },
              { item: "r ≈ 0.0", meaning: "Không có liên hệ tuyến tính rõ rệt", example: "Duration vs Maxpulse ≈ 0.01" },
              { item: "r ≈ -1.0", meaning: "Tương quan nghịch mạnh (1 tăng, 1 giảm)", example: "Tốc độ vs Thời gian về đích" },
              { item: "kind='scatter' / 'hist'", meaning: "So sánh cặp biến / Xem phân bố tần suất", example: "df.plot(kind='scatter', x='a', y='b')" }
            ]
          }
        },
        examples: [
          {
            title: "Ví dụ 1: Tính ma trận tương quan với df.corr()",
            explanation: "Hệ số trên đường chéo chính luôn bằng `1.0` vì mỗi cột tương quan hoàn hảo với chính nó.",
            code: "import pandas as pd\n\ndf = pd.DataFrame({\n  'GioHoc': [1, 2, 3, 4, 5],\n  'Diem': [4.0, 5.5, 6.5, 8.0, 9.5],\n  'Game': [5, 4, 3, 2, 1]\n})\nprint('Tương quan Giờ học - Điểm:', round(df['GioHoc'].corr(df['Diem']), 4))\nprint('Tương quan Giờ học - Game:', round(df['GioHoc'].corr(df['Game']), 4))\nprint('Ma trận tương quan:')\nprint(df.corr(numeric_only=True).round(2))",
            output: "Tương quan Giờ học - Điểm: 0.9966\nTương quan Giờ học - Game: -1.0\nMa trận tương quan:\n        GioHoc  Diem  Game\nGioHoc     1.0   1.0  -1.0\nDiem       1.0   1.0  -1.0\nGame      -1.0  -1.0   1.0"
          },
          {
            title: "Ví dụ 2: Tạo biểu đồ bằng df.plot() (chuẩn bị dữ liệu vẽ)",
            explanation: "Trong script Python đầy đủ với môi trường đồ họa, gọi `df.plot(kind='scatter', x=..., y=...)` rồi `plt.show()` để hiển thị biểu đồ.",
            code: "# Mẫu code vẽ biểu đồ chuẩn W3Schools (tổng hợp tham số)\nimport pandas as pd\n\ndf = pd.DataFrame({\n  'Duration': [60, 45, 30, 60],\n  'Calories': [409, 282, 195, 479]\n})\n# Khi cần hiển thị đồ thị trên máy có GUI:\n# import matplotlib.pyplot as plt\n# df.plot(kind='scatter', x='Duration', y='Calories')\n# plt.show()\nprint('Tương quan Duration-Calories:', round(df['Duration'].corr(df['Calories']), 3))",
            output: "Tương quan Duration-Calories: 0.946"
          }
        ],
        multipleChoice: {
          question: "Trong `df.plot()`, giá trị tham số `kind` nào dùng để vẽ biểu đồ phân tán thể hiện mối quan hệ giữa 2 cột `x` và `y`?",
          options: ["kind='hist'", "kind='scatter'", "kind='pie'", "kind='table'"],
          correctIndex: 1,
          explanation: "Biểu đồ phân tán (`kind='scatter'`) vẽ từng điểm `(x, y)` giúp quan sát trực quan mức độ tương quan giữa 2 biến số."
        }
      },
      practice: {
        id: "t15-p4",
        title: "Bài 4: Đo hệ số tương quan hai biến bằng Pandas",
        difficulty: "Trung bình",
        problemStatement: "Viết chương trình đọc hai dãy số thực `x` và `y` (mỗi dãy nằm trên 1 dòng, có cùng độ dài `>= 3`).\nHãy đưa vào `pd.DataFrame({'x': x, 'y': y})` và tính hệ số tương quan Pearson `r = df['x'].corr(df['y'])`.\nIn ra 2 dòng:\n- Dòng 1: Giá trị `r` làm tròn đúng 2 chữ số thập phân (nếu `abs(r) < 1e-9` chuẩn hóa thành `0.00` để tránh `-0.00`).\n- Dòng 2: Phân loại xu hướng tương quan:\n  - Nếu `r >= 0.6`: in `THUAN`\n  - Nếu `r <= -0.6`: in `NGHICH`\n  - Ngược lại (`-0.6 < r < 0.6`): in `YEU`",
        inputFormat: "Dòng 1: Các số thực của biến x.\nDòng 2: Các số thực của biến y.",
        outputFormat: "Dòng 1: Hệ số tương quan (2 chữ số thập phân).\nDòng 2: THUAN, NGHICH hoặc YEU.",
        constraints: "3 <= len(x) = len(y) <= 500; các dãy có phương sai khác 0.",
        sampleCases: [
          {
            input: "1 2 3 4 5\n2 4 6 8 10",
            output: "1.00\nTHUAN",
            explanation: "y tăng tỷ lệ thuận hoàn toàn với x nên r = 1.00 (>= 0.6 -> THUAN)."
          }
        ],
        starterCode: `import pandas as pd

x = list(map(float, input().split()))
y = list(map(float, input().split()))

# TODO: Tạo DataFrame, tính df['x'].corr(df['y']) và phân loại THUAN / NGHICH / YEU
`,
        testCases: [
          {
            id: "t15-4-tc1",
            input: "1 2 3 4 5\n2 4 6 8 10",
            expectedOutput: "1.00\nTHUAN",
            isHidden: false,
            explanation: "Tương quan thuận hoàn toàn."
          },
          {
            id: "t15-4-tc2",
            input: "1 2 3 4 5\n10 8 6 4 2",
            expectedOutput: "-1.00\nNGHICH",
            isHidden: true,
            explanation: "Tương quan nghịch hoàn toàn."
          },
          {
            id: "t15-4-tc3",
            input: "1 2 3 4 5\n5 1 5 1 5",
            expectedOutput: "0.00\nYEU",
            isHidden: true,
            explanation: "Tương quan bằng 0 (yếu)."
          }
        ],
        hints: [
          "Tạo DataFrame và tính tương quan: `r = float(pd.DataFrame({'x': x, 'y': y})['x'].corr(pd.Series(y)))` hoặc `df['x'].corr(df['y'])`.",
          "Xử lý `-0.00` bằng `if abs(r) < 1e-9: r = 0.0`."
        ],
        sampleSolution: `import pandas as pd

x = list(map(float, input().split()))
y = list(map(float, input().split()))
df = pd.DataFrame({"x": x, "y": y})

r = float(df["x"].corr(df["y"]))
if abs(r) < 1e-9:
    r = 0.0

print(f"{r:.2f}")
if r >= 0.6:
    print("THUAN")
elif r <= -0.6:
    print("NGHICH")
else:
    print("YEU")`
      }
    }
  ]
};
