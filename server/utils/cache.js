const NodeCache = require('node-cache');

// Создаем кэш с TTL 5 минут
const productCache = new NodeCache({ 
  stdTTL: 300, // 5 минут
  checkperiod: 60, // проверка каждую минуту
  useClones: false
});

// Кэш для категорий и брендов (TTL 10 минут)
const metaCache = new NodeCache({ 
  stdTTL: 600, // 10 минут
  checkperiod: 120, // проверка каждые 2 минуты
  useClones: false
});

// Функция для генерации ключа кэша
const generateCacheKey = (params) => {
  const sortedParams = Object.keys(params)
    .sort()
    .reduce((result, key) => {
      result[key] = params[key];
      return result;
    }, {});
  
  return `products:${JSON.stringify(sortedParams)}`;
};

// Функция для получения товаров из кэша или API
const getCachedProducts = async (params, fetchFunction) => {
  const cacheKey = generateCacheKey(params);
  
  // Пытаемся получить из кэша
  const cachedData = productCache.get(cacheKey);
  if (cachedData) {
    console.log(`📦 Cache HIT for key: ${cacheKey}`);
    return cachedData;
  }
  
  // Если нет в кэше, получаем из API
  console.log(`📦 Cache MISS for key: ${cacheKey}`);
  const data = await fetchFunction();
  
  // Сохраняем в кэш
  productCache.set(cacheKey, data);
  
  return data;
};

// Функция для получения метаданных из кэша
const getCachedMeta = async (key, fetchFunction) => {
  const cachedData = metaCache.get(key);
  if (cachedData) {
    console.log(`📊 Meta Cache HIT for key: ${key}`);
    return cachedData;
  }
  
  console.log(`📊 Meta Cache MISS for key: ${key}`);
  const data = await fetchFunction();
  
  metaCache.set(key, data);
  
  return data;
};

// Функция для очистки кэша при изменении товаров
const clearProductCache = () => {
  productCache.flushAll();
  console.log('🗑️ Product cache cleared');
};

// Функция для очистки мета-кэша
const clearMetaCache = () => {
  metaCache.flushAll();
  console.log('🗑️ Meta cache cleared');
};

// Статистика кэша
const getCacheStats = () => {
  return {
    products: {
      keys: productCache.keys().length,
      hits: productCache.getStats().hits,
      misses: productCache.getStats().misses,
      hitRate: productCache.getStats().hits / (productCache.getStats().hits + productCache.getStats().misses) * 100
    },
    meta: {
      keys: metaCache.keys().length,
      hits: metaCache.getStats().hits,
      misses: metaCache.getStats().misses,
      hitRate: metaCache.getStats().hits / (metaCache.getStats().hits + metaCache.getStats().misses) * 100
    }
  };
};

module.exports = {
  getCachedProducts,
  getCachedMeta,
  clearProductCache,
  clearMetaCache,
  getCacheStats
};
