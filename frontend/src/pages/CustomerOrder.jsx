import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ShoppingBag, Minus, Plus, Trash2, Star, Flame, Leaf, Search, CheckCircle } from 'lucide-react';
import api, { menuImageURL } from '../api';

export default function CustomerOrder() {
  const navigate = useNavigate();
  const { restaurantId } = useParams();
  const [menuItems, setMenuItems] = useState([]);
  const [cart, setCart] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [orderType, setOrderType] = useState('dine_in');
  const [tableNumber, setTableNumber] = useState('');

  const [showSuccess, setShowSuccess] = useState(false);
  const [trackingLink, setTrackingLink] = useState('');
  const [recommendationResult, setRecommendationResult] = useState(null);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setMenuItems([]);
    setCart([]);

    api.get(`/menu?restaurantId=${encodeURIComponent(restaurantId)}`)
      .then(({ data }) => {
        if (!active) return;

        if (!Array.isArray(data)) {
          throw new Error("Expected an array of menu items.");
        }

        if (data.some(item => !item || typeof item.name !== "string")) {
          throw new Error("A menu item has a missing or invalid name.");
        }

        setMenuItems(data.filter(item => item.isAvailable !== false));
      })
      .catch(err => {
        console.error("Menu loading failed:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
            err.message ||
            "Unable to load the menu."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [restaurantId]);

  useEffect(() => {
    if (!restaurantId || cart.length === 0) return;

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.post(
          "/menu/recommendations",
          {
            restaurantId,
            items: cart.map(({ id, qty }) => ({
              menuItemId: id,
              quantity: qty,
            })),
          },
          { signal: controller.signal },
        );

        if (!controller.signal.aborted) {
          setRecommendationResult({
            cart,
            restaurantId,
            items: data.recommendations,
          });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error("Could not load recommendations:", error);
        }
      }
    }, 600);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [cart, restaurantId]);

  const recommendations =
    recommendationResult?.cart === cart &&
      recommendationResult?.restaurantId === restaurantId
      ? recommendationResult.items
      : [];

  const categories = ['All', 'Burgers', 'Sides', 'Drinks', 'Salads', 'Wraps', 'Desserts'];
  const filteredItems = menuItems.filter(item => {
    const matchCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(cartItem => cartItem.id === item.id);
      if (existing) {
        return prev.map(cartItem =>
          cartItem.id === item.id ? { ...cartItem, qty: cartItem.qty + 1 } : cartItem
        );
      }
      return [...prev, { ...item, qty: 1, notes: '' }];
    });
  };

  const updateQty = (id, amount) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + amount;
        return newQty > 0 ? { ...item, qty: newQty } : item;
      }
      return item;
    }));
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);

  const handleCheckout = async () => {
    if (cart.length === 0) return alert("Cart is empty!");
    if (orderType === 'dine_in' && !tableNumber) return alert("Please enter a table number!");

    const finalTableString = orderType === 'dine_in' ? `Table ${tableNumber}` : 'Takeout';
    const formattedItems = cart.map(item => ({
      menuItemId: item.id,
      quantity: item.qty
    }));

    try {
      const response = await api.post('/orders', {
        table: finalTableString,
        items: formattedItems,
        restaurantId: restaurantId,
      });

      // Save the new order's ID so we can track it
      setTrackingLink(`/track/${response.data.order.id}?token=${encodeURIComponent(response.data.trackingToken)}`);

      // Show popup, clear cart
      setShowSuccess(true);
      setCart([]);
      setTableNumber('');

    } catch (error) {
      console.error("Checkout failed:", error);
      alert(error.response?.data?.message || "Failed to send order.");
    }
  };
  if (loading) {
    return <main className="p-8">Loading menu…</main>;
  }

  if (error) {
    return (
      <main className="p-8 text-center">
        <h1 className="font-heading text-2xl font-bold">{error}</h1>
        <p className="mt-3">
          Please scan the restaurant’s QR code again or ask the staff.
        </p>
      </main>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper pb-24 lg:h-dvh lg:flex-row lg:pb-0">
      {/* Your existing page */}

      {/* LEFT: Premium Menu Browsing */}
      <div className="flex min-w-0 flex-1 flex-col lg:overflow-hidden">
        <div className="bg-surface px-4 py-5 sm:px-6 lg:px-8 border-b border-line shrink-0">
          <h1 className="font-heading text-2xl font-bold text-ink mb-6">Place Order</h1>

          <div className="flex min-w-0 flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex w-full min-w-0 gap-2 overflow-x-auto pb-2 xl:flex-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`min-h-11 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeCategory === cat
                    ? 'bg-burgundy text-white shadow-sm'
                    : 'bg-soft text-muted hover:bg-tint'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full shrink-0 xl:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle" size={16} />
              <input
                type="text"
                aria-label="Search menu"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-line rounded-full outline-none focus:border-burgundy focus:ring-1 focus:ring-burgundy text-sm bg-paper focus:bg-surface transition-all"
              />
            </div>
          </div>
        </div>

        <div className="flex-1 p-4 sm:p-6 lg:overflow-y-auto lg:p-8">
          {filteredItems.length === 0 ? (
            <div className="text-center py-20 text-muted">No items found matching your search.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-6">
              {filteredItems.map(item => (
                <MenuCard key={item.id} item={item} onAdd={addToCart} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RIGHT: Cart / Bucket Sidebar */}
      <div id="order-cart" tabIndex={-1} className="scroll-mt-4 z-10 flex w-full shrink-0 flex-col border-t border-line bg-surface shadow-xl lg:w-96 lg:border-l lg:border-t-0">
        <div className="p-6 border-b border-line bg-surface">
          <h2 className="font-heading text-xl font-bold text-ink flex items-center gap-2">
            <ShoppingBag /> Current Order
          </h2>
        </div>

        <div className="p-5 border-b border-line flex flex-col gap-4 bg-paper/50">
          <div className="flex bg-tint/60 p-1 rounded-lg">
            <button
              onClick={() => setOrderType('dine_in')}
              className={`min-h-11 flex-1 py-1.5 text-sm font-bold rounded-md transition-all ${orderType === 'dine_in' ? 'bg-surface shadow-sm text-burgundy' : 'text-muted hover:text-ink'}`}
            >
              Dine In
            </button>
            <button
              onClick={() => setOrderType('takeout')}
              className={`min-h-11 flex-1 py-1.5 text-sm font-bold rounded-md transition-all ${orderType === 'takeout' ? 'bg-surface shadow-sm text-burgundy' : 'text-muted hover:text-ink'}`}
            >
              Takeout
            </button>
          </div>

          {orderType === 'dine_in' && (
            <input
              type="text"
              aria-label="Table number"
              placeholder="Enter Table Number (e.g. 12)"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
              className="w-full p-2.5 border border-line-strong rounded-lg outline-none focus:ring-2 focus:ring-burgundy text-sm shadow-sm transition-shadow"
            />
          )}
        </div>

        <div className="min-h-0 flex-1 space-y-4 p-4 lg:overflow-y-auto lg:p-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-subtle space-y-2">
              <ShoppingBag size={48} className="opacity-20 mb-2" />
              <p>Your bucket is empty</p>
              <p className="text-xs">Click "Add to Order" to add items</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex justify-between items-center gap-2 bg-surface border border-line p-2 sm:p-3 rounded-xl shadow-sm">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-ink truncate">{item.name}</p>
                  <p className="text-xs font-mono text-muted">${(item.price * item.qty).toFixed(2)}</p>
                </div>

                <div className="flex items-center gap-2 bg-soft rounded-lg p-1 shrink-0">
                  <button onClick={() => updateQty(item.id, -1)} aria-label={`Decrease quantity of ${item.name}`} className="min-h-11 min-w-9 flex items-center justify-center hover:bg-surface rounded shadow-sm text-muted transition-colors"><Minus size={14} /></button>
                  <span className="text-sm font-bold w-4 text-center">{item.qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} aria-label={`Increase quantity of ${item.name}`} className="min-h-11 min-w-9 flex items-center justify-center hover:bg-surface rounded shadow-sm text-muted transition-colors"><Plus size={14} /></button>
                </div>

                <button onClick={() => removeFromCart(item.id)} aria-label={`Remove ${item.name}`} className="min-h-11 min-w-9 p-2 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-lg transition-colors shrink-0">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
          {recommendations.length > 0 && (
            <section aria-labelledby="suggested-add-ons" className="rounded-xl border border-line bg-paper p-3">
              <h3 id="suggested-add-ons" className="mb-2 font-heading font-bold text-ink">
                Suggested add-ons
              </h3>
              <ul className="space-y-2">
                {recommendations.map(item => (
                  <li key={item.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-ink">{item.name}</p>
                      <p className="font-mono text-xs text-muted">${Number(item.price).toFixed(2)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      aria-label={`Add ${item.name}`}
                      className="min-h-11 shrink-0 rounded-lg bg-tint px-3 text-sm font-bold text-burgundy hover:bg-burgundy hover:text-cream"
                    >
                      Add
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className="p-6 bg-surface border-t border-line shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.02)]">
          <div className="flex justify-between mb-4 text-lg font-bold text-ink">
            <span>Total:</span>
            <span className="font-mono">${cartTotal.toFixed(2)}</span>
          </div>
          <button
            onClick={handleCheckout}
            className="w-full py-3.5 bg-gold text-ink font-bold rounded-xl hover:bg-gold-hover transition-all active:scale-[0.98] shadow-md shadow-gold-dark/20"
          >
            Send Order to Kitchen
          </button>
        </div>
      </div>

      {cart.length > 0 && !showSuccess && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden">
          <a href="#order-cart" className="flex min-h-12 items-center justify-between gap-3 rounded-xl bg-gold px-4 py-3 font-bold text-ink shadow-lg">
            <span className="flex items-center gap-2"><ShoppingBag size={20} /> View order ({cart.reduce((count, item) => count + item.qty, 0)})</span>
            <span>${cartTotal.toFixed(2)}</span>
          </a>
        </div>
      )}

      {/* SUCCESS POPUP CARD */}
      {showSuccess && (
        <div className="fixed inset-0 overflow-y-auto p-4 flex items-center justify-center bg-ink/40 z-50 backdrop-blur-sm">
          <div className="bg-surface w-full max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto px-6 sm:px-10 py-8 rounded-3xl shadow-2xl flex flex-col items-center transform transition-all scale-100 animate-in fade-in zoom-in-95 duration-200">

            <div className="flex items-center justify-center h-20 w-20 rounded-full bg-green-100 mb-5 shadow-inner">
              <CheckCircle size={40} className="text-green-600" strokeWidth={2.5} />
            </div>

            <h2 className="font-heading text-3xl font-bold text-ink text-center mb-2">Order Sent!</h2>
            <p className="text-muted text-center font-medium mb-8">The kitchen is preparing your food.</p>

            {/* NEW TRACKING BUTTON */}
            <button
              onClick={() => navigate(trackingLink)}
              className="w-full bg-gold hover:bg-gold-hover text-ink font-bold py-3.5 rounded-xl transition-all shadow-md active:scale-95"
            >
              Track Order Progress
            </button>

            {/* Start New Order Button */}
            <button
              onClick={() => setShowSuccess(false)}
              className="w-full mt-3 text-muted font-medium hover:text-ink transition-colors"
            >
              Start New Order
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

// --- MenuCard Component ---
function MenuCard({ item, onAdd }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-surface rounded-[14px] border border-line shadow-[0_2px_8px_-4px_rgba(0,0,0,0.05)] flex flex-col group hover:shadow-md hover:border-line-strong transition-all h-full">

      <div className="relative h-[200px] w-full bg-soft shrink-0 border-b border-line rounded-t-[14px] overflow-hidden">
        {item.imageUrl ? (
          <img src={menuImageURL(item.imageUrl)} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-subtle text-sm bg-paper rounded-t-[14px]">No Image</div>
        )}

        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 bg-surface/95 backdrop-blur-sm text-muted text-xs font-bold rounded-full shadow-sm border border-line/50">
            {item.category}
          </span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2 gap-2">
          <h3 className="text-[17px] font-bold leading-tight text-ink">{item.name}</h3>
          <span className="font-mono text-[17px] font-bold whitespace-nowrap text-ink">${Number(item.price).toFixed(2)}</span>
        </div>

        <button
          type="button"
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
          className="mb-4 cursor-pointer group/desc relative text-left"
        >
          <p className={`text-[14px] text-muted leading-relaxed transition-all ${!isExpanded ? 'line-clamp-1' : ''}`}>
            {item.description || "No description available."}
          </p>
          {item.description && item.description.length > 35 && (
            <span className="text-[11px] text-burgundy font-medium opacity-100 transition-opacity mt-1 inline-block">
              {isExpanded ? "Show less" : "Read more"}
            </span>
          )}
        </button>

        <div className="flex flex-wrap gap-2 mb-5">
          {item.category === 'Burgers' && (
            <span className="px-2 py-0.5 border text-[10px] rounded-full flex items-center gap-1 font-medium bg-orange-50 text-orange-800 border-orange-200">
              <Star size={10} className="text-orange-500" /> popular
            </span>
          )}
          {item.name.toLowerCase().includes('bbq') && (
            <span className="px-2 py-0.5 border text-[10px] rounded-full flex items-center gap-1 font-medium bg-red-50 text-red-700 border-red-200">
              <Flame size={10} className="text-red-500" /> spicy
            </span>
          )}
          {(item.category === 'Wraps' || item.category === 'Salads') && (
            <span className="px-2 py-0.5 border text-[10px] rounded-full flex items-center gap-1 font-medium bg-green-50 text-green-700 border-green-200">
              <Leaf size={10} className="text-green-600" /> veg
            </span>
          )}
        </div>

        <div className="flex-1"></div>

        <button
          onClick={() => onAdd(item)}
          className="w-full py-2.5 mt-auto bg-tint text-burgundy font-bold rounded-xl hover:bg-burgundy hover:text-cream transition-colors flex items-center justify-center gap-2"
        >
          <Plus size={18} /> Add to Order
        </button>
      </div>
    </div>
  );
}
