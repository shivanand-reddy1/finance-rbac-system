const DASHBOARD_CACHE_PREFIX = "dashboard_";
const DEFAULT_TTL_SECONDS = Number(
  process.env.DASHBOARD_CACHE_TTL_SECONDS || 60,
);

const cache = new Map();

const now = () => Date.now();

const makeCacheKey = (...parts) => parts.join("_");

const getCache = (key) => {
  const cached = cache.get(key);
  if (!cached) return null;

  if (cached.expiresAt <= now()) {
    cache.delete(key);
    return null;
  }

  return cached.value;
};

const setCache = (key, value, ttlSeconds = DEFAULT_TTL_SECONDS) => {
  const expiresAt =
    now() + Math.max(1, Number(ttlSeconds || DEFAULT_TTL_SECONDS)) * 1000;
  cache.set(key, { value, expiresAt });
};

const hasCache = (key) => {
  return getCache(key) !== null;
};

const deleteCache = (key) => {
  cache.delete(key);
};

const clearCacheByPrefix = (prefix) => {
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
    }
  }
};

const invalidateDashboardCache = () => {
  clearCacheByPrefix(DASHBOARD_CACHE_PREFIX);
};

module.exports = {
  DASHBOARD_CACHE_PREFIX,
  DEFAULT_TTL_SECONDS,
  makeCacheKey,
  getCache,
  setCache,
  hasCache,
  deleteCache,
  clearCacheByPrefix,
  invalidateDashboardCache,
};
