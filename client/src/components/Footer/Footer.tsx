import React from 'react';
import { Link } from 'react-router-dom';
import Logo from '../Logo/Logo';
import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          {/* Brand Section */}
          <div className="footer-section">
            <div className="footer-logo">
              <Logo size="medium" variant="dark" />
            </div>
            <p className="footer-description">
              Discover the latest collection of athletic footwear designed for champions. Quality shoes for every occasion.
            </p>
            <div className="social-links">
              <a href="#" className="social-link" aria-label="Facebook">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a href="#" className="social-link" aria-label="Instagram">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.045.124 4.265 1.4 4.389 4.389.058 1.266.07 1.646.07 4.85 0 3.204-.012 3.584-.07 4.849-.124 3.045-1.4 4.265-4.389 4.389-1.266.058-1.646.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.045-.124-4.265-1.4-4.389-4.389-.058-1.266-.07-1.646-.07-4.85 0-3.204.012-3.584.07-4.849.124-3.045 1.4-4.265 4.389-4.389 1.266-.058 1.646-.07 4.85-.07zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a href="#" className="social-link" aria-label="Twitter">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="footer-section">
            <h3 className="footer-title">Quick Links</h3>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/?category=men">Men's Shoes</Link></li>
              <li><Link to="/?category=women">Women's Shoes</Link></li>
              <li><Link to="/?category=kids">Kids' Shoes</Link></li>
              <li><Link to="/?sale=true">Sale</Link></li>
            </ul>
          </div>

          {/* Policies */}
          <div className="footer-section">
            <h3 className="footer-title">Policies</h3>
            <ul className="footer-links">
              <li><a href="#">Privacy Policy</a></li>
              <li><a href="#">Terms and Conditions</a></li>
              <li><a href="#">Delivery Terms</a></li>
              <li><a href="#">Refund Policy</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="footer-section">
            <h3 className="footer-title">Stay Connected</h3>
            <p className="newsletter-text">
              Subscribe to get updates on new products and exclusive offers.
            </p>
            <form className="newsletter-form">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="newsletter-input"
                required
              />
              <button type="submit" className="newsletter-btn">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="footer-bottom">
          <div className="footer-bottom-content">
            <p className="copyright">
              © 2025 Mini Shop. All rights reserved.
            </p>
            <div className="payment-methods">
              <div className="payment-method">
                <svg width="48" height="30" viewBox="0 0 48 30" fill="none">
                  <defs>
                    <linearGradient id="visaGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#1A1F71"/>
                      <stop offset="100%" stopColor="#2E3192"/>
                    </linearGradient>
                  </defs>
                  <rect width="48" height="30" rx="6" fill="url(#visaGradient)"/>
                  <rect x="2" y="2" width="44" height="26" rx="4" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
                  <text x="24" y="20" textAnchor="middle" fill="white" fontSize="12" fontWeight="bold" fontFamily="Arial, sans-serif">VISA</text>
                </svg>
                <span>Visa</span>
              </div>
              <div className="payment-method">
                <svg width="48" height="30" viewBox="0 0 48 30" fill="none">
                  <defs>
                    <linearGradient id="mastercardGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#EB001B"/>
                      <stop offset="100%" stopColor="#F79E1B"/>
                    </linearGradient>
                  </defs>
                  <rect width="48" height="30" rx="6" fill="url(#mastercardGradient)"/>
                  <circle cx="18" cy="15" r="6" fill="rgba(255,255,255,0.9)"/>
                  <circle cx="30" cy="15" r="6" fill="rgba(255,255,255,0.9)"/>
                  <path d="M24 9c-3.3 0-6 2.7-6 6s2.7 6 6 6c3.3 0 6-2.7 6-6s-2.7-6-6-6z" fill="url(#mastercardGradient)"/>
                </svg>
                <span>Mastercard</span>
              </div>
              <div className="payment-method">
                <svg width="48" height="30" viewBox="0 0 48 30" fill="none">
                  <defs>
                    <linearGradient id="paypalGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#0070BA"/>
                      <stop offset="100%" stopColor="#009CDE"/>
                    </linearGradient>
                  </defs>
                  <rect width="48" height="30" rx="6" fill="url(#paypalGradient)"/>
                  <rect x="2" y="2" width="44" height="26" rx="4" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
                  <text x="24" y="20" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" fontFamily="Arial, sans-serif">PayPal</text>
                </svg>
                <span>PayPal</span>
              </div>
              <div className="payment-method">
                <svg width="48" height="30" viewBox="0 0 48 30" fill="none">
                  <defs>
                    <linearGradient id="appleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#000000"/>
                      <stop offset="100%" stopColor="#333333"/>
                    </linearGradient>
                  </defs>
                  <rect width="48" height="30" rx="6" fill="url(#appleGradient)"/>
                  <rect x="2" y="2" width="44" height="26" rx="4" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
                  <path d="M20 8h8v2h-8v-2zM20 12h6v1h-6v-1zM20 14h6v1h-6v-1zM20 16h6v1h-6v-1zM20 18h8v2h-8v-2z" fill="white"/>
                </svg>
                <span>Apple Pay</span>
              </div>
              <div className="payment-method">
                <svg width="48" height="30" viewBox="0 0 48 30" fill="none">
                  <defs>
                    <linearGradient id="googleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#4285F4"/>
                      <stop offset="100%" stopColor="#34A853"/>
                    </linearGradient>
                  </defs>
                  <rect width="48" height="30" rx="6" fill="url(#googleGradient)"/>
                  <rect x="2" y="2" width="44" height="26" rx="4" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="1"/>
                  <text x="24" y="20" textAnchor="middle" fill="white" fontSize="9" fontWeight="bold" fontFamily="Arial, sans-serif">Google Pay</text>
                </svg>
                <span>Google Pay</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;


