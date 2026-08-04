import { useEffect, useState } from 'react';
import {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from './api.js';
import ProductForm from './ProductForm.jsx';
import ProductList from './ProductList.jsx';

export default function App() {
  const [products, setProducts] = useState([]);
  const [editing, setEditing] = useState(null); // the product being edited, or null
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // After every mutation we simply re-fetch the whole list. It's the simplest
  // correct approach: there is no client-side cache to keep in sync or reason about.
  async function refresh() {
    setLoading(true);
    try {
      const data = await listProducts();
      setProducts(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleCreate(data) {
    try {
      await createProduct(data);
      setError(null);
      await refresh();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleUpdate(id, data) {
    try {
      await updateProduct(id, data);
      setEditing(null);
      setError(null);
      await refresh();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleDelete(product) {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await deleteProduct(product.id);
      // If we were editing the product we just deleted, drop out of edit mode.
      if (editing && editing.id === product.id) setEditing(null);
      setError(null);
      await refresh();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleEdit(product) {
    setEditing(product);
  }

  function handleCancelEdit() {
    setEditing(null);
  }

  return (
    <div className="container">
      <h1>Products</h1>

      {/* Errors are always visible in the UI — never console-only. Watching a failed
          request travel back up from the API is part of the point of this project. */}
      {error && (
        <div className="error-banner" role="alert">
          <span>{error}</span>
          <button
            type="button"
            className="dismiss"
            onClick={() => setError(null)}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      <ProductForm
        editing={editing}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        onCancelEdit={handleCancelEdit}
      />

      {loading && <p className="loading">Loading…</p>}

      <ProductList
        products={products}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </div>
  );
}
