import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { productAPI } from '../../services/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import FilterPanel from '../../components/FilterPanel/FilterPanel';
import './Category.css';

interface Product {
  _id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  onSale?: boolean;
  images: string[];
  category: string;
  subcategory?: string;
  inStock: boolean;
  featured: boolean;
}

const Category: React.FC = () => {
  const { categoryName, subcategoryName } = useParams<{ 
    categoryName: string;
    subcategoryName?: string;
  }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (categoryName) {
      fetchCategoryProducts();
    }
  }, [categoryName, subcategoryName]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchCategoryProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let response;
      if (categoryName === 'sale') {
        // Fetch all products and filter for sale items
        response = await productAPI.getProducts({ limit: 50 });
        const saleProducts = response.data.data.filter((product: Product) => product.onSale === true);
        setProducts(saleProducts);
      } else {
        // Fetch products by category and subcategory
        const params: any = { 
          limit: 50,
          category: categoryName 
        };
        
        if (subcategoryName) {
          params.subcategory = subcategoryName;
        }
        
        response = await productAPI.getProducts(params);
        setProducts(response.data.data);
        setFilteredProducts(response.data.data);
      }
    } catch (err) {
      setError('Failed to load products');
      console.error('Error fetching category products:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFiltersChange = useCallback((filtered: Product[]) => {
    setFilteredProducts(filtered);
  }, []);

  const handleFiltersReset = useCallback(() => {
    setFilteredProducts(products);
  }, [products]);

  const handleFiltersSave = useCallback((savedFilters: any) => {
    console.log('Filters applied and saved:', savedFilters);
    // Scroll to products grid to show results
    setTimeout(() => {
      const productsGrid = document.querySelector('.products-grid');
      if (productsGrid) {
        productsGrid.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  }, []);

  const getCategoryTitle = () => {
    if (categoryName === 'sale') return 'Sale';
    
    const mainCategory = (categoryName?.charAt(0).toUpperCase() || '') + (categoryName?.slice(1) || '');
    
    if (subcategoryName) {
      const subcategory = subcategoryName.charAt(0).toUpperCase() + subcategoryName.slice(1);
      return `${mainCategory} - ${subcategory}`;
    }
    
    return mainCategory || 'Category';
  };

  const getCategoryDescription = () => {
    if (categoryName === 'sale') return 'Discover amazing deals and discounts on our premium footwear collection';
    
    if (subcategoryName) {
      const subcategory = subcategoryName.charAt(0).toUpperCase() + subcategoryName.slice(1);
      return `Explore our ${categoryName} ${subcategory} collection - premium quality footwear for every need`;
    }
    
    if (categoryName === 'men') return 'Explore our complete collection of men\'s athletic and lifestyle footwear';
    if (categoryName === 'women') return 'Discover stylish and comfortable women\'s shoes for every occasion';
    if (categoryName === 'kids') return 'Find the perfect shoes for your little ones with our kids\' collection';
    return `Explore our ${categoryName} collection`;
  };

  if (loading) {
    return (
      <div className="category-page">
        <div className="container">
          <div className="loading">
            <div className="spinner"></div>
            <p>Loading {getCategoryTitle().toLowerCase()} products...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="category-page">
        <div className="container">
          <div className="error-container">
            <h2>Oops! Something went wrong</h2>
            <p>{error}</p>
            <button onClick={fetchCategoryProducts} className="btn btn-primary">
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="category-page">
      <div className="container">
        {/* Category Header */}
        <div className="category-header">
          <h1 className="category-title">{getCategoryTitle()} Products</h1>
          <p className="category-description">{getCategoryDescription()}</p>
          <div className="category-stats">
            <span className="product-count">{filteredProducts.length} products found</span>
          </div>
        </div>

        {/* Filters Section - Always at the top */}
        <section className="filters-section">
          <div className="filters-header">
            <h2 className="filters-title">Filter Products</h2>
            <button 
              className="filter-toggle-btn"
              onClick={() => setShowFilters(!showFilters)}
            >
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>
          
          {showFilters && (
            <FilterPanel
              products={products}
              onFiltersChange={handleFiltersChange}
              onFiltersReset={handleFiltersReset}
              onFiltersSave={handleFiltersSave}
            />
          )}
        </section>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">👟</div>
            <h3>No products found</h3>
            <p>We're working on adding more amazing {getCategoryTitle().toLowerCase()} products. Check back soon!</p>
            <a href="/" className="btn btn-primary">Back to Home</a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Category;
