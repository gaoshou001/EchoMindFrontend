// Static hosting uses VITE_PYTHON_API_URL / VITE_JAVA_API_URL at build time.
// Docker's entrypoint replaces this file with runtime environment settings.
// Local development falls back to the /api/python and /api/java Vite proxies.
window.__ECHOMIND_CONFIG__ = {}
