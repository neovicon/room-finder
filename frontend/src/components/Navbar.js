import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
      document.body.classList.add('menu-open');
    } else {
      document.body.style.overflow = 'unset';
      document.body.classList.remove('menu-open');
    }
    return () => {
      document.body.style.overflow = 'unset';
      document.body.classList.remove('menu-open');
    };
  }, [isMenuOpen]);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  const handleLinkClick = () => {
    setIsMenuOpen(false);
  };

  return (
    <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={handleLinkClick}>
          <span className="navbar-logo-icon">🏠</span>
          <span className="navbar-logo-text">Room Finder</span>
        </Link>
        
        <button 
          className={`navbar-toggle ${isMenuOpen ? 'active' : ''}`}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label="Toggle menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        {isMenuOpen && (
          <div 
            className="navbar-overlay"
            onClick={() => setIsMenuOpen(false)}
          />
        )}
        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <ul className="navbar-links">
            <li>
              <Link to="/" className="navbar-link" onClick={handleLinkClick}>
                Home
              </Link>
            </li>
            <li>
              <Link to="/rooms" className="navbar-link" onClick={handleLinkClick}>
                Browse Rooms
              </Link>
            </li>
            {user ? (
              <>
                <li>
                  <Link 
                    to="/add-room" 
                    className="navbar-link navbar-link-primary" 
                    onClick={handleLinkClick}
                  >
                    List a Room
                  </Link>
                </li>
                <li>
                  <Link 
                    to={`/profile/${user.id}`} 
                    className="navbar-link" 
                    onClick={handleLinkClick}
                  >
                    My Profile
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/messenger" 
                    className="navbar-link" 
                    onClick={handleLinkClick}
                  >
                    Messages
                  </Link>
                </li>
                <li className="navbar-user-item">
                  <span className="navbar-user">👤 {user.name}</span>
                </li>
                <li>
                  <button 
                    onClick={handleLogout} 
                    className="navbar-logout"
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link 
                    to="/signin" 
                    className="navbar-link" 
                    onClick={handleLinkClick}
                  >
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link 
                    to="/signup" 
                    className="navbar-link navbar-link-primary" 
                    onClick={handleLinkClick}
                  >
                    Sign Up
                  </Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
