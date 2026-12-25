import { useId, useRef, useState } from "react";
import { ArrowUpRight, House, LogIn, Menu, Scan, Utensils, X } from "lucide-react";
import { Link } from "react-router-dom";

function HeaderLinkIcon({ icon: Icon }) {
  return (
    <span className="qb-header-link-icon" aria-hidden="true">
      <Icon size={16} />
    </span>
  );
}

export default function PublicHeader({ home = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef(null);

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleEscape(event) {
    if (event.key === "Escape" && menuOpen && toggleRef.current?.offsetWidth) {
      closeMenu();
      toggleRef.current.focus();
    }
  }

  return (
    <header className={home ? "qb-header qb-home-header" : "qb-header"} onKeyDown={handleEscape}>
      <div className="qb-wrap qb-header-inner">
        <Link to="/" className="qb-brand" aria-label="QuickBite home" onClick={closeMenu}>
          <span><Utensils size={18} aria-hidden="true" /></span>
          QuickBite
        </Link>
        {home && (
          <button
            ref={toggleRef}
            className="qb-menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen(open => !open)}
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            {menuOpen ? "Close menu" : "Menu"}
          </button>
        )}
        <div className="qb-header-links" id={menuId} data-open={menuOpen}>
          <nav aria-label="Main navigation">
            {home ? (
              <>
                <a className="qb-header-link" href="#how-it-works" onClick={closeMenu}>
                  <HeaderLinkIcon icon={Scan} /> How it works
                </a>
                <a className="qb-header-link" href="#restaurants" onClick={closeMenu}>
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
            <Link className="qb-header-link" to="/login" onClick={closeMenu}>
              <HeaderLinkIcon icon={LogIn} /> Sign in
            </Link>
            {home && (
              <Link to="/plans" onClick={closeMenu} className="qb-button qb-primary">
                Join as a restaurant <ArrowUpRight size={16} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
