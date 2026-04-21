import React, { useContext, useState } from 'react';
import './PlaceOrder.css';
import { StoreContext } from '../../context/StoreContext';
import axios from 'axios';
import { toast } from 'react-toastify';

import BackButton from '../../components/BackButton/BackButton';

const PlaceOrder = () => {
  const { getTotalCartAmount, cartItems, food_list, user, url } = useContext(StoreContext);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: user?.email || '',
    street: '', city: '', state: '', zip: '', country: '', phone: '',
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const orderedItems = food_list
      .filter((item) => cartItems[item._id] > 0)
      .map((item) => ({
        productId: item._id,
        name: item.name,
        price: item.price,
        quantity: cartItems[item._id],
        image: typeof item.image === 'string' ? item.image : '',
      }));

    if (orderedItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    const subtotal = getTotalCartAmount();

    const orderData = {
      userId: user?._id || user?.id || null,
      customerName: `${form.firstName} ${form.lastName}`,
      customerEmail: form.email,
      address: `${form.street}, ${form.city}, ${form.state} ${form.zip}, ${form.country}`,
      phone: form.phone,
      items: orderedItems,
      totalPrice: subtotal + 2,
    };

    setLoading(true);
    try {
      const res = await axios.post(`${url}/api/payment/create-checkout-session`, { orderData });
      if (res.data.success) {
        // Redirect to Stripe Checkout
        window.location.href = res.data.sessionUrl;
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment initiation failed');
      setLoading(false);
    }
  };

  const subtotal = getTotalCartAmount();

  return (
    <form className="place-order" onSubmit={handleSubmit}>
      <BackButton />
      <div className="place-order-left">
        <p className="title">Delivery Information</p>
        <div className="multi-fields">
          <input name="firstName" type="text" placeholder="First name" value={form.firstName} onChange={handleChange} required />
          <input name="lastName" type="text" placeholder="Last name" value={form.lastName} onChange={handleChange} required />
        </div>
        <input name="email" type="email" placeholder="Email address" value={form.email} onChange={handleChange} required />
        <input name="street" type="text" placeholder="Street" value={form.street} onChange={handleChange} required />
        <div className="multi-fields">
          <input name="city" type="text" placeholder="City" value={form.city} onChange={handleChange} required />
          <input name="state" type="text" placeholder="State" value={form.state} onChange={handleChange} required />
        </div>
        <div className="multi-fields">
          <input name="zip" type="text" placeholder="Zip code" value={form.zip} onChange={handleChange} required />
          <input name="country" type="text" placeholder="Country" value={form.country} onChange={handleChange} required />
        </div>
        <input name="phone" type="text" placeholder="Phone" value={form.phone} onChange={handleChange} required />
      </div>

      <div className="place-order-right">
        <div className="cart-total">
          <h2>Cart Total</h2>
          <div>
            <div className="cart-total-detalis">
              <p>Subtotal</p>
              <p>₹{subtotal}</p>
            </div>
            <hr />
            <div className="cart-total-detalis">
              <p>Delivery Fees</p>
              <p>₹{subtotal === 0 ? 0 : 2}</p>
            </div>
            <hr />
            <div className="cart-total-detalis">
              <b>Total</b>
              <b>₹{subtotal === 0 ? 0 : subtotal + 2}</b>
            </div>
          </div>
          <button type="submit" className="stripe-pay-btn" disabled={loading}>
            {loading ? (
              <span>Redirecting to payment...</span>
            ) : (
              <span>Pay with Stripe 💳</span>
            )}
          </button>
          <p className="stripe-note">You'll be redirected to Stripe's secure checkout</p>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
