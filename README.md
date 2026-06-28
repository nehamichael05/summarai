# ✨ SummarAI — Instant Text Summarizer

Paste any text and get an instant smart summary, keywords, sentiment score, and readability grade. Powered by Python NLP — no API keys needed.

## ✨ Features
- **Smart Summary** — extracts the most important sentences
- **Keyword Cloud** — shows most frequent meaningful words
- **Sentiment Analysis** — positive, negative, or neutral
- **Readability Score** — Flesch Reading Ease grade level
- **Reading Time** — estimated time to read the original
- **Copy Summary** — one-click copy to clipboard

## 🛠 Tech Stack
| Layer | Tech |
|---|---|
| Frontend | React + Vite + Tailwind CSS |
| Backend | Python + FastAPI |
| NLP | Pure Python (no external ML libraries) |

## 🚀 Run Locally
**Backend:**
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```
**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

## 📝 License
MIT
