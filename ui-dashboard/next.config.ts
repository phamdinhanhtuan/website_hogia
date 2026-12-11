import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Thư mục cha (repo HOGIA) có package-lock.json riêng: chỉ định gốc để Next không đoán nhầm workspace root.
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
