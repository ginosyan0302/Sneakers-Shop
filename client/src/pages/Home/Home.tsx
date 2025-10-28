import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productAPI } from '../../services/api';
import ProductCard from '../../components/ProductCard/ProductCard';
import Hero from '../../components/Hero/Hero';
import FilterPanel from '../../components/FilterPanel/FilterPanel';
import './Home.css';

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
  inStock: boolean;
  featured: boolean;
}

const Home: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProducts: 0,
    hasNext: false,
    hasPrev: false
  });

  useEffect(() => {
    fetchProducts();
    fetchFeaturedProducts();
  }, []);

  useEffect(() => {
    filterProducts();
  }, [products, searchParams]);

  const fetchProducts = async (page = 1) => {
    try {
      setLoading(true);
      const response = await productAPI.getProducts({ 
        page, 
        limit: 12 
      });
      setProducts(response.data.data);
      setPagination(response.data.pagination);
    } catch (err) {
      setError('Failed to load products');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeaturedProducts = async () => {
    try {
      const response = await productAPI.getFeaturedProducts();
      setFeaturedProducts(response.data.data);
    } catch (err) {
      console.error('Error fetching featured products:', err);
    }
  };

  const filterProducts = () => {
    let filtered = [...products];
    
    const category = searchParams.get('category');
    const sale = searchParams.get('sale');
    
    if (category) {
      filtered = filtered.filter(product => 
        product.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    if (sale === 'true') {
      filtered = filtered.filter(product => product.onSale === true);
    }
    
    setFilteredProducts(filtered);
  };

  const handleFiltersChange = useCallback((filtered: Product[]) => {
    setFilteredProducts(filtered);
  }, []);

  const handleFiltersReset = useCallback(() => {
    filterProducts();
  }, []);

  const handleFiltersSave = useCallback((savedFilters: any) => {
    console.log('Filters applied and saved:', savedFilters);
    // Scroll to products section to show results
    setTimeout(() => {
      const productsSection = document.querySelector('.products-section');
      if (productsSection) {
        productsSection.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  }, []);

  const handlePageChange = (newPage: number) => {
    fetchProducts(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevPage = () => {
    if (pagination.hasPrev) {
      handlePageChange(pagination.currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (pagination.hasNext) {
      handlePageChange(pagination.currentPage + 1);
    }
  };

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>Oops! Something went wrong</h2>
        <p>{error}</p>
        <button onClick={() => fetchProducts()} className="btn btn-primary">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <Hero />

      {/* Filters Section - Always at the top */}
      <section className="filters-section">
        <div className="container">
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
        </div>
      </section>

      {/* Featured Products Section */}
      {featuredProducts.length > 0 && (
        <section className="featured-section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">Featured Products</h2>
              <p className="section-subtitle">
                Discover our handpicked selection of premium athletic footwear
              </p>
            </div>
            <div className="products-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Products Section */}
      <section className="products-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {searchParams.get('category') ? 
                `${searchParams.get('category')?.charAt(0).toUpperCase()}${searchParams.get('category')?.slice(1)} Products` :
                searchParams.get('sale') === 'true' ? 'Sale Products' :
                'All Products'
              }
            </h2>
            <p className="section-subtitle">
              {searchParams.get('category') ? 
                `Explore our ${searchParams.get('category')} collection` :
                searchParams.get('sale') === 'true' ? 
                'Discover amazing deals and discounts' :
                'Explore our complete collection of athletic shoes'
              }
            </p>
          </div>
          
          {filteredProducts.length > 0 ? (
            <>
              <div className="products-grid">
                {filteredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button 
                    className="pagination-btn"
                    onClick={handlePrevPage}
                    disabled={!pagination.hasPrev}
                  >
                    Previous
                  </button>
                  
                  <div className="pagination-numbers">
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((pageNum) => {
                      // Show only a few pages around current
                      const showPage = 
                        pageNum === 1 || 
                        pageNum === pagination.totalPages || 
                        Math.abs(pageNum - pagination.currentPage) <= 2;
                      
                      if (!showPage) {
                        // Show ellipsis for skipped pages
                        if (pageNum === 2 && pagination.currentPage > 4) {
                          return <span key={pageNum} className="pagination-ellipsis">...</span>;
                        }
                        if (pageNum === pagination.totalPages - 1 && pagination.currentPage < pagination.totalPages - 3) {
                          return <span key={pageNum} className="pagination-ellipsis">...</span>;
                        }
                        return null;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          className={`pagination-number ${pageNum === pagination.currentPage ? 'active' : ''}`}
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  
                  <button 
                    className="pagination-btn"
                    onClick={handleNextPage}
                    disabled={!pagination.hasNext}
                  >
                    Next
                  </button>
                  
                  <div className="pagination-info">
                    <span className="pagination-total">
                      {pagination.totalProducts} products
                    </span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <h3>No products found</h3>
              <p>We're working on adding more amazing products. Check back soon!</p>
            </div>
          )}
        </div>
      </section>

      {/* Categories Section */}
      <section className="categories-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Shop by Category</h2>
            <p className="section-subtitle">
              Find the perfect shoes for your activity
            </p>
          </div>
          <div className="categories-grid">
            <Link to="/?category=running" className="category-card">
              <div className="category-icon">🏃</div>
              <h3>Running</h3>
              <p>Performance shoes for every runner</p>
            </Link>
            <Link to="/?category=basketball" className="category-card">
              <div className="category-icon">🏀</div>
              <h3>Basketball</h3>
              <p>Court-ready basketball shoes</p>
            </Link>
            <Link to="/?category=lifestyle" className="category-card">
              <div className="category-icon">👟</div>
              <h3>Lifestyle</h3>
              <p>Casual comfort for everyday</p>
            </Link>
            <Link to="/?category=sneakers" className="category-card">
              <div className="category-icon">👟</div>
              <h3>Sneakers</h3>
              <p>Classic and modern sneaker styles</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="newsletter-section">
        <div className="container">
          <div className="newsletter-content">
            <h2 className="newsletter-title">Stay in the Loop</h2>
            <p className="newsletter-text">
              Get the latest updates on new releases, exclusive offers, and style tips.
            </p>
            <form className="newsletter-form">
              <input 
                type="email" 
                placeholder="Enter your email address" 
                className="newsletter-input"
                required
              />
              <button type="submit" className="newsletter-btn">
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
