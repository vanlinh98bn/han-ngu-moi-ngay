// Có NEXT_PUBLIC_GOC (ví dụ /han-ngu-moi-ngay) thì xuất ra web tĩnh cho GitHub Pages.
const goc = process.env.NEXT_PUBLIC_GOC;

/** @type {import('next').NextConfig} */
export default {
  outputFileTracingRoot: import.meta.dirname,
  // Lint chạy riêng bằng npm run lint.
  eslint: { ignoreDuringBuilds: true },
  // Web tĩnh không có máy chủ, nên dang-web.yml bỏ src/app/api (AI) trước khi build.
  ...(goc && { output: "export", basePath: goc, trailingSlash: true }),
};
