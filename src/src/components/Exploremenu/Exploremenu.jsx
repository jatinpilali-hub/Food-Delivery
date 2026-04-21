import React, { useEffect, useState } from 'react'
import './Exploremenu.css'
import { menu_list } from '../../assets/frontend_assets/assets'
import axios from 'axios'

const BASE = 'http://localhost:4000';

const Exploremenu = ({category, setCategory, foodType, setFoodType}) => {
  const [extraCategories, setExtraCategories] = useState([]);

  useEffect(() => {
    axios.get(`${BASE}/api/pjadmin/site-settings`)
      .then(res => {
        if (res.data.success && res.data.settings.extraCategories?.length > 0) {
          setExtraCategories(res.data.settings.extraCategories);
        }
      })
      .catch(() => {});
  }, []);

  // Merge default + extra categories from admin
  const allCategories = [
    ...menu_list,
    ...extraCategories.map(c => ({
      menu_name: c.name,
      menu_image: c.image ? `${BASE}/images/${c.image}` : null,
    }))
  ];

  return (
    <div className='explore-menu' id='explore-menu'>
      <h1>Explore our menu</h1>
      <p className='explore-menu-text'>Choose from a diverse menu featuring a delectable array</p>

      {/* Marquee wrapper */}
      <div className="explore-menu-marquee-wrap">
        <div className="explore-menu-track">
          {[...allCategories, ...allCategories].map((item, index) => (
            <div
              onClick={() => setCategory(prev => prev === item.menu_name ? 'All' : item.menu_name)}
              key={index}
              className='explore-menu-list-item'
            >
              {item.menu_image ? (
                <img
                  className={category === item.menu_name ? 'active' : ''}
                  src={item.menu_image}
                  alt={item.menu_name}
                />
              ) : (
                <div className={`explore-cat-fallback ${category === item.menu_name ? 'active' : ''}`}>
                  {item.menu_name?.[0]?.toUpperCase()}
                </div>
              )}
              <p>{item.menu_name}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Veg / Non-Veg / Egg filter buttons */}
      <div className="explore-food-type-filters">
        {[
          { value: 'All',    label: 'All',     dot: null },
          { value: 'veg',    label: 'Veg',     dot: '#16a34a' },
          { value: 'nonveg', label: 'Non-Veg', dot: '#dc2626' },
          { value: 'egg',    label: 'Egg',     dot: '#d97706' },
        ].map(({ value, label, dot }) => (
          <button
            key={value}
            className={`eft-btn ${foodType === value ? 'eft-active' : ''}`}
            onClick={() => setFoodType(prev => prev === value ? 'All' : value)}
          >
            {dot && (
              <span className="eft-dot" style={{ borderColor: dot }}>
                <span style={{ background: dot }} />
              </span>
            )}
            {label}
          </button>
        ))}
      </div>

      <hr />
    </div>
  )
}

export default Exploremenu
