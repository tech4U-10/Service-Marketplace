import React, { useState, useEffect } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default function App() {
  const [page, setPage] = useState('home');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState(null);
  const [refreshCounter, setRefreshCounter] = useState(0);

  useEffect(() => {
    async function fetchServices() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`${{API_BASE}}/api/services`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || 'Failed to fetch services.');
        }
        const data = await res.json();
        setServices(data);
      } catch (err) {
        console.error('fetchServices error:', err);
        setError(err.message || 'Unexpected error while fetching services.');
      } finally {
        setLoading(false);
      }
    }
    fetchServices();
  }, [refreshCounter]);

  async function handleAddService(e) {
    e.preventDefault();
    setFormMessage(null);
    if (title.trim().length < 3) {
      setFormMessage({ type: 'error', text: 'Title must be at least 3 characters.' });
      return;
    }
    if (description.trim().length < 5) {
      setFormMessage({ type: 'error', text: 'Description must be at least 5 characters.' });
      return;
    }
    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setFormMessage({ type: 'error', text: 'Price must be a non-negative number.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${{API_BASE}}/api/services`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), price: parsedPrice })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to add service.');
      setTitle(''); setDescription(''); setPrice('');
      setFormMessage({ type: 'success', text: 'Service added successfully.' });
      setRefreshCounter(c => c + 1);
      setPage('home');
    } catch (err) {
      console.error('handleAddService error:', err);
      setFormMessage({ type: 'error', text: err.message || 'Unexpected error while adding service.' });
    } finally { setSubmitting(false); }
  }

  async function handleDelete(id) {
    const ok = window.confirm('Are you sure you want to delete this service?');
    if (!ok) return;
    const original = [...services];
    setServices(prev => prev.filter(s => s._id !== id));
    try {
      const res = await fetch(`${{API_BASE}}/api/services/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to delete service.');
    } catch (err) {
      console.error('handleDelete error:', err);
      setServices(original);
      alert(err.message || 'Failed to delete service. Try again.');
    }
  }

  function ServiceCard({ service }) {
    return (
      <div className="bg-white rounded-lg shadow p-4 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">{service.title}</h3>
          <p className="text-sm text-gray-600 mt-2">{service.description}</p>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-indigo-600 font-bold">${service.price.toFixed(2)}</span>
          <button onClick={() => handleDelete(service._id)} className="text-red-600 hover:text-white hover:bg-red-600 border border-red-600 px-3 py-1 rounded transition">Delete</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <header className="bg-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight text-indigo-600">Pro-Connect</h1>
          <nav className="space-x-2">
            <button onClick={() => setPage('home')} className={`px-3 py-1 rounded ${page === 'home' ? 'bg-indigo-600 text-white' : 'text-indigo-600 border border-indigo-600'}`}>Home</button>
            <button onClick={() => setPage('add')} className={`px-3 py-1 rounded ${page === 'add' ? 'bg-indigo-600 text-white' : 'text-indigo-600 border border-indigo-600'}`}>Add Service</button>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {page === 'home' && (
          <section>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Available Services</h2>
              <p className="text-sm text-gray-500">{services.length} services</p>
            </div>
            {loading && <div className="text-center py-10">Loading services...</div>}
            {error && <div className="bg-red-50 border-l-4 border-red-400 text-red-700 p-3 rounded mb-4">{error}</div>}
            {!loading && !error && services.length === 0 && <div className="text-center text-gray-500 py-10">No services yet. Be the first to add one!</div>}
            {!loading && !error && services.length > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">{services.map(s => <ServiceCard key={s._id} service={s} />)}</div>}
          </section>
        )}

        {page === 'add' && (
          <section className="max-w-2xl">
            <h2 className="text-xl font-semibold mb-4">Add New Service</h2>
            {formMessage && <div className={`mb-4 p-3 rounded ${formMessage.type === 'error' ? 'bg-red-50 text-red-700 border-l-4 border-red-400' : 'bg-green-50 text-green-700 border-l-4 border-green-400'}`}>{formMessage.text}</div>}
            <form onSubmit={handleAddService} className="space-y-4 bg-white p-6 rounded shadow">
              <div>
                <label className="block text-sm font-medium text-gray-700">Title</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="mt-1 block w-full border-gray-200 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" placeholder="e.g., WordPress website setup" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} className="mt-1 block w-full border-gray-200 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" rows={4} placeholder="Describe the service and deliverables..." required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Price (USD)</label>
                <input type="number" value={price} onChange={e => setPrice(e.target.value)} className="mt-1 block w-48 border-gray-200 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500" min="0" step="0.01" placeholder="50.00" required />
              </div>
              <div className="flex items-center space-x-2">
                <button type="submit" disabled={submitting} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 disabled:opacity-50">{submitting ? 'Posting...' : 'Post Service'}</button>
                <button type="button" onClick={() => { setTitle(''); setDescription(''); setPrice(''); setFormMessage(null); }} className="px-4 py-2 border rounded">Reset</button>
                <button type="button" onClick={() => setPage('home')} className="ml-auto text-sm text-indigo-600 underline">Back to Home</button>
              </div>
            </form>
          </section>
        )}
      </main>

      <footer className="text-center text-sm text-gray-500 py-6">Pro-Connect — Simple Service Marketplace demo. Built for teaching.</footer>
    </div>
  );
}
