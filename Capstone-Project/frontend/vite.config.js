export default ({ mode }) => {
  const port = mode === "gateway" ? 8080 : 8186;
  const proxy = { "/api": process.env.API_URL || `http://127.0.0.1:${port}` };
  return {
    server: { proxy, port: 5181, strictPort: true },
    preview: { proxy, port: 5181, strictPort: true },
  };
};
