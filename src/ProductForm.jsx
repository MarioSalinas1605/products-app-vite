import { useEffect, useState } from 'react';

/**
 * One form for both create and edit. Which mode it's in is decided entirely by
 * the `editing` prop: null means "create", a product means "edit that product".
 */
export default function ProductForm({ editing, onCreate, onUpdate, onCancelEdit }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [localError, setLocalError] = useState(null);

  // When the selected product changes, load its values into the fields
  // (or clear them when leaving edit mode).
  useEffect(() => {
    if (editing) {
      setName(editing.name ?? '');
      setDescription(editing.description ?? '');
      setPrice(String(editing.price ?? ''));
    } else {
      setName('');
      setDescription('');
      setPrice('');
    }
    setLocalError(null);
  }, [editing?.id]);

  function clear() {
    setName('');
    setDescription('');
    setPrice('');
  }

  async function handleSubmit(e) {
    e.preventDefault();

    // Deliberately minimal client-side checking. The server is the real validator —
    // we want its 400 { errors: [...] } responses to show up in the UI.
    if (!name.trim()) {
      setLocalError('Name is required.');
      return;
    }
    if (price !== '' && Number(price) < 0) {
      setLocalError('Price cannot be negative.');
      return;
    }
    setLocalError(null);

    const data = {
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
    };

    if (editing) {
      await onUpdate(editing.id, data);
    } else {
      const ok = await onCreate(data);
      if (ok) clear();
    }
  }

  return (
    <form className="product-form" onSubmit={handleSubmit}>
      <h2>{editing ? `Edit "${editing.name}"` : 'Add a product'}</h2>

      <label>
        Name
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Widget"
        />
      </label>

      <label>
        Description
        <textarea
          rows="2"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What is it?"
        />
      </label>

      <label>
        Price
        <input
          type="number"
          step="0.01"
          min="0"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="9.99"
        />
      </label>

      {localError && <p className="form-error">{localError}</p>}

      <div className="form-actions">
        <button type="submit" className="primary">
          {editing ? 'Save changes' : 'Add product'}
        </button>
        {editing && (
          <button type="button" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
