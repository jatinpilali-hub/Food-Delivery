import React, { useContext, useEffect, useState } from 'react';
import './FoodDetail.css';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { StoreContext } from '../../context/StoreContext';
import BackButton from '../../components/BackButton/BackButton';
import { toast } from 'react-toastify';

const Stars = ({ value, onChange, readonly = false, size = 'md' }) => (
  <div className={`fd-stars fd-stars-${size}`}>
    {[1,2,3,4,5].map(s => (
      <span key={s}
        className={`fd-star ${s <= value ? 'filled' : ''} ${!readonly ? 'clickable' : ''}`}
        onClick={() => !readonly && onChange(s)}>★</span>
    ))}
  </div>
);

const FoodDetail = () => {
  const { id } = useParams();
  const { url, user, cartItems, addToCart, removeFromCart } = useContext(StoreContext);
  const [product, setProduct]   = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading]   = useState(true);
  const [myRating, setMyRating] = useState(0);
  const [myReview, setMyReview] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await axios.get(`${url}/api/products/${id}`);
        if (res.data.success) {
          setProduct(res.data.product);
          if (res.data.restaurant) setRestaurant(res.data.restaurant);
          const ex = res.data.product.ratings?.find(r => r.userId === user?.id);
          if (ex) { setMyRating(ex.rating); setMyReview(ex.review || ''); }
        }
      } catch { toast.error('Failed to load'); }
      finally { setLoading(false); }
    };
    fetch();
  }, [id]);

  const submitRating = async e => {
    e.preventDefault();
    if (!myRating) return toast.error('Select a rating');
    setSubmitting(true);
    try {
      const res = await axios.post(`${url}/api/products/${id}/rate`,
        { userId: user.id, userName: user.name, rating: myRating, review: myReview });
      if (res.data.success) {
        toast.success('Rating submitted!');
        setProduct(p => ({ ...p, avgRating: res.data.avgRating, ratings: res.data.ratings }));
      }
    } catch { toast.error('Failed to submit'); }
    finally { setSubmitting(false); }
  };

  if (loading) return <div className="fd-loading"><span>⏳</span><p>Loading...</p></div>;
  if (!product) return <div className="fd-loading"><span>❌</span><p>Product not found.</p></div>;

  const imageSrc = product.image
    ? (product.image.startsWith('http') ? product.image : `${url}/images/${product.image}`)
    : '';
  const qty = cartItems[product._id] || 0;

  return (
    <div className="fd-page">
      <div className="fd-container">
        <BackButton />

        {/* ── HERO SECTION ── */}
        <div className="fd-hero">
          {/* Left: image */}
          <div className="fd-hero-img-col">
            <div className="fd-img-wrap">
              <img src={imageSrc} alt={product.name} className="fd-img" />
              <span className="fd-cat-badge">{product.category}</span>
              {product.avgRating > 4 && <span className="fd-popular-badge">🔥 Popular</span>}
            </div>
          </div>

          {/* Right: all info */}
          <div className="fd-hero-info-col">
            <h1 className="fd-name">{product.name}</h1>

            {/* Rating row */}
            <div className="fd-rating-row">
              <Stars value={Math.round(product.avgRating || 0)} readonly />
              <span className="fd-avg-num">{product.avgRating ? product.avgRating.toFixed(1) : '—'}</span>
              <span className="fd-rating-count">({product.ratings?.length || 0} reviews)</span>
            </div>

            {/* Price */}
            <div className="fd-price-row">
              <span className="fd-price">₹{product.price}</span>
              {product.price < 200 && <span className="fd-budget-tag">💚 Budget Friendly</span>}
            </div>

            {/* Description */}
            <p className="fd-desc">{product.description}</p>

            {/* Cart */}
            <div className="fd-cart-row">
              {qty === 0 ? (
                <button className="fd-add-btn" onClick={() => addToCart(product._id)}>
                  🛒 Add to Cart
                </button>
              ) : (
                <div className="fd-counter">
                  <button onClick={() => removeFromCart(product._id)}>−</button>
                  <span>{qty}</span>
                  <button onClick={() => addToCart(product._id)}>+</button>
                </div>
              )}
              <div className="fd-delivery-badge">🕐 30–45 min delivery</div>
            </div>

            {/* Quick stats — dynamic from product data */}
            <div className="fd-quick-stats">
              <div className="fd-qs">
                <span>⭐</span>
                <p>{product.avgRating ? product.avgRating.toFixed(1) : 'New'}</p>
                <small>Avg Rating</small>
              </div>
              <div className="fd-qs">
                <span>💬</span>
                <p>{product.ratings?.length || 0}</p>
                <small>Reviews</small>
              </div>
              <div className="fd-qs">
                <span>🕐</span>
                <p>30–45</p>
                <small>Min Delivery</small>
              </div>
            </div>

            {/* Restaurant card */}
            {restaurant && (
              <div className="fd-rest-card">
                <div className="fd-rest-top">
                  <div className="fd-rest-icon">🏪</div>
                  <div className="fd-rest-title">
                    <p className="fd-rest-name">{restaurant.name}</p>
                    {restaurant.cuisineType && <span className="fd-cuisine-tag">{restaurant.cuisineType}</span>}
                  </div>
                  <div className="fd-rest-rating">
                    <Stars value={Math.round(restaurant.avgRating || 0)} readonly size="sm" />
                    <span>{restaurant.avgRating ? restaurant.avgRating.toFixed(1) : 'New'}</span>
                  </div>
                </div>
                <div className="fd-rest-details">
                  {restaurant.phone && (
                    <a href={`tel:${restaurant.phone}`} className="fd-rest-detail-item">
                      <span>📞</span>{restaurant.phone}
                    </a>
                  )}
                  {restaurant.email && (
                    <a href={`mailto:${restaurant.email}`} className="fd-rest-detail-item">
                      <span>✉️</span>{restaurant.email}
                    </a>
                  )}
                  {restaurant.address && (
                    <div className="fd-rest-detail-item">
                      <span>📍</span>
                      <div>
                        <p>{restaurant.address}</p>
                        <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`}
                          target="_blank" rel="noreferrer" className="fd-maps-link">
                          🗺️ View on Google Maps →
                        </a>
                      </div>
                    </div>
                  )}
                  {restaurant.ownerName && (
                    <div className="fd-rest-detail-item">
                      <span>👤</span><p>Owner: {restaurant.ownerName}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── INFO CARDS ROW ── */}
        <div className="fd-cards-row">
          <div className="fd-info-card">
            <h3>📋 About This Dish</h3>
            <p>{product.description}</p>
            <div className="fd-tags">
              <span className="fd-tag">🏷️ {product.category}</span>
              {product.ratings?.length === 0 && <span className="fd-tag new">✨ New</span>}
              {product.avgRating > 4 && <span className="fd-tag hot">🔥 Top Rated</span>}
            </div>
          </div>

          <div className="fd-info-card">
            <h3>🚚 Delivery Info</h3>
            <div className="fd-delivery-grid">
              <div className="fd-dg-item"><span>🕐</span><div><small>Delivery Time</small><strong>30–45 min</strong></div></div>
              <div className="fd-dg-item"><span>💳</span><div><small>Payment</small><strong>Stripe / Online</strong></div></div>
              <div className="fd-dg-item"><span>🛵</span><div><small>Type</small><strong>Home Delivery</strong></div></div>
              <div className="fd-dg-item"><span>📦</span><div><small>Packaging</small><strong>Sealed & Safe</strong></div></div>
            </div>
          </div>

          <div className="fd-info-card">
            <h3>✅ Why Order?</h3>
            <ul className="fd-why">
              <li>🍽️ From {restaurant?.name || 'our kitchen'}</li>
              <li>🌿 Quality ingredients</li>
              <li>📦 Hygienic packaging</li>
              <li>⭐ {product.ratings?.length > 0
                ? `${product.avgRating?.toFixed(1)} stars from ${product.ratings.length} reviews`
                : 'Be the first to review!'}</li>
              {restaurant?.address && <li>📍 {restaurant.address}</li>}
            </ul>
          </div>
        </div>

        {/* ── RATING + REVIEWS ── */}
        <div className="fd-bottom-row">
          <div className="fd-rate-card">
            <h2>⭐ Rate This Dish</h2>
            <form onSubmit={submitRating} className="fd-rate-form">
              <div className="fd-rate-stars-row">
                <p>Your rating:</p>
                <Stars value={myRating} onChange={setMyRating} size="lg" />
              </div>
              <textarea placeholder="Write a review (optional)..."
                value={myReview} onChange={e => setMyReview(e.target.value)} rows={3} />
              <button type="submit" disabled={submitting} className="fd-submit-btn">
                {submitting ? 'Submitting...' : '📤 Submit Rating'}
              </button>
            </form>
          </div>

          <div className="fd-reviews-card">
            <h2>💬 Customer Reviews ({product.ratings?.length || 0})</h2>
            {product.ratings?.length === 0 ? (
              <div className="fd-no-reviews">
                <span>📝</span>
                <p>No reviews yet. Be the first!</p>
              </div>
            ) : (
              <div className="fd-reviews-list">
                {[...product.ratings].reverse().map((r, i) => (
                  <div key={i} className="fd-review">
                    <div className="fd-review-top">
                      <div className="fd-reviewer-av">{r.userName?.[0]?.toUpperCase()}</div>
                      <div>
                        <p className="fd-reviewer-name">{r.userName}</p>
                        <Stars value={r.rating} readonly size="sm" />
                      </div>
                      <span className="fd-review-date">
                        {new Date(r.createdAt).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' })}
                      </span>
                    </div>
                    {r.review && <p className="fd-review-text">"{r.review}"</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default FoodDetail;
