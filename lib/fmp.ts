import type {StockData} from '@/types';

interface FmpQuoteResponse {
    symbol?: string;
    name?: string;
    price?: number;
    change?: number;
    changesPercentage?: number;
    exchange?: string;
}
interface FmpProfileResponse {
  symbol?: string;
  companyName?: string;
  price?: number;
  currency?: string;
  exchange?: string;
  industry?: string;
  description?: string;
}

const FMP_BASE_URL = "https://financialmodelingprep.com/stable";
const apiKey = process.env.FMP_API_KEY;

export async function getStockDat(symbol: string): Promise<StockData> {
        if (!apiKey) {
            throw new Error("Missing FMP API Key");
        }
        const cleanSymbol = symbol.trim().toUpperCase();

        if (!cleanSymbol) {
            throw new Error("Please provide a valid stock symbol");
        }

        const quoteUrl = `${FMP_BASE_URL}/quote?symbol=${cleanSymbol}&apikey=${apiKey}`;
        const profileUrl = `${FMP_BASE_URL}/profile?symbol=${cleanSymbol}&apikey=${apiKey}`;

        const [quoteRes, profileRes] = await Promise.all([
                fetch(quoteUrl, { cache: "no-store"}),
                fetch(profileUrl, { cache: "no-store"})
        ]);

        if (!quoteRes.ok || !profileRes.ok) {
            throw new Error("Failed to fetch stock data");
        }
        
        const quoteData = (await quoteRes.json()) as FmpQuoteResponse[];
        const profileData = (await profileRes.json()) as FmpProfileResponse[];

        const quote = quoteData[0];
        const profile = profileData[0];
        
        if (!quote && !profile) {
            throw new Error(`Stock data not found for symbol: ${cleanSymbol}`);
        }
        return {
            symbol: quote?.symbol ?? profile?.symbol ?? cleanSymbol,
            name: quote?.name ?? profile?.companyName ?? "N/A",
            price: quote?.price ?? profile?.price ?? 0,
            change: quote?.change ?? 0,
            changePercent: quote?.changesPercentage ?? 0,
            companyName: profile?.companyName ?? "N/A",
            currency: profile?.currency ?? "N/A",
            exchange: quote?.exchange ?? profile?.exchange ?? "N/A",
            industry: profile?.industry ?? "N/A",
            description: profile?.description ?? "N/A"
        };
}
