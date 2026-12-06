# NEXORA Gold Scalper

NEXORA is being rebuilt as a gold-only MetaTrader 5 scalping platform.

## Current application
- Public product landing page at `/`.
- Existing Supabase Auth sign-in at `/login`, restricted to active Nexora team profiles.
- Private trading workspace at `/dashboard`.
- Dashboard preferences for AI provider/model and risk configuration.
- Gold-only instrument setting (`XAUUSD` / broker alias handled by the worker).
- Demo/dry-run mode is the only mode exposed by the dashboard.
- Trade activity is read from `public.nexora_trade_events`.

## Architecture
The browser is a control and monitoring interface, not the MT5 trading process. A Python worker must run on a Windows PC/VPS with MetaTrader 5 installed and logged into a demo account. The worker owns broker connectivity, signal calculation, AI calls, risk checks and order execution.

AI provider keys must be stored as backend environment secrets. Never paste them into the browser or store them in Supabase user preference rows. Supported provider identifiers: `openai`, `anthropic`, `xai`, `groq`, `openrouter`, `custom_openai`.

## Supabase
Project: `etysivmqjtlappnqxrzw`

Trading tables already present:
- `nexora_trading_settings`
- `nexora_trade_events`
- `nexora_ai_model_preferences`

All three have RLS enabled and user-scoped policies. Existing website/team tables are retained.

## Deploy
This is a static site. Cloudflare Pages should publish the repository root, with no build command required. Routes in `_redirects` keep `/login` and `/dashboard` working.

## Safety and limitations
- Dashboard configuration does not establish an MT5 connection.
- Demo mode is forced on when saving settings; no live execution control is exposed.
- No profitability or win-rate claim is made.
- Backtest, broker-specific contract validation, persistent worker heartbeat and live execution approval remain separate implementation and verification tasks.
- The bot must be tested on historical data and a broker demo account before any live use.
