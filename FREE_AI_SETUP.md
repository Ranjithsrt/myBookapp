# Free AI API Setup Guide (No Paid Services)

## Overview

MyBook Store now supports **FREE AI APIs** for chatbot features. Choose any free option below:

---

## 🆓 Free Options (Recommended)

### 1. **Groq API** (Recommended - Fastest & Free) ⚡

- **Speed:** Ultra-fast inference
- **Free Tier:** Unlimited requests
- **Model:** Mixtral 8x7B (very capable)
- **Setup Time:** 2 minutes

**Steps:**

1. Visit: https://console.groq.com
2. Sign up with email
3. Create an API key
4. Add to `.env`:

```
AI_PROVIDER=groq
GROQ_API_KEY=your_key_here
```

---

### 2. **Google Generative AI (Gemini)** (Free Tier Available)

- **Free Tier:** 60 requests per minute
- **Model:** Gemini Pro (excellent for content)
- **Cost:** Free with limits
- **Setup Time:** 2 minutes

**Steps:**

1. Visit: https://makersuite.google.com/app/apikey
2. Click "Create API key"
3. Add to `.env`:

```
AI_PROVIDER=google
GOOGLE_AI_KEY=your_key_here
```

---

### 3. **Local Ollama** (Completely Free - Own Computer)

- **Cost:** FREE (runs on your machine)
- **Models:** Llama 2, Mistral, Neural Chat, etc.
- **Speed:** Depends on your GPU
- **Best for:** Development & testing
- **Setup Time:** 10 minutes

**Steps:**

1. Download: https://ollama.ai
2. Install and run:

```bash
ollama pull llama2  # or any model you want
ollama serve  # Starts on localhost:11434
```

3. Add to `.env`:

```
AI_PROVIDER=ollama
LOCAL_AI_ENDPOINT=http://localhost:11434
LOCAL_AI_MODEL=llama2
```

---

## 📊 Comparison Table

| Feature      | Groq              | Google AI  | Ollama         |
| ------------ | ----------------- | ---------- | -------------- |
| **Cost**     | FREE ✅           | FREE ✅    | FREE ✅        |
| **Speed**    | Ultra-fast ⚡⚡⚡ | Fast ⚡⚡  | Depends on GPU |
| **Setup**    | 2 min             | 2 min      | 10 min         |
| **Limits**   | Unlimited         | 60 req/min | Your hardware  |
| **Internet** | Required          | Required   | Not needed\*   |
| **Best Use** | Production        | Content    | Development    |

\*Ollama runs locally, no internet needed after setup

---

## 🚀 Quick Start (Choose One)

### Option A: Use Groq (Easiest)

```bash
# 1. Get free API key from https://console.groq.com
# 2. Update .env:
AI_PROVIDER=groq
GROQ_API_KEY=your_key_here

# 3. Start server
npm run dev
```

### Option B: Use Google Gemini

```bash
# 1. Get free API key from https://makersuite.google.com/app/apikey
# 2. Update .env:
AI_PROVIDER=google
GOOGLE_AI_KEY=your_key_here

# 3. Start server
npm run dev
```

### Option C: Use Local Ollama

```bash
# 1. Download & install from https://ollama.ai
# 2. Run in terminal:
ollama pull llama2
ollama serve

# 3. In another terminal, update .env:
AI_PROVIDER=ollama
LOCAL_AI_ENDPOINT=http://localhost:11434
LOCAL_AI_MODEL=llama2

# 4. Start server
npm run dev
```

---

## 📝 Available Chatbot Endpoints

```javascript
// After setting up free AI, these endpoints work:

POST / api / chat / chat;
// General chatbot conversation

POST / api / chat / recommendations;
// Get AI book recommendations

POST / api / chat / summary;
// Generate book summaries

POST / api / chat / question;
// Ask any question
```

---

## 🔄 How to Switch Providers

Simply change `AI_PROVIDER` in `.env`:

```env
# Switch between:
AI_PROVIDER=groq        # Ultra-fast (recommended)
AI_PROVIDER=google      # Good quality
AI_PROVIDER=ollama      # Local/offline
```

---

## ⚠️ Important Notes

- ✅ **All options are 100% FREE**
- ✅ **No credit card required**
- ✅ **No hidden costs**
- ⚠️ Google has rate limits (60 requests/min)
- ⚠️ Groq is unlimited but requires internet
- ⚠️ Ollama requires your computer to run the model (needs ~8GB RAM)

---

## 🆘 Troubleshooting

**"API key invalid"**

- Verify you copied the key correctly
- Make sure there are no spaces

**"Rate limit exceeded"** (Google only)

- Use Groq instead (unlimited free)
- Or switch to Ollama (no limits)

**"Connection refused"** (Ollama)

- Run `ollama serve` in terminal first
- Check endpoint: http://localhost:11434

---

## 💡 Recommendations

1. **For Production:** Use **Groq** (fastest, unlimited, reliable)
2. **For Testing:** Use **Google Gemini** (good quality, simple setup)
3. **For Development:** Use **Ollama** (offline, complete control)

🎉 **Enjoy FREE AI in your MyBook Store!**
