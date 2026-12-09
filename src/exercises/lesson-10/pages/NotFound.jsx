import { Link, useLocation } from 'react-router-dom';
import { BASE } from '../basePath.js';

export default function NotFound() {
  const { pathname } = useLocation();

  return (
    <section>
      <h2>404: Not Found</h2>
      <p>
        No page matches <code>{pathname}</code>
      </p>
      <Link to={BASE}>Back to Home</Link>
    </section>
  );
}
