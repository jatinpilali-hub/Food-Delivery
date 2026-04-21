import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './RestaurantList.css';

const URL = 'http://localhost:4000';

const RestaurantList = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${URL}/api/restaurants/public`)
      .then(r => setRestaurants(r.data.restaurants || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const renderStars = rating => [1,2,3,4,5].map(s => (
    <span key={s} className={`rl-star ${s <= Math.round(rating) ? 'filled' : ''}`}>★</span>
  ));

  if (loading) return <div className="rl-loading">Loading restaurants...</div>;
  if (restaurants.length === 0) return null;

  return (
    <div className="rl-section">
      <div className="rl-header">
        <h2>🏪 Restaurants Near You</h2>
        <p>Browse all registered restaurants and their menus</p>
      </div>
      <div className="rl-grid">
        {restaurants.map(r => (
          <div key={r._id} className="rl-card">
            <div className="rl-img-wrap">
              {r.image
                ? <img src={`${URL}/images/${r.image}`} alt={r.name} />
                : <div className="rl-img-placeholder">🍽️</div>
              }
              <span className="rl-cuisine">{r.cuisineType}</span>
            </div>
            <div className="rl-info">
              <h3 className="rl-name">{r.name}</h3>
              <p className="rl-address">📍 {r.address}</p>
              <div className="rl-rating">
                <div className="rl-stars">{renderStars(r.avgRating || 0)}</div>
                <span className="rl-avg">{r.avgRating || '0.0'}</span>
                <span className="rl-count">({r.ratings?.length || 0} reviews)</span>
              </div>
              {/* Latest reviews */}
              {r.ratings?.length > 0 && (
                <div className="rl-reviews">
                  {r.ratings.slice(-2).reverse().map((rv, i) => (
                    <div key={i} className="rl-review">
                      <div className="rl-review-stars">
                        {[1,2,3,4,5].map(s => <span key={s} className={`rl-star sm ${s <= rv.rating ? 'filled' : ''}`}>★</span>)}
                      </div>
                      {rv.review && <p className="rl-review-text">"{rv.review}"</p>}
                    </div>
                  ))}
                </div>
              )}
              <div className="rl-actions">
                <button className="rl-menu-btn" onClick={() => navigate(`/restaurant/${r._id}`)}>
                  View Menu
                </button>
                <button className="rl-order-btn" onClick={() => navigate(`/restaurant/${r._id}`)}>
                  Order Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RestaurantList;
