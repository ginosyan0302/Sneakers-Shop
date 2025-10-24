import React from 'react';
import { Link } from 'react-router-dom';
import { useCurrency } from '../../context/CurrencyContext';
import './Hero.css';

const Hero: React.FC = () => {
  const { formatPrice } = useCurrency();
  
  return (
    <section className="hero">
      <div className="hero-content">
        <div className="container">
          <div className="hero-grid">
            {/* Left Side - Text Content */}
            <div className="hero-text">
              <div className="hero-badge">New Collection</div>
              <h1 className="hero-title">
                CRAFTED FOR <span className="hero-title-accent">CHAMPIONS</span>
              </h1>
              <p className="hero-description">
                Discover the latest collection of athletic footwear designed for peak performance. 
                From the track to the court, we've got you covered with cutting-edge technology 
                and timeless style.
              </p>
              <div className="hero-actions">
                <Link to="/?featured=true" className="btn btn-primary hero-btn">
                  Explore Collection
                </Link>
                <Link to="/?category=running" className="btn btn-outline hero-btn">
                  Shop Running
                </Link>
              </div>
              <div className="hero-stats">
                <div className="stat">
                  <div className="stat-number">2025</div>
                  <div className="stat-label">Latest Collection</div>
                </div>
                <div className="stat">
                  <div className="stat-number">100%</div>
                  <div className="stat-label">Authentic</div>
                </div>
                <div className="stat">
                  <div className="stat-number">24/7</div>
                  <div className="stat-label">Support</div>
                </div>
              </div>
            </div>

            {/* Right Side - Product Showcase */}
            <div className="hero-visual">
              <div className="hero-product">
                <div className="product-image-container">
                  <img 
                    src="https://static.nike.com/a/images/t_PDP_1280_v1/f_auto,q_auto:eco/c94491cc-eda0-4cf1-9ab0-9568508cda36/air-max-270-mens-shoes-KkLcGR.png" 
                    alt="Nike Air Max 270 - Featured Athletic Shoe"
                    className="hero-product-image"
                  />
                  <div className="product-badge">Featured</div>
                </div>
                <div className="product-info">
                  <div className="product-brand">NIKE</div>
                  <h3 className="product-name">Air Max 270</h3>
                  <div className="product-price">
                    <span className="original-price" style={{ textDecoration: 'line-through', color: '#999', marginRight: '10px', fontSize: '18px' }}>{formatPrice(270)}</span>
                    <span className="sale-price" style={{ color: '#ff0000', fontWeight: 'bold', fontSize: '24px' }}>{formatPrice(129)}</span>
                  </div>
                  <div className="product-colors">
                    <div className="color-dot active" style={{ backgroundColor: '#000' }}></div>
                    <div className="color-dot" style={{ backgroundColor: '#fff', border: '1px solid #ccc' }}></div>
                    <div className="color-dot" style={{ backgroundColor: '#ff0000' }}></div>
                  </div>
                </div>
              </div>
              
              {/* Floating Elements */}
              <div className="floating-element floating-1">
                <div className="floating-icon">🏃</div>
                <span>Performance</span>
              </div>
              <div className="floating-element floating-2">
                <div className="floating-icon">⚡</div>
                <span>Speed</span>
              </div>
              <div className="floating-element floating-3">
                <div className="floating-icon">💪</div>
                <span>Strength</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Background Elements */}
      <div className="hero-background">
        <div className="bg-shape bg-shape-1"></div>
        <div className="bg-shape bg-shape-2"></div>
        <div className="bg-shape bg-shape-3"></div>
      </div>
    </section>
  );
};

export default Hero;
