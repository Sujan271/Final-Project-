import React from 'react';
import { Outlet } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar';
import Footer from './components/Footer';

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
      <Footer />
    </div>
  );
}

export default App;
