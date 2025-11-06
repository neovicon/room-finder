import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  return (
    <div className="home">
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Find Your Perfect Room</h1>
          <p className="hero-subtitle">
            Discover amazing rooms and apartments in your area
          </p>
          <Link to="/rooms" className="hero-button">
            Browse Rooms
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="container">
          <h2 className="features-title">Why Choose Room Finder?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Easy Search</h3>
              <p>Filter by location, price, size, and amenities</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📸</div>
              <h3>Rich Listings</h3>
              <p>View detailed photos and descriptions</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">💼</div>
              <h3>List Your Property</h3>
              <p>Easily add and manage your room listings</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

