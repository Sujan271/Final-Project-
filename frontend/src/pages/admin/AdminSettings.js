import React, { useState } from 'react';

const AdminSettings = () => {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('storeSettings');
    return saved ? JSON.parse(saved) : {
      storeName: 'Pet Store',
      storeEmail: 'support@petstore.com',
      storePhone: '1-800-PET-STORE',
      storeAddress: '123 Pet Care Ave, Pet City, PC 12345',
      currency: 'NPR',
      taxRate: '13',
      shippingFee: '100'
    };
  });

  const handleChange = (e) => {
    setSettings({
      ...settings,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    localStorage.setItem('storeSettings', JSON.stringify(settings));
    alert('Settings saved successfully!');
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <h1>Settings</h1>
      </div>

      <div className="admin-card">
        <h2>Store Information</h2>
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group">
            <label>Store Name</label>
            <input
              type="text"
              name="storeName"
              value={settings.storeName}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Store Email</label>
            <input
              type="email"
              name="storeEmail"
              value={settings.storeEmail}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Store Phone</label>
            <input
              type="text"
              name="storePhone"
              value={settings.storePhone}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label>Store Address</label>
            <textarea
              name="storeAddress"
              value={settings.storeAddress}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <h3 style={{ marginTop: '2rem', marginBottom: '1rem' }}>Payment Settings</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Currency</label>
              <select
                name="currency"
                value={settings.currency}
                onChange={handleChange}
              >
                <option value="NPR">NPR (Rs.)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div className="form-group">
              <label>Tax Rate (%)</label>
              <input
                type="number"
                step="0.1"
                name="taxRate"
                value={settings.taxRate}
                onChange={handleChange}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Shipping Fee (Rs.)</label>
            <input
              type="number"
              step="0.01"
              name="shippingFee"
              value={settings.shippingFee}
              onChange={handleChange}
            />
          </div>

          <div className="admin-modal-footer" style={{ marginTop: '2rem' }}>
            <button type="submit" className="btn">
              💾 Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminSettings;

