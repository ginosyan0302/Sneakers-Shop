import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import { useCurrency } from '../../context/CurrencyContext';
import { productAPI } from '../../services/api';
import Logo from '../Logo/Logo';
import CurrencySwitcher from '../CurrencySwitcher/CurrencySwitcher';
import './Header.css';

interface Product {
  _id: string;
  name: string;
  brand: string;
  price: number;
  images: string[];
  category: string;
}

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [subcategories, setSubcategories] = useState<{[key: string]: string[]}>({});
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { state } = useCart();
  const { user, isAuthenticated, logout } = useAuth();
  const { state: wishlistState } = useWishlist();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  // Check if admin is logged in
  const isAdminLoggedIn = localStorage.getItem('adminToken') !== null;

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleCategoryMouseEnter = (category: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setHoveredCategory(category);
  };

  const handleCategoryMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setHoveredCategory(null);
    }, 150);
  };

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
    if (!isSearchOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    } else {
      setSearchQuery('');
      setSearchResults([]);
      setShowResults(false);
    }
  };

  // Search functionality
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    
    if (query.trim().length < 2) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(async () => {
      await performSearch(query);
    }, 300);
  };

  const performSearch = async (query: string) => {
    try {
      setIsSearching(true);
      const response = await productAPI.getProducts({ 
        search: query,
        limit: 8 
      });
      setSearchResults(response.data.data);
      setShowResults(true);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setSearchResults([]);
      setShowResults(false);
      setIsSearchOpen(false);
    }
  };

  const handleProductClick = (productId: string) => {
    navigate(`/product/${productId}`);
    setSearchQuery('');
    setSearchResults([]);
    setShowResults(false);
    setIsSearchOpen(false);
  };

  // Close search when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isSearchOpen && !(event.target as Element).closest('.search-bar')) {
        setShowResults(false);
      }
    };

    if (isSearchOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isSearchOpen]);

  // Load subcategories on mount
  useEffect(() => {
    const loadSubcategories = async () => {
      try {
        const response = await productAPI.getCategories();
        if (response.data.success) {
          setSubcategories(response.data.data.subcategories || {});
        }
      } catch (error) {
        console.error('Error loading subcategories:', error);
      }
    };

    loadSubcategories();
  }, []);

  // Cleanup timeouts on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  const handleCartClick = () => {
    navigate('/cart');
  };

  const toggleUserMenu = () => {
    setIsUserMenuOpen(!isUserMenuOpen);
  };

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
    navigate('/');
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/');
    window.location.reload(); // Refresh to update header state
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <Link to="/" className="header-logo-link">
            <Logo size="medium" variant="light" />
          </Link>

          {/* Navigation */}
          <nav className={`nav ${isMenuOpen ? 'nav-open' : ''}`}>
            <ul className="nav-list">
              <li className="nav-item">
                <Link to="/" className="nav-link">HOME</Link>
              </li>
              <li 
                className="nav-item dropdown"
                onMouseEnter={() => handleCategoryMouseEnter('men')}
                onMouseLeave={handleCategoryMouseLeave}
              >
                <Link to="/category/men" className="nav-link">
                  Men
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="dropdown-arrow">
                    <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </Link>
                {hoveredCategory === 'men' && subcategories.men && (
                  <div 
                    className="dropdown-menu"
                    onMouseEnter={() => handleCategoryMouseEnter('men')}
                    onMouseLeave={handleCategoryMouseLeave}
                  >
                    {subcategories.men.map((subcategory) => (
                      <Link 
                        key={subcategory}
                        to={`/category/men/${subcategory.toLowerCase()}`}
                        className="dropdown-item"
                        onClick={() => setHoveredCategory(null)}
                      >
                        {subcategory}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
              <li 
                className="nav-item dropdown"
                onMouseEnter={() => handleCategoryMouseEnter('women')}
                onMouseLeave={handleCategoryMouseLeave}
              >
                <Link to="/category/women" className="nav-link">
                  Women
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="dropdown-arrow">
                    <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </Link>
                {hoveredCategory === 'women' && subcategories.women && (
                  <div 
                    className="dropdown-menu"
                    onMouseEnter={() => handleCategoryMouseEnter('women')}
                    onMouseLeave={handleCategoryMouseLeave}
                  >
                    {subcategories.women.map((subcategory) => (
                      <Link 
                        key={subcategory}
                        to={`/category/women/${subcategory.toLowerCase()}`}
                        className="dropdown-item"
                        onClick={() => setHoveredCategory(null)}
                      >
                        {subcategory}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
              <li 
                className="nav-item dropdown"
                onMouseEnter={() => handleCategoryMouseEnter('kids')}
                onMouseLeave={handleCategoryMouseLeave}
              >
                <Link to="/category/kids" className="nav-link">
                  Kids
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="dropdown-arrow">
                    <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </Link>
                {hoveredCategory === 'kids' && subcategories.kids && (
                  <div 
                    className="dropdown-menu"
                    onMouseEnter={() => handleCategoryMouseEnter('kids')}
                    onMouseLeave={handleCategoryMouseLeave}
                  >
                    {subcategories.kids.map((subcategory) => (
                      <Link 
                        key={subcategory}
                        to={`/category/kids/${subcategory.toLowerCase()}`}
                        className="dropdown-item"
                        onClick={() => setHoveredCategory(null)}
                      >
                        {subcategory}
                      </Link>
                    ))}
                  </div>
                )}
              </li>
              <li className="nav-item">
                <Link to="/category/sale" className="nav-link">Sale</Link>
              </li>
              <li className="nav-item">
                <Link to="/about" className="nav-link">About Us</Link>
              </li>
              <li className="nav-item">
                <Link to="/contact" className="nav-link">Contact Us</Link>
              </li>
            </ul>
          </nav>

          {/* Right side actions */}
          <div className="header-actions">
            {/* Search */}
            <button 
              className="action-btn search-btn"
              onClick={toggleSearch}
              aria-label="Search"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path 
                  d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </button>


            {/* Admin Logout Button - only show if admin is logged in */}
            {isAdminLoggedIn && (
              <button 
                className="action-btn admin-logout-btn"
                onClick={handleAdminLogout}
                aria-label="Admin Logout"
                title="Admin Logout"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M16 17L21 12L16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="admin-text">Logout</span>
              </button>
            )}

            {/* User Account */}
            {isAuthenticated && user ? (
              <div className="user-menu-wrapper">
                <button 
                  className="action-btn user-btn"
                  onClick={toggleUserMenu}
                  aria-label="User Account"
                >
                  <div className="user-avatar">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                </button>
                
                {isUserMenuOpen && (
                  <div className="user-dropdown">
                    <div className="user-dropdown-header">
                      <div className="user-dropdown-name">{user.name}</div>
                      <div className="user-dropdown-email">{user.email}</div>
                    </div>
                    <div className="user-dropdown-divider"></div>
                    <Link 
                      to="/profile" 
                      className="user-dropdown-item"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      My Profile
                    </Link>
                    <button 
                      className="user-dropdown-item"
                      onClick={handleLogout}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M16 17L21 12L16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="action-btn login-btn" aria-label="Login">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </Link>
            )}

            {/* Wishlist */}
            <button 
              className="action-btn wishlist-btn"
              onClick={() => navigate('/wishlist')}
              aria-label="Wishlist"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path 
                  d="M20.84 4.61C20.3292 4.099 19.7228 3.69364 19.0554 3.41708C18.3879 3.14052 17.6725 2.99817 16.95 2.99817C16.2275 2.99817 15.5121 3.14052 14.8446 3.41708C14.1772 3.69364 13.5708 4.099 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.5783 8.50903 2.9987 7.05 2.9987C5.59096 2.9987 4.19169 3.5783 3.16 4.61C2.1283 5.6417 1.5487 7.04097 1.5487 8.5C1.5487 9.95903 2.1283 11.3583 3.16 12.39L12 21.23L20.84 12.39C21.351 11.8792 21.7563 11.2728 22.0329 10.6053C22.3095 9.93789 22.4518 9.22248 22.4518 8.5C22.4518 7.77752 22.3095 7.06211 22.0329 6.39467C21.7563 5.72723 21.351 5.1208 20.84 4.61Z" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
              {wishlistState.itemCount > 0 && (
                <span className="wishlist-badge">{wishlistState.itemCount}</span>
              )}
            </button>

            {/* Currency Switcher */}
            <CurrencySwitcher />

            {/* Cart */}
            <button 
              className="action-btn cart-btn"
              onClick={handleCartClick}
              aria-label="Shopping Cart"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path 
                  d="M9 22C9.55228 22 10 21.5523 10 21C10 20.4477 9.55228 20 9 20C8.44772 20 8 20.4477 8 21C8 21.5523 8.44772 22 9 22Z" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path 
                  d="M20 22C20.5523 22 21 21.5523 21 21C21 20.4477 20.5523 20 20 20C19.4477 20 19 20.4477 19 21C19 21.5523 19.4477 22 20 22Z" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
                <path 
                  d="M1 1H5L7.68 14.39C7.77144 14.8504 8.02191 15.264 8.38755 15.5583C8.75318 15.8526 9.2107 16.009 9.68 16H19.4C19.8693 16.009 20.3268 15.8526 20.6925 15.5583C21.0581 15.264 21.3086 14.8504 21.4 14.39L23 6H6" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
              {state.itemCount > 0 && (
                <span className="cart-badge">{state.itemCount}</span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button 
              className="mobile-menu-toggle"
              onClick={toggleMenu}
              aria-label="Toggle Menu"
            >
              <span className={`hamburger ${isMenuOpen ? 'active' : ''}`}>
                <span></span>
                <span></span>
                <span></span>
              </span>
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {isSearchOpen && (
          <div className="search-bar">
            <form className="search-container" onSubmit={handleSearchSubmit}>
              <input 
                ref={searchInputRef}
                type="text" 
                placeholder="Search for products..." 
                className="search-input"
                value={searchQuery}
                onChange={handleSearchChange}
                autoFocus
              />
              <button type="submit" className="search-submit" aria-label="Search">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path 
                    d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button type="button" className="search-close" onClick={toggleSearch}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path 
                    d="M18 6L6 18M6 6L18 18" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </form>
            
            {/* Search Results */}
            {showResults && (
              <div className="search-results">
                {isSearching ? (
                  <div className="search-loading">
                    <div className="search-spinner"></div>
                    <span>Searching...</span>
                  </div>
                ) : searchResults.length > 0 ? (
                  <>
                    <div className="search-results-header">
                      <span className="search-results-count">
                        {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
                      </span>
                    </div>
                    <div className="search-results-list">
                      {searchResults.map((product) => (
                        <div 
                          key={product._id}
                          className="search-result-item"
                          onClick={() => handleProductClick(product._id)}
                        >
                          <div className="search-result-image">
                            <img 
                              src={product.images[0] || 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&h=100&fit=crop'} 
                              alt={product.name}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&h=100&fit=crop';
                              }}
                            />
                          </div>
                          <div className="search-result-info">
                            <div className="search-result-name">{product.name}</div>
                            <div className="search-result-brand">{product.brand}</div>
                            <div className="search-result-price">{formatPrice(product.price)}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                    {searchResults.length >= 8 && (
                      <div className="search-results-footer">
                        <button 
                          type="submit"
                          className="search-view-all"
                          onClick={handleSearchSubmit}
                        >
                          View all results for "{searchQuery}"
                        </button>
                      </div>
                    )}
                  </>
                ) : searchQuery.trim().length >= 2 ? (
                  <div className="search-no-results">
                    <div className="search-no-results-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M21 21L16.514 16.506L21 21ZM19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div className="search-no-results-text">
                      <div className="search-no-results-title">No products found</div>
                      <div className="search-no-results-subtitle">
                        Try searching with different keywords
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;