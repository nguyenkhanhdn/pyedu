import { AlgorithmProblem } from "../../types";
import { BANG_A_EASY_PROBLEMS } from "./bangAEasy";
import { BANG_A_MEDIUM_PROBLEMS } from "./bangAMedium";
import { BANG_A_HARD_PROBLEMS } from "./bangAHard";

export const BANG_A_BANK_NAME = "Đề thi Bảng A";

export const BANG_A_PROBLEMS: AlgorithmProblem[] = [
  ...BANG_A_EASY_PROBLEMS,
  ...BANG_A_MEDIUM_PROBLEMS,
  ...BANG_A_HARD_PROBLEMS,
];

export const BANG_A_EXCLUDED_SUMMARY = [
  "THT 2022 KV Miền Trung Bài 1: Vẽ hình vuông (Scratch/vẽ hình)",
  "THT 2022 KV Miền Bắc Bài 1: Vẽ hình vuông (Scratch/vẽ hình)",
  "THT 2022 SKQG Bài 1: Vẽ bánh sinh nhật (Scratch/vẽ hình)",
  "THT 2022 KV Miền Nam Bài 1: Bản vẽ khu vực thi đấu (Scratch/vẽ hình)",
  "THT 2023 SKQG Bài 1: Vẽ dấu hoa thị (Scratch/vẽ hình)",
  "[Assembly_Training] Print 'Hello, world' (không phải Python)",
  "Kế hoạch tổ chức hội thi cấp trường (tài liệu hành chính, không phải đề bài)",
];
