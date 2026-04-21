import React, { useContext } from 'react';
import './FoodDisplay.css';
import { StoreContext } from '../../context/StoreContext';
import FoodItem from '../FoodItem/FoodItem';

const FoodDisplay = ({ category, foodType = 'All' }) => {
  const { food_list, loading, url, searchQuery } = useContext(StoreContext);

  if (loading) {
    return (
      <div className="food-display" id="food-display">
        <p style={{ textAlign: 'center', padding: '40px', color: '#888' }}>Loading menu...</p>
      </div>
    );
  }

  const filtered = food_list.filter((item) => {
    const matchesCategory = category === 'All' || category === item.category;
    const matchesFoodType = foodType === 'All' || (item.foodType || 'veg') === foodType;
    const matchesSearch = !searchQuery ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesFoodType && matchesSearch;
  });

  return (
    <div className="food-display" id="food-display">
      <h2>
        {searchQuery ? `Results for "${searchQuery}"` : 'Top Dishes near you'}
      </h2>
      {filtered.length === 0 ? (
        <p className="no-results">No dishes found. Try a different search.</p>
      ) : (
        <div className="food-display-list">
          {filtered.map((item, index) => {
            const imageSrc = item.image
              ? (item.image.startsWith('http') ? item.image : `${url}/images/${item.image}`)
              : '';
            return (
              <FoodItem
                key={item._id || index}
                id={item._id}
                name={item.name}
                description={item.description}
                price={item.price}
                image={imageSrc}
                avgRating={item.avgRating || 0}
                totalRatings={item.ratings?.length || 0}
                foodType={item.foodType || 'veg'}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FoodDisplay;
