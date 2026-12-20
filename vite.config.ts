import { fileURLToPath } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { loadEnv, type ProxyOptions } from 'vite';
import { defineConfig } from 'vitest/config';

const KAKAO_ORIGIN = 'https://dapi.kakao.com';
const KAKAO_BOOK_PATH = '/v3/search/book';

/**
 * 브라우저는 `/api/books`만 호출하고 REST API 키는 이 서버가 붙인다.
 * 배포 환경에서는 `api/books.ts`가 같은 역할을 한다.
 */
function createBookProxy(apiKey: string): Record<string, ProxyOptions> {
  return {
    '/api/books': {
      target: KAKAO_ORIGIN,
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api\/books/, KAKAO_BOOK_PATH),
      headers: { Authorization: `KakaoAK ${apiKey}` },
    },
  };
}

export default defineConfig(({ command, mode, isPreview }) => {
  const { KAKAO_REST_API_KEY: apiKey = '' } = loadEnv(mode, process.cwd(), 'KAKAO_');
  const isServing = (command === 'serve' || isPreview) && mode !== 'test';

  if (isServing && !apiKey) {
    throw new Error(
      'KAKAO_REST_API_KEY가 없습니다. .env.example을 .env로 복사하고 Kakao REST API 키를 넣어 주세요.',
    );
  }

  const proxy = createBookProxy(apiKey);

  return {
    plugins: [react(), tailwindcss()],
    resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    server: { proxy },
    preview: { proxy },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
      css: false,
    },
  };
});
