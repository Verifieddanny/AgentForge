const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = {
  base: API_URL,
  ws: API_URL.replace(/^http/, "ws"),
  url: (path: string) => `${API_URL}${path}`,
  wsUrl: (path: string) => `${API_URL.replace(/^http/, "ws")}${path}`,
};
