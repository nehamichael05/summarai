export default function KeywordCloud({ keywords }) {
  if (!keywords?.length) return null
  const max = keywords[0].count
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
        🔑 Key Words
      </h3>
      <div className="flex flex-wrap gap-2">
        {keywords.map(({ word, count }) => {
          const size = 0.75 + (count / max) * 0.75
          const opacity = 0.5 + (count / max) * 0.5
          return (
            <span
              key={word}
              className="px-3 py-1.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full font-semibold"
              style={{ fontSize: `${size}rem`, opacity }}
              title={`${count} occurrence${count > 1 ? 's' : ''}`}
            >
              {word}
            </span>
          )
        })}
      </div>
    </div>
  )
}
