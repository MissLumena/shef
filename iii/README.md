# Шеф, я всё объясню — бесплатный запуск

Структура: public/index.html (интерфейс), api/game.js (логика + прокси к модели), api/_cases.js (дела, правда только на сервере).

## Бесплатный деплой
1. Ключ Gemini: https://aistudio.google.com/apikey (бесплатный уровень, карта не нужна; НЕ привязывай биллинг к проекту).
2. Залей папку в GitHub, импортируй в Vercel (тариф Hobby, бесплатно).
3. Vercel -> Settings -> Environment Variables:
   - LLM_API_KEY    ключ из AI Studio
   - STATE_SECRET   длинная случайная строка
   (по умолчанию LLM_PROVIDER=gemini, модель gemini-2.5-flash-lite; сменить: LLM_MODEL)
4. Redeploy. Готово: название.vercel.app

## Другие провайдеры (переменные окружения)
- Groq (бесплатный уровень): LLM_PROVIDER=groq, LLM_API_KEY=..., при необходимости LLM_MODEL
- Любой OpenAI-совместимый: LLM_PROVIDER=openai, LLM_BASE_URL=..., LLM_API_KEY=..., LLM_MODEL=...
- Anthropic (платно): LLM_PROVIDER=anthropic

Когда бесплатная квота кончается, игра не падает: подозреваемые отвечают заготовленными репликами.
