import { useState } from 'react'
import { Sparkles, ClipboardPaste, RotateCcw, Copy, CheckCircle2, BookOpen, Clock, FileText, AlignLeft } from 'lucide-react'
import StatCard      from './components/StatCard'
import KeywordCloud  from './components/KeywordCloud'
import SentimentBar  from './components/SentimentBar'

const API = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const SAMPLE = `Artificial intelligence is transforming the way we work, communicate, and solve problems. 
From self-driving cars to medical diagnosis, AI systems are achieving remarkable results across diverse fields. 
Machine learning algorithms can now identify diseases in medical scans with accuracy that rivals experienced doctors. 
Natural language processing has enabled chatbots and virtual assistants to understand and respond to human speech with increasing sophistication. 
However, these advances also raise important questions about privacy, job displacement, and the ethical use of technology. 
Many experts argue that AI should be developed responsibly, with careful consideration of its social impact. 
Governments and organizations worldwide are beginning to establish guidelines and regulations for AI development. 
The future of artificial intelligence depends on collaboration between technologists, policymakers, and the public. 
Despite the challenges, AI holds enormous promise for addressing humanity's most pressing problems, from climate change to healthcare. 
With thoughtful development and deployment, artificial intelligence could usher in a new era of human progress and well-being.`

export default function App() {
  const [text,     setText]     = useState('')
  const [numSents, setNumSents] = useState(3)
  const [result,   setResult]   = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')
  const [copied,   setCopied]   = useState(false)

  async function handleAnalyse() {
    if (!text.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res  = await fetch(`${API}/analyse`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ text, num_sentences: numSents }),
      })
      const data = await res.json()
      if (data.error) setError(data.error)
      else setResult(data)
    } catch {
      setError('Could not connect to the server. Make sure the backend is running.')
    }
    setLoading(false)
  }

  function handleCopy() {
    if (!result?.summary) return
    navigator.clipboard.writeText(result.summary.join(' '))
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleReset() {
    setText('')
    setResult(null)
    setError('')
  }

  const wc = text.trim().split(/\s+/).filter(Boolean).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">

      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <div className="font-extrabold text-slate-900 leading-none">SummarAI</div>
              <div className="text-xs text-slate-400">Instant text analysis</div>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => { setText(SAMPLE); setResult(null) }}
              className="px-3 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-200 rounded-lg hover:bg-indigo-100 transition-colors flex items-center gap-1.5"
            >
              <ClipboardPaste size={13} />
              Try Sample
            </button>
            {(text || result) && (
              <button
                onClick={handleReset}
                className="px-3 py-2 text-xs font-semibold text-slate-600 bg-slate-100 border border-slate-200 rounded-lg hover:bg-slate-200 transition-colors flex items-center gap-1.5"
              >
                <RotateCcw size={13} />
                Reset
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">

        {/* Hero */}
        {!result && (
          <div className="text-center py-4">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              Summarize any text <span className="text-indigo-600">instantly</span>
            </h1>
            <p className="mt-2 text-slate-500 max-w-lg mx-auto">
              Paste an article, essay, or any text. Get a smart summary, keywords, sentiment, and readability score — powered by Python.
            </p>
          </div>
        )}

        {/* Input area */}
        {!result && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <AlignLeft size={14} />
                <span>{wc} words</span>
              </div>
              <div className="flex items-center gap-3">
                <label className="text-xs text-slate-500 font-medium">Summary sentences:</label>
                <select
                  value={numSents}
                  onChange={e => setNumSents(Number(e.target.value))}
                  className="text-xs border border-slate-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                >
                  {[2,3,4,5,6,7].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
            </div>

            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              rows={12}
              placeholder="Paste your text here — an article, essay, report, or anything you want summarized...

Tip: Click 'Try Sample' to see it in action!"
              className="w-full px-5 py-4 text-sm text-slate-700 placeholder-slate-300 resize-none focus:outline-none leading-relaxed"
            />

            {error && (
              <div className="mx-5 mb-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-600">
                {error}
              </div>
            )}

            <div className="px-5 py-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={handleAnalyse}
                disabled={wc < 20 || loading}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-lg shadow-indigo-100"
              >
                {loading ? (
                  <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Analysing…</>
                ) : (
                  <><Sparkles size={16} />Summarize &amp; Analyse</>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-5">

            {/* Stats row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatCard icon="📝" label="Words"         value={result.word_count}      color="text-indigo-600" bg="bg-indigo-50"  border="border-indigo-100" />
              <StatCard icon="💬" label="Sentences"     value={result.sentence_count}   color="text-violet-600" bg="bg-violet-50" border="border-violet-100" />
              <StatCard icon="⏱️" label="Reading Time"  value={result.reading_time}     color="text-cyan-600"   bg="bg-cyan-50"   border="border-cyan-100"   />
              <StatCard icon="📖" label="Grade Level"   value={result.readability.grade.split('(')[0].trim()} color="text-amber-600" bg="bg-amber-50" border="border-amber-100" />
            </div>

            {/* Summary */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  ✨ Summary
                </h3>
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                  {copied ? <><CheckCircle2 size={12} className="text-green-500" />Copied!</> : <><Copy size={12} />Copy</>}
                </button>
              </div>
              <ul className="space-y-3">
                {result.summary.map((sent, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-sm text-slate-700 leading-relaxed">{sent}</p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Sentiment + Readability */}
            <div className="grid sm:grid-cols-2 gap-4">
              <SentimentBar sentiment={result.sentiment} />
              <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-3 flex items-center gap-2">
                  📊 Readability
                </h3>
                <div className="flex items-center gap-4 mb-3">
                  <div className="text-4xl font-extrabold text-indigo-600">{result.readability.score}</div>
                  <div>
                    <div className="text-sm font-semibold text-slate-700">{result.readability.grade}</div>
                    <div className="text-xs text-slate-400 mt-0.5">Flesch Reading Ease</div>
                  </div>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full"
                    style={{ width: `${result.readability.score}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>Hard</span>
                  <span>Easy</span>
                </div>
              </div>
            </div>

            {/* Keywords */}
            <KeywordCloud keywords={result.keywords} />

            {/* Analyse another */}
            <div className="flex justify-center pb-4">
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
              >
                <RotateCcw size={15} />
                Analyse another text
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="text-center py-6 text-xs text-slate-400 border-t border-slate-200 bg-white mt-8">
        SummarAI — 100% free, no sign-up, no data stored · Built with Python + React
      </footer>
    </div>
  )
}
