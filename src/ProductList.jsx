function formatPrice(value) {
  // Postgres NUMERIC often arrives as a string ("9.99"), so coerce before formatting.
  const n = Number(value);
  return Number.isFinite(n) ? `$${n.toFixed(2)}` : '—';
}

function formatDate(value) {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

export default function ProductList({ products, onEdit, onDelete }) {
  if (!products.length) {
    return (
      <p className="empty">
        No products yet. Add one with the form above.
      </p>
    );
  }

  return (
    <table className="product-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Description</th>
          <th className="num">Price</th>
          <th>Created</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {products.map((p) => (
          <tr key={p.id}>
            <td>{p.name}</td>
            <td className="desc">{p.description}</td>
            <td className="num">{formatPrice(p.price)}</td>
            <td>{formatDate(p.created_at)}</td>
            <td className="actions">
              <button type="button" onClick={() => onEdit(p)}>
                Edit
              </button>
              <button
                type="button"
                className="danger"
                onClick={() => onDelete(p)}
              >
                Delete
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
