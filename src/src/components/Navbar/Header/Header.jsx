import React, { useEffect, useState } from 'react';
import './Header.css';
import axios from 'axios';

const BASE = 'http://localhost:4000';

const Header = () => {
  const [settings, setSettings] = useState({
    heroTitle:      'Order your favorite food here',
    heroSubtitle:   'Choose from a diverse menu featuring a delectable array of dishes crafted with the finest ingredients.',
    heroButtonText: 'View menu',
    heroImage:      ''
  });

  useEffect(() => {
    axios.get(`${BASE}/api/pjadmin/site-settings`)
      .then(res => {
        if (res.data.success) setSettings(res.data.settings);
      })
      .catch(() => {}); // silently fall back to defaults
  }, []);

  const bgStyle = settings.heroImage
    ? { backgroundImage: `url(${BASE}/images/${settings.heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : {};

  return (
    <div className="Header" style={bgStyle}>
      <div className="Header-contents">
        <h2>{settings.heroTitle}</h2>
        <p>{settings.heroSubtitle}</p>
        <button onClick={() => document.getElementById('explore-menu')?.scrollIntoView({ behavior: 'smooth' })}>
          {settings.heroButtonText}
        </button>
      </div>
    </div>
  );
};

export default Header;
