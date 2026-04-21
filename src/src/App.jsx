import React, { useContext } from 'react';
import Navbar from './components/Navbar/Navbar';
import { Route, Routes, useLocation } from 'react-router-dom';
import Home from './pages/Home/Home';
import Cart from './pages/Cart/Cart';
import PlaceOrder from './pages/PlaceOrder/PlaceOrder';
import MyOrders from './pages/MyOrders/MyOrders';
import Profile from './pages/Profile/Profile';
import PaymentSuccess from './pages/PaymentSuccess/PaymentSuccess';
import PaymentCancel from './pages/PaymentCancel/PaymentCancel';
import About from './pages/About/About';
import Delivery from './pages/Delivery/Delivery';
import Privacy from './pages/Privacy/Privacy';
import FoodDetail from './pages/FoodDetail/FoodDetail';
import Notifications from './pages/Notifications/Notifications';
import Footer from './components/Footer/Footer';
import AuthPage from './pages/Auth/AuthPage';
import { StoreContext } from './context/StoreContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {
  const { token } = useContext(StoreContext);
  const location = useLocation();

  // Allow payment result pages without auth — Stripe redirects here
  const isPaymentRoute =
    location.pathname === '/payment-success' ||
    location.pathname === '/payment-cancel';

  if (!token && !isPaymentRoute) {
    return (
      <>
        <AuthPage />
        <ToastContainer position="top-right" autoClose={3000} />
      </>
    );
  }

  return (
    <>
      <div className="app">
        {token && <Navbar />}
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<PlaceOrder />} />
          <Route path="/myorders" element={<MyOrders />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/payment-cancel" element={<PaymentCancel />} />
          <Route path="/about" element={<About />} />
          <Route path="/delivery" element={<Delivery />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/food/:id" element={<FoodDetail />} />
          <Route path="/notifications" element={<Notifications />} />
        </Routes>
      </div>
      {token && <Footer />}
      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
};

export default App;
