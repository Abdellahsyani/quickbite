import { ArrowUpRight, House, LogIn, Scan, Utensils } from "lucide-react";
import { Link } from "react-router-dom";

function HeaderLinkIcon({ icon: Icon }) {
  return (
    <span className="qb-header-link-icon" aria-hidden="true">
      <Icon size={16} />
    </span>
  );
}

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
              <a className="qb-header-link" href="#how-it-works">
                <HeaderLinkIcon icon={Scan} /> How it works
              </a>
              <a className="qb-header-link" href="#restaurants">
                <HeaderLinkIcon icon={Utensils} /> Restaurants
              </a>
            </>
          ) : (
            <Link className="qb-header-link" to="/">
              <HeaderLinkIcon icon={House} /> Home
            </Link>
          )}
        </nav>
        <div className="qb-header-actions">
          <Link className="qb-header-link" to="/login">
            <HeaderLinkIcon icon={LogIn} /> Sign in
          </Link>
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
