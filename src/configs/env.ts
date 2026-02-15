export const env = {
  BACKEND_URL: import.meta.env['VITE_SUPABASE_URL'],
  BACKEND_PUBLISHABLE_KEY: import.meta.env['VITE_SUPABASE_PUBLISHABLE_KEY'],
  BACKEND_ANON_KEY: import.meta.env['VITE_SUPABASE_ANON_KEY'],
  /** API server base URL (e.g. http://localhost:4000) - nếu có thì Chat AI gọi qua server thay vì trực tiếp OpenAI */
  API_BASE_URL: import.meta.env['VITE_API_BASE_URL'] ?? ''
}
