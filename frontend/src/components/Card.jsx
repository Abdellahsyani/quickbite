export default function Card({ title, children }) {
  return (
    <div className="bg-surface rounded-xl shadow-sm border border-line p-5 hover:shadow-md transition-shadow">

      {/* If a title is passed in, render this header section */}
      {title && (
        <div className="border-b border-line pb-3 mb-4">
          <h2 className="text-lg font-bold text-ink">{title}</h2>
        </div>
      )}

      {/* The 'children' injects whatever HTML is placed between the custom tags */}
      <div className="text-muted">
        {children}
      </div>

    </div>
  );
}
