// Có NEXT_PUBLIC_GOC (ví dụ /han-ngu-moi-ngay) thì xuất ra web tĩnh cho GitHub Pages.
const goc = process.env.NEXT_PUBLIC_GOC;

/** @type {import('next').NextConfig} */
export default {
  outputFileTracingRoot: import.meta.dirname,
  // Lint chạy riêng bằng npm run lint.
  eslint: { ignoreDuringBuilds: true },
  // Web tĩnh không có máy chủ, nên bỏ route.ts (AI) bằng cách chỉ nhận tệp .tsx làm trang.
  ...(goc && { output: "export", basePath: goc, trailingSlash: true, pageExtensions: ["tsx"] }),
};
