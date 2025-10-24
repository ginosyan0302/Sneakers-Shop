import React, { useState, useEffect } from 'react';
import './FilterPanel.css';

interface FilterOptions {
  sizes: string[];
  colors: string[];
  brands: string[];
  priceRange: [number, number];
  onSale: boolean;
}

interface FilterPanelProps {
  products: any[];
  onFiltersChange: (filteredProducts: any[]) => void;
  onFiltersReset: () => void;
  onFiltersSave?: (filters: FilterOptions) => void;
}

const FilterPanel: React.FC<FilterPanelProps> = ({ 
  products, 
  onFiltersChange, 
  onFiltersReset,
  onFiltersSave
}) => {
  const [filters, setFilters] = useState<FilterOptions>({
    sizes: [],
    colors: [],
    brands: [],
    priceRange: [0, 1000],
    onSale: false
  });

  const [availableOptions, setAvailableOptions] = useState<FilterOptions>({
    sizes: [],
    colors: [],
    brands: [],
    priceRange: [0, 1000],
    onSale: false
  });

  const [searchResults, setSearchResults] = useState<number>(0);
  const [isSearching, setIsSearching] = useState(false);

  // Загружаем сохраненные фильтры при инициализации
  useEffect(() => {
    const savedFilters = localStorage.getItem('mini-shop-filters');
    if (savedFilters) {
      try {
        const parsedFilters = JSON.parse(savedFilters);
        setFilters(parsedFilters);
      } catch (error) {
        console.error('Error loading saved filters:', error);
      }
    }
  }, []);

  // Извлекаем уникальные опции из всех продуктов
  useEffect(() => {
    if (products.length === 0) return;

    const allSizes = new Set<string>();
    const allColors = new Set<string>();
    const allBrands = new Set<string>();
    let minPrice = Infinity;
    let maxPrice = -Infinity;

    products.forEach(product => {
      // Размеры
      if (product.sizes && Array.isArray(product.sizes)) {
        product.sizes.forEach((size: string) => allSizes.add(size));
      }
      
      // Цвета
      if (product.colors && Array.isArray(product.colors)) {
        product.colors.forEach((color: string) => allColors.add(color));
      }
      
      // Бренды
      if (product.brand) {
        allBrands.add(product.brand);
      }
      
      // Цены
      if (product.price) {
        minPrice = Math.min(minPrice, product.price);
        maxPrice = Math.max(maxPrice, product.price);
      }
    });

    setAvailableOptions({
      sizes: Array.from(allSizes).sort((a, b) => parseInt(a) - parseInt(b)),
      colors: Array.from(allColors).sort(),
      brands: Array.from(allBrands).sort(),
      priceRange: [minPrice === Infinity ? 0 : minPrice, maxPrice === -Infinity ? 1000 : maxPrice],
      onSale: false
    });

    // Устанавливаем начальный диапазон цен только если нет сохраненных фильтров
    const savedFilters = localStorage.getItem('mini-shop-filters');
    if (!savedFilters) {
      setFilters(prev => ({
        ...prev,
        priceRange: [minPrice === Infinity ? 0 : minPrice, maxPrice === -Infinity ? 1000 : maxPrice]
      }));
    }
  }, [products]);

  // Применяем фильтры автоматически при каждом изменении
  useEffect(() => {
    const filteredProducts = products.filter(product => {
      // Фильтр по размерам
      if (filters.sizes.length > 0) {
        const hasMatchingSize = filters.sizes.some((size: string) => 
          product.sizes && product.sizes.includes(size)
        );
        if (!hasMatchingSize) return false;
      }

      // Фильтр по цветам
      if (filters.colors.length > 0) {
        const hasMatchingColor = filters.colors.some((color: string) => 
          product.colors && product.colors.includes(color)
        );
        if (!hasMatchingColor) return false;
      }

      // Фильтр по брендам
      if (filters.brands.length > 0) {
        if (!filters.brands.includes(product.brand)) return false;
      }

      // Фильтр по цене
      if (product.price < filters.priceRange[0] || product.price > filters.priceRange[1]) {
        return false;
      }

      // Фильтр по скидке
      if (filters.onSale && !product.onSale) {
        return false;
      }

      return true;
    });

    // Обновляем количество результатов
    setSearchResults(filteredProducts.length);
    
    // Применяем фильтры
    onFiltersChange(filteredProducts);
  }, [filters, products]); // Убрали onFiltersChange из зависимостей

  const handleSizeChange = (size: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      sizes: checked 
        ? [...prev.sizes, size]
        : prev.sizes.filter(s => s !== size)
    }));
  };

  const handleColorChange = (color: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      colors: checked 
        ? [...prev.colors, color]
        : prev.colors.filter(c => c !== color)
    }));
  };

  const handleBrandChange = (brand: string, checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      brands: checked 
        ? [...prev.brands, brand]
        : prev.brands.filter(b => b !== brand)
    }));
  };

  const handlePriceRangeChange = (index: number, value: number) => {
    setFilters(prev => ({
      ...prev,
      priceRange: index === 0 
        ? [value, prev.priceRange[1]]
        : [prev.priceRange[0], value]
    }));
  };

  const handleSaleChange = (checked: boolean) => {
    setFilters(prev => ({
      ...prev,
      onSale: checked
    }));
  };

  const resetFilters = () => {
    setFilters({
      sizes: [],
      colors: [],
      brands: [],
      priceRange: availableOptions.priceRange,
      onSale: false
    });
    onFiltersReset();
  };

  const saveFilters = () => {
    setIsSearching(true);
    
    // Save to localStorage
    localStorage.setItem('mini-shop-filters', JSON.stringify(filters));
    
    // Callback for additional actions
    if (onFiltersSave) {
      onFiltersSave(filters);
    }
    
    // Reset searching state
    setTimeout(() => setIsSearching(false), 300);
  };

  const hasActiveFilters = () => {
    return filters.sizes.length > 0 || 
           filters.colors.length > 0 || 
           filters.brands.length > 0 || 
           filters.onSale ||
           filters.priceRange[0] !== availableOptions.priceRange[0] ||
           filters.priceRange[1] !== availableOptions.priceRange[1];
  };

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3 className="filter-title">Filters</h3>
        <div className="filter-actions">
          <button 
            className="save-filters-btn"
            onClick={saveFilters}
            type="button"
            disabled={!hasActiveFilters() || isSearching}
          >
            {isSearching ? 'Saving...' : 'Save Filters'}
          </button>
          {hasActiveFilters() && (
            <button 
              className="reset-filters-btn"
              onClick={resetFilters}
              type="button"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Size Filter */}
      {availableOptions.sizes.length > 0 && (
        <div className="filter-section">
          <h4 className="filter-section-title">Size</h4>
          <div className="filter-options">
            {availableOptions.sizes.map(size => (
              <label key={size} className="filter-option">
                <input
                  type="checkbox"
                  checked={filters.sizes.includes(size)}
                  onChange={(e) => handleSizeChange(size, e.target.checked)}
                />
                <span className="filter-option-label">{size}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Color Filter */}
      {availableOptions.colors.length > 0 && (
        <div className="filter-section">
          <h4 className="filter-section-title">Color</h4>
          <div className="filter-options">
            {availableOptions.colors.map(color => (
              <label key={color} className="filter-option">
                <input
                  type="checkbox"
                  checked={filters.colors.includes(color)}
                  onChange={(e) => handleColorChange(color, e.target.checked)}
                />
                <span className="filter-option-label">{color}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Brand Filter */}
      {availableOptions.brands.length > 0 && (
        <div className="filter-section">
          <h4 className="filter-section-title">Brand</h4>
          <div className="filter-options">
            {availableOptions.brands.map(brand => (
              <label key={brand} className="filter-option">
                <input
                  type="checkbox"
                  checked={filters.brands.includes(brand)}
                  onChange={(e) => handleBrandChange(brand, e.target.checked)}
                />
                <span className="filter-option-label">{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Filter */}
      <div className="filter-section">
        <h4 className="filter-section-title">Price</h4>
        <div className="price-range">
          <div className="price-inputs">
            <input
              type="number"
              value={filters.priceRange[0]}
              onChange={(e) => handlePriceRangeChange(0, parseInt(e.target.value) || 0)}
              min={availableOptions.priceRange[0]}
              max={availableOptions.priceRange[1]}
              className="price-input"
            />
            <span className="price-separator">-</span>
            <input
              type="number"
              value={filters.priceRange[1]}
              onChange={(e) => handlePriceRangeChange(1, parseInt(e.target.value) || 0)}
              min={availableOptions.priceRange[0]}
              max={availableOptions.priceRange[1]}
              className="price-input"
            />
          </div>
          <div className="price-range-slider">
            <input
              type="range"
              min={availableOptions.priceRange[0]}
              max={availableOptions.priceRange[1]}
              value={filters.priceRange[0]}
              onChange={(e) => handlePriceRangeChange(0, parseInt(e.target.value))}
              className="price-slider"
            />
            <input
              type="range"
              min={availableOptions.priceRange[0]}
              max={availableOptions.priceRange[1]}
              value={filters.priceRange[1]}
              onChange={(e) => handlePriceRangeChange(1, parseInt(e.target.value))}
              className="price-slider"
            />
          </div>
        </div>
      </div>

      {/* Sale Filter */}
      <div className="filter-section">
        <label className="filter-option">
          <input
            type="checkbox"
            checked={filters.onSale}
            onChange={(e) => handleSaleChange(e.target.checked)}
          />
          <span className="filter-option-label">On Sale Only</span>
        </label>
      </div>

      {/* Search Results */}
      {hasActiveFilters() && (
        <div className="search-results">
          <div className="search-results-info">
            <span className="search-results-count">
              {searchResults > 0 ? `Found ${searchResults} products` : 'No products found'}
            </span>
            <span className="search-results-icon">🔍</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilterPanel;
