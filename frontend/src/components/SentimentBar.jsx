export default function SentimentBar({ sentiment }) {
  if (!sentiment) return null
  const { label, score, pos, neg } = sentiment
  const color = label === 'Positive' ? 'bg-emerald-500'
    : label === 'Negative' ? 'bg-rose-500'
    : 'bg-amber-400'
  const textColor = label === 'Positive' ? 'text-emerald-600'
    : label === 'Negative' ? 'text-rose-600'
    : 'text-amber-600'
  const bg = label === 'Positive' ? 'bg-emerald-50 border-emerald-100'
    : label === 'Negative' ? 'bg-rose-50 border-rose-100'
    : 'bg-amber-50 border-amber-100'

  return (
    <div className={`${bg} border rounded-2xl p-5`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-bold text-slate-800 flex items-center gap-2">
          💬 Sentiment
        </h3>
        <span className={`font-bold text-sm ${textColor}`}>{label}</span>
      </div>
      <div className="w-full h-3 bg-white/60 rounded-full overflow-hidden border border-white">
        <div className={`h-full ${color} rounded-full transition-all duration-700`} style={{ width: `${score}%` }} />
      </div>
      <div className="flex justify-between mt-2 text-xs text-slate-500">
        <span>😟 {neg} negative words</span>
        <span>😊 {pos} positive words</span>
      </div>
    </div>
  )
}
