import React from 'react';
import './About.css';

const About: React.FC = () => {
  return (
    <div className="about-page">
      <div className="container">
        {/* Hero Section */}
        <div className="about-hero">
          <h1 className="about-title">About Mini Shop</h1>
          <p className="about-subtitle">
            Your premier destination for premium sports shoes and athletic footwear
          </p>
        </div>

        {/* Main Content */}
        <div className="about-content">
          {/* Our Story */}
          <section className="about-section">
            <div className="about-section-content">
              <h2 className="about-section-title">Our Story</h2>
              <div className="about-text">
                <p>
                  Founded in 2020, Mini Shop began as a passion project to bring the world's finest 
                  athletic footwear directly to your doorstep. What started as a small online store 
                  has grown into a trusted destination for sports enthusiasts, athletes, and fashion-forward 
                  individuals who demand quality, style, and performance.
                </p>
                <p>
                  We believe that the right pair of shoes can transform not just your performance, 
                  but your entire day. That's why we carefully curate our collection from the most 
                  respected brands in the industry, ensuring every product meets our high standards 
                  for quality, comfort, and style.
                </p>
              </div>
            </div>
            <div className="about-section-image">
              <div className="about-image-placeholder">
                <svg width="100" height="100" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Our Journey</span>
              </div>
            </div>
          </section>

          {/* Our Mission */}
          <section className="about-section about-section-reverse">
            <div className="about-section-image">
              <div className="about-image-placeholder">
                <svg width="100" height="100" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 6V12L16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Our Mission</span>
              </div>
            </div>
            <div className="about-section-content">
              <h2 className="about-section-title">Our Mission</h2>
              <div className="about-text">
                <p>
                  Our mission is simple: to provide exceptional athletic footwear that empowers 
                  people to perform at their best, whether they're running marathons, playing 
                  basketball, or simply walking to work in style.
                </p>
                <p>
                  We're committed to offering not just products, but experiences. From our 
                  carefully selected inventory to our customer service team, every aspect of 
                  Mini Shop is designed to exceed your expectations and help you find the 
                  perfect pair of shoes for your needs.
                </p>
              </div>
            </div>
          </section>

          {/* Our Values */}
          <section className="about-values">
            <h2 className="about-section-title">Our Values</h2>
            <div className="values-grid">
              <div className="value-item">
                <div className="value-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="value-title">Quality First</h3>
                <p className="value-description">
                  We never compromise on quality. Every product in our collection is carefully 
                  vetted to ensure it meets our high standards for durability, comfort, and performance.
                </p>
              </div>

              <div className="value-item">
                <div className="value-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89317 18.7122 8.75608 18.1676 9.45768C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="value-title">Customer Focus</h3>
                <p className="value-description">
                  Our customers are at the heart of everything we do. We listen to your feedback, 
                  understand your needs, and continuously improve our service to serve you better.
                </p>
              </div>

              <div className="value-item">
                <div className="value-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="value-title">Innovation</h3>
                <p className="value-description">
                  We stay ahead of the curve by embracing new technologies and trends in athletic 
                  footwear, ensuring our customers always have access to the latest innovations.
                </p>
              </div>

              <div className="value-item">
                <div className="value-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M8 12L10.5 14.5L16 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="value-title">Integrity</h3>
                <p className="value-description">
                  We conduct business with honesty, transparency, and ethical practices. 
                  Trust is the foundation of our relationships with customers, partners, and employees.
                </p>
              </div>
            </div>
          </section>

          {/* Team Section */}
          <section className="about-team">
            <h2 className="about-section-title">Meet Our Team</h2>
            <div className="team-grid">
              <div className="team-member">
                <div className="team-member-avatar">
                  <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
                    <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="team-member-name">Alex Johnson</h3>
                <p className="team-member-role">Founder & CEO</p>
                <p className="team-member-bio">
                  Passionate about athletic performance and footwear innovation. 
                  Former professional runner with 10+ years in the industry.
                </p>
              </div>

              <div className="team-member">
                <div className="team-member-avatar">
                  <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
                    <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="team-member-name">Sarah Chen</h3>
                <p className="team-member-role">Head of Product</p>
                <p className="team-member-bio">
                  Expert in footwear design and materials. Ensures every product 
                  meets our quality standards and customer expectations.
                </p>
              </div>

              <div className="team-member">
                <div className="team-member-avatar">
                  <svg width="60" height="60" viewBox="0 0 24 24" fill="none">
                    <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3 className="team-member-name">Mike Rodriguez</h3>
                <p className="team-member-role">Customer Experience</p>
                <p className="team-member-bio">
                  Dedicated to providing exceptional customer service and ensuring 
                  every interaction with Mini Shop is positive and memorable.
                </p>
              </div>
            </div>
          </section>

          {/* Stats Section */}
          <section className="about-stats">
            <h2 className="about-section-title">Our Impact</h2>
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-number">10,000+</div>
                <div className="stat-label">Happy Customers</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">35+</div>
                <div className="stat-label">Premium Products</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">5</div>
                <div className="stat-label">Years of Excellence</div>
              </div>
              <div className="stat-item">
                <div className="stat-number">99%</div>
                <div className="stat-label">Customer Satisfaction</div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default About;
