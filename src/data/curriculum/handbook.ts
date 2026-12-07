export const OFFLINE_HANDBOOK_TOPICS = [
  {
    id: "topic-1",
    title: "1. Biến, Kiểu dữ liệu & Phép toán",
    category: "Cơ bản",
    summary: "Tổng hợp các kiểu dữ liệu int, float, str, bool, toán tử số học (+, -, *, /, //, %, **) và ép kiểu.",
    content: `### Các kiểu dữ liệu cốt lõi
- \`int\`: Số nguyên (ví dụ: \`10\`, \`-5\`, \`0\`)
- \`float\`: Số thực thập phân (ví dụ: \`3.14\`, \`-0.5\`)
- \`str\`: Chuỗi ký tự, đặt trong nháy đơn \`'...\'\` hoặc nháy kép \`"..."\`
- \`bool\`: Giá trị logic (\`True\` hoặc \`False\`)

### Các phép toán số học quan trọng
- Phép cộng, trừ, nhân: \`+\`, \`-\`, \`*\`
- Phép chia thực: \`/\` (luôn trả về float, ví dụ \`7 / 2 = 3.5\`)
- Phép chia lấy nguyên: \`//\` (ví dụ \`7 // 2 = 3\`)
- Phép chia lấy dư: \`%\` (ví dụ \`7 % 2 = 1\`)
- Phép lũy thừa: \`**\` (ví dụ \`2 ** 3 = 8\`)

### Nhập xuất dữ liệu (Input / Output)
- \`print(val1, val2, sep=" ", end="\\n")\`: In dữ liệu ra màn hình.
- \`input()\`: Nhận chuỗi ký tự từ bàn phím.
- Ép kiểu: \`int(input())\`, \`float(input())\`, \`str(val)\`.
- Chuỗi f-string: \`f"Tổng là {a + b}"\``,
    codeSnippet: `# Nhập 2 số nguyên và in các phép toán
a = int(input())
b = int(input())

print(f"Tổng: {a + b}")
print(f"Chia nguyên: {a // b}")
print(f"Chia dư: {a % b}")`,
    tips: [
      "Hàm input() luôn trả về chuỗi str, muốn tính toán số học bắt buộc phải ép kiểu int() hoặc float().",
      "Phép chia lấy dư % cực kỳ hữu dụng để kiểm tra tính chẵn lẻ (n % 2 == 0) hoặc tách chữ số cuối cùng (n % 10)."
    ]
  },
  {
    id: "topic-2",
    title: "2. Cấu trúc rẽ nhánh (if, if-else, if-elif-else, nested if)",
    category: "Điều kiện",
    summary: "Quy tắc cấu trúc rẽ nhánh if đơn, if-else, chuỗi if-elif-else, toán tử so sánh (==, !=, >, <, >=, <=) và toán tử logic (and, or, not).",
    content: `### 1. Cấu trúc if đơn (Một nhánh duy nhất)
Thực hiện khối lệnh con chỉ khi điều kiện là \`True\`. Nếu \`False\`, bỏ qua và tiếp tục.
\`\`\`python
# Cú pháp chuẩn
if dieu_kien:
    # Khối lệnh thụt vào 4 dấu cách
    thuc_hien_khi_dung()

# Ví dụ: Kiểm tra số dương
n = int(input())
if n > 0:
    print("So duong")
\`\`\`

### 2. Cấu trúc if ... else (Chọn một trong hai nhánh)
Chọn thực hiện chính xác một trong hai nhánh đối lập nhau:
\`\`\`python
# Cú pháp chuẩn
if dieu_kien:
    thuc_hien_khi_dung()
else:
    thuc_hien_khi_sai()

# Ví dụ: Kiểm tra số chẵn hay số lẻ
n = int(input())
if n % 2 == 0:
    print("So chan")
else:
    print("So le")
\`\`\`

### 3. Cấu trúc nhiều nhánh if ... elif ... else (Từ 3 trường hợp trở lên)
Kiểm tra lần lượt từng điều kiện từ trên xuống dưới, chỉ thực hiện nhánh đầu tiên thỏa mãn:
\`\`\`python
# Ví dụ: Phân loại số dương, âm hay bằng 0
n = int(input())
if n > 0:
    print("So duong")
elif n < 0:
    print("So am")
else:
    print("So khong")

# Ví dụ: Xếp loại điểm học sinh
diem = float(input())
if diem >= 8.0:
    print("Gioi")
elif diem >= 6.5:
    print("Kha")
elif diem >= 5.0:
    print("Trung binh")
else:
    print("Yeu")
\`\`\`

### 4. Rẽ nhánh lồng nhau (Nested if) & Toán tử logic (and, or, not)
- \`and\`: Tất cả điều kiện cùng \`True\`.
- \`or\`: Ít nhất một điều kiện \`True\`.
- \`not\`: Đảo ngược giá trị chân lý.`,
    codeSnippet: `# Kiểm tra số nguyên dương chẵn hay lẻ
x = int(input())
if x > 0:
    if x % 2 == 0:
        print("So duong chan")
    else:
        print("So duong le")
elif x < 0:
    print("So am")
else:
    print("So khong")`,
    tips: [
      "Nhớ luôn có dấu hai chấm ':' ở cuối mỗi dòng if, elif, else.",
      "Tất cả các dòng lệnh thuộc cùng một khối con bắt buộc phải thụt lề 4 dấu cách thẳng hàng.",
      "Phân biệt rõ: '=' là phép gán biến, còn '==' là toán tử so sánh bằng."
    ]
  },
  {
    id: "topic-3",
    title: "3. range(), Vòng lặp for, while, break, continue & lồng nhau",
    category: "Vòng lặp",
    summary: "Thành thạo 3 dạng của range(), in dãy số 1..n, n..1, số chẵn/lẻ, tính tổng tích lũy, for kết hợp if, lệnh break, continue và vẽ hình học.",
    content: `### 1. 3 Dạng Của Hàm range()
- **\`range(stop)\`**: Sinh dãy từ \`0\` đến \`stop - 1\` (ví dụ: \`range(5)\` $\\rightarrow$ 0, 1, 2, 3, 4).
- **\`range(start, stop)\`**: Sinh dãy từ \`start\` đến \`stop - 1\`:
  - In từ 1 đến n: \`for i in range(1, n + 1):\`.
- **\`range(start, stop, step)\`**: Sinh dãy với bước nhảy:
  - In số chẵn từ 2 đến n: \`for i in range(2, n + 1, 2):\`.
  - In số lẻ từ 1 đến n: \`for i in range(1, n + 1, 2):\`.
  - Đếm ngược từ n về 1: \`for i in range(n, 0, -1):\`.

### 2. Kỹ Thuật Cộng Dồn Tích Lũy Với for
Mẫu hình thuật toán kinh điển để tính tổng $S = 1 + 2 + \\dots + n$:
\`\`\`python
n = int(input())
tong = 0                       # 1. Khởi tạo biến trước vòng lặp
for i in range(1, n + 1):      # 2. Vòng lặp duyệt qua từng số
    tong += i                  # 3. Cộng dồn vào biến tích lũy
print(tong)                    # 4. Xuất kết quả sau khi lặp xong
\`\`\`

### 3. Vòng Lặp for Kết Hợp if (Lọc dữ liệu)
\`\`\`python
# In các số chẵn trong phạm vi 1 đến 50
for i in range(1, 51):
    if i % 2 == 0:
        print(i, end=" ")
\`\`\`

### 4. Lệnh break, continue & Vòng lặp lồng nhau
- \`break\`: Lập tức thoát khỏi vòng lặp đang chạy (ví dụ dừng sớm khi tìm thấy ước trong kiểm tra số nguyên tố).
- \`continue\`: Bỏ qua các lệnh còn lại của lượt lặp hiện tại, chuyển ngay sang lượt kế tiếp.
- Vòng lặp lồng nhau: Duyệt hàng và cột để in hình sao, ma trận.`,
    codeSnippet: `# 1. In dãy số từ 1 đến n
n = int(input())
for i in range(1, n + 1):
    print(i, end=" ")
print()

# 2. Đếm ngược từ n về 1
for i in range(n, 0, -1):
    print(i, end=" ")
print()

# 3. Tính tổng từ 1 đến n
s = 0
for i in range(1, n + 1):
    s += i
print(f"Tong 1..{n} = {s}")`,
    tips: [
      "range(1, n + 1) chỉ chạy đến n, không chạy đến n + 1.",
      "Biến tích lũy (tong = 0, count = 0) luôn phải được khởi tạo TRƯỚC vòng lặp, nếu khởi tạo bên trong thì biến sẽ bị gán lại về 0 ở mỗi vòng lặp.",
      "Dùng print(..., end=' ') để in các giá trị trên cùng một dòng cách nhau bởi dấu cách."
    ]
  },
  {
    id: "topic-4",
    title: "4. Chuỗi ký tự (Strings) & Các hàm, phương thức chuỗi thường dùng",
    category: "Chuỗi",
    summary: "Chỉ số, cắt lát chuỗi [start:stop:step], danh sách đầy đủ các hàm & phương thức chuỗi thường dùng kèm giải thích rõ ràng, ví dụ minh họa và lưu ý tránh lỗi.",
    content: `### 1. Truy cập, cắt chuỗi (Indexing & Slicing) & Hàm có sẵn
- \`s[i]\`: Lấy 1 ký tự tại vị trí \`i\` (đánh số từ \`0\` từ trái sang; \`s[-1]\` là ký tự cuối cùng, \`s[-2]\` là ký tự áp chót).
- \`s[start:stop:step]\`: Cắt lấy chuỗi con từ chỉ số \`start\` đến \`stop - 1\` theo bước nhảy \`step\` (mặc định \`step = 1\`).
  - \`s[:k]\`: Lấy \`k\` ký tự đầu tiên. | \`s[-k:]\`: Lấy \`k\` ký tự cuối cùng.
  - \`s[::-1]\`: Đảo ngược toàn bộ chuỗi (ví dụ \`"abc"[::-1]\` -> \`"cba"\`).
- \`len(s)\`: Trả về độ dài chuỗi (tổng số ký tự, tính cả dấu cách và dấu câu).
- \`str(x)\`: Ép số hoặc giá trị bất kỳ thành chuỗi (rất hay dùng để tách/đếm chữ số của số nguyên).
- \`ord(ch)\` / \`chr(ma)\`: Đổi 1 ký tự sang mã ASCII/Unicode (\`ord('A') = 65\`, \`ord('a') = 97\`, \`ord('0') = 48\`) và đổi ngược từ mã về ký tự (\`chr(65) = 'A'\`).
- \`sorted(s)\`: Trả về **list** các ký tự đã sắp xếp tăng dần theo bảng mã (\`"".join(sorted(s))\` để ghép lại thành chuỗi).
- \`min(s)\` / \`max(s)\`: Tìm ký tự có mã nhỏ nhất / lớn nhất trong chuỗi.
- \`x in s\` / \`x not in s\`: Kiểm tra chuỗi con \`x\` có xuất hiện trong \`s\` hay không (trả về \`True\` hoặc \`False\`).

### 2. Nhóm biến đổi chữ hoa / chữ thường
- \`s.lower()\`: Chuyển toàn bộ chữ cái sang **chữ thường** (\`"PyThon".lower() -> "python"\`). Hữu ích khi so sánh không phân biệt hoa/thường.
- \`s.upper()\`: Chuyển toàn bộ chữ cái sang **CHỮ HOA** (\`"PyThon".upper() -> "PYTHON"\`).
- \`s.title()\`: Viết **Hoa chữ cái đầu của mỗi từ** (\`"nguyen van an".title() -> "Nguyen Van An"\`).
- \`s.capitalize()\`: Chỉ viết **Hoa chữ cái đầu tiên của cả chuỗi**, các chữ còn lại thành chữ thường (\`"xin CHAO".capitalize() -> "Xin chao"\`).
- \`s.swapcase()\`: Đổi ngược chữ **HOA thành thường** và **thường thành HOA** (\`"AbC".swapcase() -> "aBc"\`).

### 3. Nhóm xóa khoảng trắng & ký tự thừa ở đầu/cuối
- \`s.strip([chars])\`: Xóa khoảng trắng (dấu cách, \`\\t\`, \`\\n\`) ở **cả hai đầu** trái và phải. Nếu truyền \`chars\` (vd \`s.strip(".,")\`), xóa mọi ký tự thuộc \`chars\` ở 2 đầu. Không xóa ở giữa chuỗi!
- \`s.lstrip([chars])\`: Chỉ xóa ở **đầu bên trái** (left).
- \`s.rstrip([chars])\`: Chỉ xóa ở **đầu bên phải** (right).
- \`s.removeprefix(p)\` / \`s.removesuffix(p)\`: Xóa đúng cụm tiền tố \`p\` ở đầu / hậu tố \`p\` ở cuối nếu chuỗi có chứa cụm đó (Python 3.9+, an toàn hơn \`strip\`).

### 4. Nhóm tìm kiếm, đếm & thay thế
- \`s.find(sub[, start, end])\`: Tìm vị trí (chỉ số) **đầu tiên** của \`sub\` trong \`s\`. Nếu **không tìm thấy trả về \`-1\`** (an toàn, không gây lỗi).
- \`s.rfind(sub[, start, end])\`: Tìm vị trí **cuối cùng** (từ phải sang trái) của \`sub\`; không thấy trả về \`-1\`.
- \`s.index(sub)\` / \`s.rindex(sub)\`: Tương tự \`find\` / \`rfind\` nhưng sẽ **báo lỗi \`ValueError\`** nếu không tìm thấy.
- \`s.count(sub[, start, end])\`: Đếm số lần xuất hiện (không chồng lấp) của \`sub\` trong \`s\` (\`"banana".count("a") -> 3\`).
- \`s.replace(old, new[, count])\`: Tạo chuỗi mới bằng cách thay mọi \`old\` bằng \`new\`. Nếu thêm \`count\`, chỉ thay tối đa \`count\` lần đầu tiên. Muốn xóa bỏ \`old\`, truyền \`new = ""\`.
- \`s.startswith(prefix)\`: Kiểm tra chuỗi có **bắt đầu** bằng \`prefix\` không (\`True\`/\`False\`). Có thể truyền tuple như \`s.startswith(("http", "https"))\`.
- \`s.endswith(suffix)\`: Kiểm tra chuỗi có **kết thúc** bằng \`suffix\` không (\`True\`/\`False\`).

### 5. Nhóm tách chuỗi & nối chuỗi
- \`s.split([sep, maxsplit])\`: Tách chuỗi thành **list các chuỗi con**.
  - Không truyền \`sep\`: tự tách theo mọi khoảng trắng và tự bỏ khoảng trắng thừa (\`"  a   b\\tc ".split() -> ['a', 'b', 'c']\`).
  - Truyền \`sep\` (vd \`s.split(",")\`): tách chính xác theo dấu \`","\`, giữ lại chuỗi rỗng nếu có hai dấu phân cách liền nhau.
- \`s.rsplit(sep, maxsplit)\`: Tách từ **bên phải sang trái** (hữu ích khi chỉ muốn tách 1–2 phần cuối).
- \`s.splitlines()\`: Tách chuỗi nhiều dòng thành list từng dòng theo dấu xuống dòng \`\\n\`.
- \`sep.join(ds)\`: **Nối** tất cả các phần tử của \`ds\` thành 1 chuỗi duy nhất, ngăn cách bởi \`sep\` (\`"-".join(["2026", "11", "19"]) -> "2026-11-19"\`). Lưu ý: mọi phần tử trong \`ds\` bắt buộc phải là \`str\`.

### 6. Nhóm kiểm tra loại ký tự (trả về True / False)
- \`s.isdigit()\`: Trả về \`True\` nếu chuỗi không rỗng và **toàn là chữ số** (\`'0'\`–\`'9'\`). Lưu ý: dấu \`-\`, dấu \`.\`, dấu cách sẽ làm trả về \`False\`.
- \`s.isalpha()\`: Trả về \`True\` nếu chuỗi không rỗng và **toàn là chữ cái** (không có số, không có dấu cách).
- \`s.isalnum()\`: Trả về \`True\` nếu chuỗi không rỗng và **chỉ gồm chữ cái và/hoặc chữ số** (không có dấu cách hay ký tự đặc biệt).
- \`s.isspace()\`: Trả về \`True\` nếu chuỗi không rỗng và **toàn là khoảng trắng** (dấu cách, \`\\t\`, \`\\n\`).
- \`s.islower()\` / \`s.isupper()\`: Trả về \`True\` nếu có ít nhất 1 chữ cái và **tất cả chữ cái đều viết thường / viết HOA**.
- \`s.istitle()\`: Trả về \`True\` nếu viết hoa đúng kiểu Title Case (chữ đầu mỗi từ viết hoa).

### 7. Nhóm căn lề & bổ sung ký tự
- \`s.zfill(width)\`: Thêm các số \`'0'\` vào bên trái cho đủ độ dài \`width\` (\`"42".zfill(5) -> "00042"\`).
- \`s.ljust(w, ch)\` / \`s.rjust(w, ch)\` / \`s.center(w, ch)\`: Căn trái / căn phải / căn giữa chuỗi trong độ rộng \`w\`, phần trống điền bằng ký tự \`ch\` (mặc định dấu cách).`,
    codeSnippet: `# Tổng hợp các hàm & phương thức chuỗi thường dùng
s = "  Hoc Python 2026!  "
clean = s.strip()                  # "Hoc Python 2026!"
words = clean.split()              # ['Hoc', 'Python', '2026!']

print("Độ dài:", len(clean))       # 16
print("Hoa / Thường:", clean.upper(), "|", clean.lower())
print("Thay thế:", clean.replace("2026", "vui"))
print("Tìm 'Python':", clean.find("Python"))   # 4 (không thấy trả -1)
print("Đếm chữ 'o':", clean.count("o"))        # 2
print("Nối bằng '-':", "-".join(words))        # Hoc-Python-2026!
print("Thêm số 0 đầu:", "45".zfill(5))         # 00045
print("Đảo ngược:", clean[::-1])

# Đếm chữ cái, chữ số, khoảng trắng
chu = sum(1 for c in clean if c.isalpha())
so = sum(1 for c in clean if c.isdigit())
print(f"Chữ cái: {chu}, Chữ số: {so}")

# Kiểm tra chuỗi Palindrome (bỏ khoảng trắng & không phân biệt hoa/thường)
p = "Madam".lower()
print("Palindrome:", p == p[::-1])`,
    tips: [
      "Chuỗi trong Python là kiểu bất biến (immutable): gọi s.lower(), s.strip() hay s.replace() KHÔNG làm thay đổi biến s ban đầu mà tạo ra chuỗi MỚI. Muốn lưu lại phải gán: s = s.lower().",
      "Dùng s.find(x) thay cho s.index(x) khi chưa chắc x có trong chuỗi: find trả về -1, còn index sẽ gây lỗi ValueError làm dừng chương trình.",
      "Phân biệt s.split() và s.split(' '): split() không tham số tự gộp và bỏ mọi khoảng trắng thừa ở đầu/cuối/giữa, còn split(' ') tách từng dấu cách một nên có thể sinh ra chuỗi rỗng ''.",
      "Khi dùng sep.join(ds), nếu ds chứa số (vd [1, 2, 3]) phải ép sang chuỗi trước: ' '.join(str(x) for x in ds).",
      "Các hàm kiểm tra như isdigit(), isalpha() trả về False nếu chuỗi rỗng '' hoặc có chứa khoảng trắng."
    ]
  },
  {
    id: "topic-5",
    title: "5. Danh sách (List) & Phương thức hữu ích",
    category: "Cấu trúc dữ liệu",
    summary: "Khởi tạo, chỉ số, duyệt, thêm (append), xóa (pop, remove), sắp xếp (sort) và hàm thống kê (len, sum, min, max).",
    content: `### Thao tác cơ bản với List
- Khởi tạo: \`a = [1, 2, 3, 4, 5]\` hoặc \`a = []\`
- Truy cập: \`a[0]\`, \`a[-1]\`, cắt lát \`a[1:4]\`
- Duyệt: \`for x in a:\` hoặc \`for i in range(len(a)):\`

### Các phương thức phổ biến
- \`a.append(x)\`: Thêm phần tử x vào cuối danh sách.
- \`a.insert(i, x)\`: Chèn phần tử x vào vị trí chỉ số i.
- \`a.pop()\`: Xóa và trả về phần tử cuối cùng (hoặc \`a.pop(i)\`).
- \`a.remove(x)\`: Xóa phần tử đầu tiên có giá trị bằng x.
- \`a.sort()\`: Sắp xếp danh sách tại chỗ theo thứ tự tăng dần (\`reverse=True\` để giảm dần).
- \`len(a)\`, \`sum(a)\`, \`min(a)\`, \`max(a)\`: Các hàm thống kê chuẩn.`,
    codeSnippet: `# Nhập danh sách N số nguyên và tính tổng các số chẵn
n = int(input())
numbers = []
for _ in range(n):
    numbers.append(int(input()))

even_sum = sum(x for x in numbers if x % 2 == 0)
print(f"Tổng số chẵn: {even_sum}")`,
    tips: [
      "Dùng hàm sum(), min(), max() trực tiếp trên List giúp code ngắn gọn và tối ưu hơn nhiều so với tự viết vòng lặp tìm kiếm."
    ]
  },
  {
    id: "topic-6",
    title: "6. Hàm (Functions) trong Python",
    category: "Hàm & Module",
    summary: "Định nghĩa hàm def, tham số truyền vào, giá trị trả về return, tham số mặc định và phạm vi biến.",
    content: `### Cú pháp định nghĩa hàm
\`\`\`python
def ten_ham(tham_so_1, tham_so_2=gia_tri_mac_dinh):
    # Các câu lệnh xử lý
    return ket_qua
\`\`\`

### Lợi ích của việc sử dụng hàm
1. **Tái sử dụng mã nguồn (Reusability)**: Viết một lần, gọi ở nhiều nơi.
2. **Module hóa**: Chia nhỏ bài toán phức tạp thành các hàm con đơn giản, dễ đọc và dễ gỡ lỗi.
3. **Phạm vi biến (Scope)**: Biến tạo bên trong hàm là biến cục bộ (Local variable), không ảnh hưởng đến biến bên ngoài (Global variable).`,
    codeSnippet: `# Hàm kiểm tra số nguyên tố
def is_prime(n):
    if n < 2:
        return False
    for i in range(2, int(n**0.5) + 1):
        if n % i == 0:
            return False
    return True

num = int(input())
if is_prime(num):
    print("YES")
else:
    print("NO")`,
    tips: [
      "Lệnh return sẽ kết thúc hàm ngay lập tức khi được thực thi và trả giá trị về cho nơi gọi hàm."
    ]
  },
  {
    id: "topic-7",
    title: "7. Thư viện NumPy (ndarray, Cắt lát, Reshape, Random & ufunc)",
    category: "Khoa học dữ liệu",
    summary: "Khởi tạo ndarray, cắt lát, dtype/astype, copy/view, reshape, duyệt nditer, nối/tách, lọc Boolean, random và hàm phổ quát ufuncs.",
    content: `### 1. Khởi tạo, Chỉ mục, Cắt lát & Kiểu dữ liệu
- Nạp chuẩn: \`import numpy as np\`
- Tạo mảng: \`np.array([1, 2, 3])\` (1-D), \`np.array([[1, 2], [3, 4]])\` (2-D), \`np.arange(start, stop, step)\`, \`np.zeros()\`, \`np.ones()\`.
- Kiểm tra & ép kiểu: \`arr.ndim\`, \`arr.shape\`, \`arr.dtype\`, \`arr.astype('i')\`.
- Truy cập & cắt lát: \`arr[i]\`, \`mat[hang, cot]\`, \`arr[start:end:step]\`.

### 2. Copy vs View, Reshape, Nối & Tách
- \`arr.copy()\` tạo bản sao độc lập (\`.base\` là \`None\`); \`arr.view()\` dùng chung bộ nhớ gốc.
- \`arr.reshape(r, c)\` đổi hình dạng (\`-1\` để NumPy tự tính chiều còn lại; \`arr.reshape(-1)\` để làm phẳng).
- Duyệt mọi chiều: \`for x in np.nditer(arr):\`.
- Nối & tách: \`np.concatenate((a, b))\`, \`np.hstack()\`, \`np.vstack()\`, \`np.array_split(arr, k)\`.

### 3. Tìm kiếm, Sắp xếp, Lọc, Random & ufunc
- Tìm kiếm & sắp xếp: \`np.where(arr == x)\`, \`np.searchsorted(arr, x)\`, \`np.sort(arr)\`.
- Lọc Boolean: \`arr[(arr >= 5) & (arr % 2 == 0)]\` (dùng \`&\`, \`|\` với dấu ngoặc đơn).
- Ngẫu nhiên: \`np.random.randint()\`, \`np.random.rand()\`, \`np.random.choice()\`, \`np.random.normal()\`.
- ufuncs & Tập hợp: \`np.add()\`, \`np.around()\`, \`np.cumsum()\`, \`np.diff()\`, \`np.unique()\`, \`np.intersect1d()\`, \`np.union1d()\`.`,
    codeSnippet: `import numpy as np

arr = np.array([12, 5, 18, 3, 25])
# Lọc >= 10 và sắp xếp tăng dần
filtered = np.sort(arr[arr >= 10])
print("Đạt >= 10:", filtered.tolist())

# Ma trận 2x3 & tổng hàng/cột
mat = np.arange(1, 7).reshape(2, 3)
print("Tổng hàng:", mat.sum(axis=1).tolist())
print("Tổng cộng dồn:", np.cumsum(filtered).tolist())`,
    tips: [
      "Luôn đặt mỗi điều kiện lọc trong ngoặc đơn và nối bằng & hoặc |, không dùng từ khóa and/or trên mảng NumPy.",
      "Dùng arr.copy() khi muốn sửa mảng mới mà vẫn bảo toàn dữ liệu mảng gốc."
    ]
  },
  {
    id: "topic-8",
    title: "8. Thư viện Pandas (Series, DataFrame, CSV/JSON, Làm sạch & Tương quan)",
    category: "Khoa học dữ liệu",
    summary: "Làm việc với Series, DataFrame, loc/iloc, đọc CSV/JSON, head/tail/info, làm sạch NaN/trùng lặp, chuẩn hóa ngày và tính corr/plot.",
    content: `### 1. Series & DataFrame cơ bản
- Nạp chuẩn: \`import pandas as pd\`
- \`pd.Series(data, index=[...])\`: Cột dữ liệu 1-D kèm nhãn (có thể tạo từ list hoặc dict).
- \`pd.DataFrame(dict, index=[...])\`: Bảng 2-D nhiều cột.
- Truy cập: \`df['TenCot']\`, \`df.loc['ten_hang']\` (theo nhãn), \`df.iloc[0]\` (theo vị trí nguyên).

### 2. Đọc CSV / JSON & Phân tích tổng quan
- Đọc dữ liệu: \`pd.read_csv('file.csv')\`, \`pd.read_json('file.json')\`, \`pd.read_csv(io.StringIO(text))\`.
- Kiểm tra nhanh: \`df.head(5)\`, \`df.tail(5)\`, \`df.info()\`, \`df.describe()\`, \`df.shape\`, \`df.to_string()\`.

### 3. Làm sạch dữ liệu & Tương quan
- Ô trống: \`df.dropna()\` (xóa dòng thiếu) hoặc \`df.fillna(df['Col'].mean())\` (điền trung bình/trung vị).
- Sai định dạng / giá trị sai: \`pd.to_datetime(df['Ngay'], format='mixed')\`, \`df.loc[df['Phut'] > 120, 'Phut'] = 120\`.
- Trùng lặp: \`df.duplicated()\`, \`df.drop_duplicates()\`.
- Tương quan & Biểu đồ: \`df.corr(numeric_only=True)\` (từ -1 đến +1), \`df.plot(kind='scatter', x='a', y='b')\`.`,
    codeSnippet: `import io
import pandas as pd

csv_text = """Ten,Diem
An,8.0
Binh,NaN
An,8.0
Chi,10.0"""

df = pd.read_csv(io.StringIO(csv_text)).drop_duplicates()
df["Diem"] = pd.to_numeric(df["Diem"], errors="coerce")
df["Diem"] = df["Diem"].fillna(df["Diem"].mean())

print("Số dòng sạch:", len(df))
print("Điểm TB:", round(df["Diem"].mean(), 2))`,
    tips: [
      "Nên xóa các dòng trùng lặp bằng drop_duplicates() trước khi tính mean() để không làm sai lệch thống kê.",
      "Trong df.corr(), hệ số gần +1 là tương quan thuận mạnh, gần -1 là tương quan nghịch mạnh, gần 0 là ít liên hệ tuyến tính."
    ]
  }
];
