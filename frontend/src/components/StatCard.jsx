export default function StatCard({ icon, label, value, color = 'text-indigo-600', bg = 'bg-indigo-50', border = 'border-indigo-100' }) {
  return (
    <div className={`${bg} border ${border} rounded-2xl p-4 flex items-center gap-3`}>
      <div className={`text-2xl`}>{icon}</div>
      <div>
        <div className={`text-xl font-extrabold ${color}`}>{value}</div>
        <div className="text-xs text-slate-500 font-medium">{label}</div>
      </div>
    </div>
  )
}
