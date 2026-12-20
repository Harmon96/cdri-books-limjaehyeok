import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

/** 의존 방향: app → pages → features/(search, wishlist) → features/book → shared */
const deepImport = {
  group: ['@/features/*/*'],
  message: '다른 feature는 index.ts로만 가져옵니다.',
};
const forbid = (files, group, message) => ({
  files,
  rules: {
    'no-restricted-imports': ['error', { patterns: [{ group, message }, deepImport] }],
  },
});

export default tseslint.config(
  { ignores: ['dist', 'coverage', '.vercel'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  reactHooks.configs.flat['recommended-latest'],
  {
    rules: {
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'no-restricted-imports': ['error', { patterns: [deepImport] }],
    },
  },
  forbid(
    ['src/shared/**'],
    ['@/features/*', '@/pages/*', '@/app/*'],
    'shared는 상위 계층을 알지 못합니다.',
  ),
  forbid(
    ['src/features/book/**'],
    ['@/features/search', '@/features/wishlist', '@/pages/*', '@/app/*'],
    'book은 검색과 찜을 알지 못합니다.',
  ),
  forbid(
    ['src/features/search/**'],
    ['@/features/wishlist', '@/pages/*', '@/app/*'],
    'search와 wishlist는 pages에서만 연결합니다.',
  ),
  forbid(
    ['src/features/wishlist/**'],
    ['@/features/search', '@/pages/*', '@/app/*'],
    'search와 wishlist는 pages에서만 연결합니다.',
  ),
  {
    // 테스트는 저장소나 응답 타입처럼 공개하지 않은 부분도 직접 다룬다.
    files: ['src/test/**', 'src/**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-imports': 'off' },
  },
);
