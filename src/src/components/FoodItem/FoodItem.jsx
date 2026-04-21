import React, { useContext } from 'react';
import './FoodItem.css';
import { assets } from '../../assets/frontend_assets/assets';
import { StoreContext } from '../../context/StoreContext';
import { useNavigate } from 'react-router-dom';

const StarRating = ({ value, total }) => (
  <div className="fi-stars">
    {[1, 2, 3, 4, 5].map((s) => (
      <span key={s} className={s <= Math.round(value) ? 'fi-star filled' : 'fi-star'}>★</span>
    ))}
    {total > 0 && <span className="fi-rating-count">({total})</span>}
  </div>
);

const FoodItem = ({ id, name, price, description, image, avgRating = 0, totalRatings = 0, foodType = 'veg' }) => {
  const { cartItems, addToCart, removeFromCart } = useContext(StoreContext);
  const navigate = useNavigate();

  const dotColor = foodType === 'nonveg' ? '#dc2626' : foodType === 'egg' ? '#d97706' : '#16a34a';
  const dotLabel = foodType === 'nonveg' ? 'Non-Veg' : foodType === 'egg' ? 'Egg' : 'Veg';

  return (
    <div className='food-item'>
      <div className="food-item-img-container">
        <img
          className='food-item-image'
          src={image}
          alt={name}
          onClick={() => navigate(`/food/${id}`)}
          title="Click to view details"
        />
        {!cartItems[id]
          ? <img className='add' onClick={() => addToCart(id)} src={assets.add_icon_white} alt="Add" />
          : <div className='food-item-counter'>
              <img onClick={() => removeFromCart(id)} src={assets.remove_icon_red} alt="Remove" />
              <p>{cartItems[id]}</p>
              <img onClick={() => addToCart(id)} src={assets.add_icon_green} alt="Add" />
            </div>
        }
      </div>
      <div className="food-item-info">
        <div className="food-item-name-rating">
          <div className="fi-name-row">
            <span className="fi-veg-dot" style={{ borderColor: dotColor }} title={dotLabel}>
              <span style={{ background: dotColor }} />
            </span>
            <p>{name}</p>
          </div>
          <StarRating value={avgRating} total={totalRatings} />
        </div>
        <p className="food-item-desc">{description}</p>
        <p className="food-item-price">₹{price}</p>
      </div>
    </div>
  );
};

export default FoodItem;
