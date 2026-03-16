export default function CategoryFilter({ categories, selectedId, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onChange(null)}
        className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
          !selectedId
            ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40'
            : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-violet-500 hover:text-slate-200'
        }`}
      >
        Все
      </button>
      {categories.map(cat => (
        <button
          key={cat.id}
          onClick={() => onChange(cat.id)}
          className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
            selectedId === cat.id
              ? 'bg-violet-600 text-white shadow-lg shadow-violet-900/40'
              : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-violet-500 hover:text-slate-200'
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  )
}
