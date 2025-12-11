# GPT Chatbot Setup Guide

This document explains how to set up the GPT-powered chatbot for the Absher MVP.

## Prerequisites

1. An OpenAI API key from [https://platform.openai.com/api-keys](https://platform.openai.com/api-keys)

## Setup Steps

### 1. Convert Excel Services to JSON

Run the conversion script to generate the services JSON file:

```bash
npm run build-data
```

This will read `services.xlsx` and create `src/data/excelServices.json`.

### 2. Configure OpenAI API Key

Create a `.env.local` file in the project root:

```env
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

Replace `your_openai_api_key_here` with your actual OpenAI API key.

**Important:** The `.env.local` file is already in `.gitignore` and will not be committed to version control.

### 3. Start the Development Server

```bash
npm run dev
```

## How It Works

### Services Structure

- **3 Automatable Services**: These are hardcoded in `src/servicesConfig.ts` and can be executed through the chatbot (eligibility check → address → payment flow)
  - طلب بدل تالف لسجل الأسرة
  - طباعة رخصة السير
  - طلب بدل تالف لشهادة الميلاد

- **15 Excel Services**: These are informational only (from `services.xlsx`). The chatbot can answer questions about them but cannot execute them.

### Chatbot Flow

1. User sends a message
2. System searches for relevant services using fuzzy matching
3. GPT receives the user message + matched services context
4. GPT generates a natural Arabic response
5. If GPT detects user wants to execute an automatable service, it includes `<EXECUTE_SERVICE key="..." />` tag
6. Frontend parses the tag and triggers the execution flow (eligibility → address → payment)

### GPT System Prompt

The system prompt instructs GPT to:
- Answer only in Arabic
- Use only the provided services information (no hallucination)
- Include `<EXECUTE_SERVICE>` tag only for automatable services when user clearly wants to execute
- Be helpful, polite, and concise

## File Structure

```
src/
  ├── data/
  │   ├── excelServices.json        # Generated from Excel (15 services)
  │   ├── excelServices.ts          # Helper functions for Excel services
  │   └── allServices.ts            # Unified view of all services
  ├── services/
  │   └── gptClient.ts              # OpenAI API client
  ├── chat/
  │   └── chatbotLogic.ts           # GPT-based chatbot logic
  ├── components/
  │   └── Chatbot.tsx               # Chatbot UI component
  └── servicesConfig.ts             # 3 automatable services

scripts/
  └── convertServices.ts            # Excel to JSON converter
```

## Troubleshooting

### "API key not configured" Error

Make sure:
1. `.env.local` file exists in project root
2. It contains `VITE_OPENAI_API_KEY=your_key`
3. You've restarted the dev server after creating the file

### GPT API Errors

Check the browser console for detailed error messages. Common issues:
- Invalid API key
- Insufficient API credits
- Rate limiting (too many requests)

### Services Not Found

If services from Excel are not appearing:
1. Run `npm run build-data` again
2. Check that `services.xlsx` is in the project root
3. Verify the Excel file has the correct column headers (اسم الخدمة, وصف الخدمة, الشروط, المتطلبات, الخطوات)

