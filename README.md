# CryptionAI

CryptionAI is a professional cryptocurrency analysis web application powered by InsForge and Gemini AI. It provides real-time market data, smart AI-driven insights, and global macro analysis to help you make informed trading decisions.

## Features

- **Professional Dashboard:** Real-time price charts with volatility and RSI indicators.
- **Smart Analysis:** AI-powered "Bullish/Bearish" signals with confidence scores and key drivers.
- **Market Explorer:** Sortable table of top cryptocurrencies with advanced filtering.
- **News Feed:** Aggregated crypto news with sentiment analysis (Positive/Negative/Neutral).
- **Global Macro:** Fear & Greed Index and global market cap dominance metrics.
- **User Accounts:** Secure authentication and profile management via InsForge.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, Tailwind CSS
- **Database & Auth:** InsForge (PostgreSQL, Auth)
- **AI:** Google Gemini 2.5 Flash Lite (via InsForge SDK)
- **Visualization:** Recharts
- **Icons:** Lucide React

## Getting Started

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Swelo-ui/CryptionAI.git
    cd CryptionAI
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Setup:**
    Create a `.env.local` file with your InsForge credentials:
    ```env
    NEXT_PUBLIC_INSFORGE_URL=your_project_url
    NEXT_PUBLIC_INSFORGE_ANON_KEY=your_anon_key
    ```

4.  **Run the development server:**
    ```bash
    npm run dev
    ```

5.  Open [http://localhost:3000](http://localhost:3000) to view the app.

## License

MIT
