import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';

export default function NotFound() {
  return (
    <EmptyState title="Page not found">
      <p className="muted">The page you are looking for does not exist.</p>
      <Link to="/products" className="btn btn-primary">Go to products</Link>
    </EmptyState>
  );
}
