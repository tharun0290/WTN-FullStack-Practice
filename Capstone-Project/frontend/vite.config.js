const proxy = { "/api": process.env.API_URL || "http://127.0.0.1:8080" };
export default {
  server: { proxy, port: 5181, strictPort: true },
  preview: { proxy, port: 5181, strictPort: true },
};
