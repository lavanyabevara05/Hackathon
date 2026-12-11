import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="festival-pattern flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="card-surface max-w-md space-y-4 p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-saffron-600">404</p>
        <h1 className="font-display text-3xl font-bold text-godavari-900">Page Not Found</h1>
        <p className="text-sm text-stone-600">
          The requested Pushkaralu Sahayak page does not exist or you may need to sign in.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/" className="btn-outline text-xs">
            <Home className="h-4 w-4" />
            Home
          </Link>
          <Link to="/login" className="btn-teal text-xs">
            Staff Login
          </Link>
        </div>
      </div>
    </div>
  );
}
