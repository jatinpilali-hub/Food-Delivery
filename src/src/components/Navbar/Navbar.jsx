import React, { useContext, useState, useRef, useEffect } from 'react';
import './Navbar.css';
import { assets } from '../../assets/frontend_assets/assets';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { StoreContext } from '../../context/StoreContext';

const NAV_LINKS = [
  { label: 'Home',       to: '/',            hash: '' },
  { label: 'Menu',       to: '/',            hash: '#explore-menu' },
  { label: 'Mobile App', to: '/',            hash: '#app-download' },
  { label: 'Contact',    to: '/',            hash: '#footer' },
];

const Navbar = () => {
  const [menu, setMenu] = useState('Home');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const { getTotalCartAmount, user, logout, url, searchQuery, setSearchQuery } = useContext(StoreContext);
  const dropdownRef = useRef(null);
  const searchRef   = useRef(null);
  const navigate    = useNavigate();
  const location    = useLocation();

  const profilePicSrc = user?.profilePicture
    ? `${url}/images/${user.profilePicture}`
    : assets.profile_icon;

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Focus search input when opened
  useEffect(() => {
    if (searchOpen && searchRef.current) searchRef.current.focus();
  }, [searchOpen]);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [location]);

  const handleSearchToggle = () => {
    setSearchOpen((prev) => {
      if (prev) setSearchQuery('');
      return !prev;
    });
    navigate('/');
  };

  const handleNavClick = (label, hash) => {
    setMenu(label);
    setMobileOpen(false);
    if (hash) {
      navigate('/');
      setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <>
      <div className="Navbar">
        {/* Logo */}
        <Link to="/" onClick={() => setMenu('Home')}>
          <img src={assets.logo} alt="JatPra" className="logo" />
        </Link>

        {/* Desktop nav links */}
        <ul className="Navbar-manu">
          {NAV_LINKS.map(({ label, to, hash }) => (
            <li key={label}>
              <Link
                to={to}
                className={menu === label ? 'active' : ''}
                onClick={() => handleNavClick(label, hash)}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Right section */}
        <div className="Navbar-right">

          {/* Search */}
          <div className={`navbar-search ${searchOpen ? 'open' : ''}`}>
            {searchOpen && (
              <input
                ref={searchRef}
                type="text"
                placeholder="Search food..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); navigate('/'); }}
                className="navbar-search-input"
              />
            )}
            <img
              src={assets.search_icon}
              alt="Search"
              className="search-icon-btn"
              onClick={handleSearchToggle}
            />
          </div>

          {/* Cart */}
          <div className="Navbar-search-icon">
            <Link to="/cart">
              <img src={assets.basket_icon} alt="Cart" />
            </Link>
            {getTotalCartAmount() > 0 && <div className="dot" />}
          </div>

          {/* Profile dropdown */}
          <div className="navbar-user" ref={dropdownRef}>
            <div
              className="navbar-user-trigger"
              onClick={() => setDropdownOpen((p) => !p)}
            >
              <img src={profilePicSrc} alt="Profile" className="profile-icon" />
              <span className="navbar-username">{user?.name?.split(' ')[0]}</span>
              <span className={`dropdown-arrow ${dropdownOpen ? 'open' : ''}`}>▼</span>
            </div>

            {dropdownOpen && (
              <div className="navbar-dropdown">
                <Link to="/profile" onClick={() => setDropdownOpen(false)}>
                  <img src={assets.profile_icon} alt="" />
                  <span>My Profile</span>
                </Link>
                <Link to="/myorders" onClick={() => setDropdownOpen(false)}>
                  <img src={assets.bag_icon} alt="" />
                  <span>My Orders</span>
                </Link>
                <Link to="/notifications" onClick={() => setDropdownOpen(false)}>
                  <img src={assets.profile_icon} alt="" />
                  <span>🔔 Notifications</span>
                </Link>
                <hr />
                <div
                  className="logout-row"
                  onClick={() => { logout(); setDropdownOpen(false); }}
                >
                  <img src={assets.logout_icon} alt="" />
                  <span>Logout</span>
                </div>
              </div>
            )}
          </div>

          {/* Hamburger */}
          <div
            className="navbar-hamburger"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle menu"
          >
            <span />
            <span />
            <span />
          </div>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      <div className={`navbar-mobile-menu ${mobileOpen ? 'open' : ''}`}>
        {NAV_LINKS.map(({ label, to, hash }) => (
          <Link
            key={label}
            to={to}
            className={menu === label ? 'active' : ''}
            onClick={() => handleNavClick(label, hash)}
          >
            {label}
          </Link>
        ))}
      </div>
    </>
  );
};

export default Navbar;
