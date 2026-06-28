from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import re, math
from collections import Counter

app = FastAPI(title="SummarAI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Stop words ────────────────────────────────────────────────────────────────
STOP = set("""a an the and or but in on at to for of with by from is are was
were be been have has had do does did will would could should may might shall
not no nor so yet both either neither this that these those i we you he she
they it my our your his her their its who which what when where why how all
any each few more most other some such only own same than too very just
because while although however therefore thus furthermore moreover also""".split())

# ── Positive / negative word lists for sentiment ──────────────────────────────
POS_WORDS = set("""good great excellent amazing wonderful fantastic outstanding
superb brilliant perfect best better love happy joy success successful achieve
achievement benefit positive progress improve improvement innovative effective
efficient powerful impressive remarkable beautiful bright clear smart brilliant
inspiring motivated passionate dedicated committed strong confident creative""".split())

NEG_WORDS = set("""bad terrible awful horrible dreadful poor worst worse hate
sad failure fail problem issue difficult hard complex confusing wrong mistake
error negative decline decrease loss lose losing weak slow broken damage
harmful dangerous risk concern worry trouble difficult challenging frustrating
disappointing inadequate insufficient lacking missing failed crisis disaster""".split())

def clean_text(text: str) -> str:
    return re.sub(r'\s+', ' ', text.strip())

def tokenize(text: str):
    return re.findall(r'\b[a-z]+\b', text.lower())

def sentences(text: str):
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+', text) if len(s.strip()) > 20]

def word_count(text: str) -> int:
    return len(text.split())

def reading_time(wc: int) -> str:
    mins = wc / 200  # average reading speed
    if mins < 1:
        return "Less than 1 min"
    elif mins < 60:
        return f"{math.ceil(mins)} min read"
    else:
        hours = int(mins // 60)
        rem   = math.ceil(mins % 60)
        return f"{hours}h {rem}m read"

def extract_keywords(text: str, n: int = 10):
    words = [w for w in tokenize(text) if w not in STOP and len(w) > 3]
    freq  = Counter(words)
    return [{"word": w, "count": c} for w, c in freq.most_common(n)]

def score_sentence(sent: str, word_scores: dict) -> float:
    words = tokenize(sent)
    if not words:
        return 0
    return sum(word_scores.get(w, 0) for w in words) / len(words)

def summarize(text: str, n_sentences: int = 5):
    sents = sentences(text)
    if not sents:
        return []
    words  = [w for w in tokenize(text) if w not in STOP]
    freq   = Counter(words)
    max_f  = max(freq.values()) if freq else 1
    scores = {w: c / max_f for w, c in freq.items()}
    ranked = sorted(sents, key=lambda s: score_sentence(s, scores), reverse=True)
    # Return top n but in original order
    top = set(ranked[:n_sentences])
    return [s for s in sents if s in top][:n_sentences]

def sentiment(text: str):
    words = set(tokenize(text))
    pos   = len(words & POS_WORDS)
    neg   = len(words & NEG_WORDS)
    total = pos + neg
    if total == 0:
        return {"label": "Neutral", "score": 50, "pos": 0, "neg": 0}
    score = round((pos / total) * 100)
    if score >= 65:
        label = "Positive"
    elif score <= 35:
        label = "Negative"
    else:
        label = "Neutral"
    return {"label": label, "score": score, "pos": pos, "neg": neg}

def readability(text: str):
    """Flesch Reading Ease approximation"""
    sents = sentences(text)
    words = text.split()
    if not sents or not words:
        return {"score": 0, "grade": "Unknown"}
    syllables = sum(count_syllables(w) for w in words)
    asl  = len(words) / len(sents)   # avg sentence length
    asw  = syllables / len(words)    # avg syllables per word
    score = round(206.835 - 1.015 * asl - 84.6 * asw)
    score = max(0, min(100, score))
    if score >= 90:   grade = "Very Easy (Grade 5)"
    elif score >= 80: grade = "Easy (Grade 6)"
    elif score >= 70: grade = "Fairly Easy (Grade 7)"
    elif score >= 60: grade = "Standard (Grade 8-9)"
    elif score >= 50: grade = "Fairly Difficult (Grade 10-12)"
    elif score >= 30: grade = "Difficult (College)"
    else:             grade = "Very Difficult (Professional)"
    return {"score": score, "grade": grade}

def count_syllables(word: str) -> int:
    word  = word.lower().strip(".,!?;:")
    count = 0
    vowels = "aeiouy"
    prev_v = False
    for ch in word:
        is_v = ch in vowels
        if is_v and not prev_v:
            count += 1
        prev_v = is_v
    if word.endswith('e') and count > 1:
        count -= 1
    return max(1, count)

# ── Request model ─────────────────────────────────────────────────────────────
class TextIn(BaseModel):
    text: str
    num_sentences: int = 5

# ── Routes ────────────────────────────────────────────────────────────────────
@app.get("/")
def root():
    return {"message": "SummarAI API Running!"}

@app.post("/analyse")
def analyse(payload: TextIn):
    text = clean_text(payload.text)
    if len(text.split()) < 20:
        return {"error": "Please provide at least 20 words of text."}

    wc      = word_count(text)
    summary = summarize(text, payload.num_sentences)
    kws     = extract_keywords(text)
    sent    = sentiment(text)
    read    = readability(text)
    sents   = sentences(text)

    return {
        "word_count":      wc,
        "sentence_count":  len(sents),
        "reading_time":    reading_time(wc),
        "summary":         summary,
        "keywords":        kws,
        "sentiment":       sent,
        "readability":     read,
        "char_count":      len(text),
    }
