import React from 'react';
import { Outlet } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatWidget from './components/chat/ChatWidget';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/**
 * Public site shell shared across customer-facing routes.
 * Routing is handled via RouterProvider in index.js.
 */
function App() {
  return (
    <div className="App">
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <ChatWidget />
      <Footer />
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </div>
  );
}

export default App;
