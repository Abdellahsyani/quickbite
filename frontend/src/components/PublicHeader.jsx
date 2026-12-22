import { ArrowUpRight, Utensils } from "lucide-react";
import { Link } from "react-router-dom";

export default function PublicHeader({ home = false }) {
  return (
    <header className="qb-header">
      <div className="qb-wrap qb-header-inner">
        <Link to="/" className="qb-brand" aria-label="QuickBite home">
          <span><Utensils size={18} aria-hidden="true" /></span>
          QuickBite
        </Link>
        <nav aria-label="Main navigation">
          {home ? (
            <>
              <a href="#how-it-works">How it works</a>
              <a href="#restaurants">Restaurants</a>
            </>
          ) : <Link to="/">Home</Link>}
        </nav>
        <div className="qb-header-actions">
          <Link to="/login">Sign in</Link>
          {home && (
            <Link to="/plans" className="qb-button qb-primary">
              Join as a restaurant <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
