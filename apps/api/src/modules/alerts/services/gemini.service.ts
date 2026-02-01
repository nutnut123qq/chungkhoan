import { Injectable } from "@nestjs/common"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { envConfig } from "@modules/env"

export interface ParsedAlertIntent {
    type: "price" | "volume" | "sentiment" | "volatility"
    tickerSymbol: string
    conditions: Record<string, unknown>
}

@Injectable()
export class GeminiService {
    private genAI: GoogleGenerativeAI | null = null

    constructor() {
        const apiKey = envConfig().gemini.apiKey
        if (apiKey) this.genAI = new GoogleGenerativeAI(apiKey)
    }

    async parseAlertFromNLP(userMessage: string): Promise<ParsedAlertIntent | null> {
        if (!this.genAI) {
            return this.fallbackParse(userMessage)
        }

        try {
            const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
            const result = await model.generateContent(`
Parse this alert request into JSON. Return ONLY valid JSON, no markdown.
Example: "Alert me when FPT drops 5% this week" -> {"type":"price","tickerSymbol":"FPT","conditions":{"changePercent":-5,"period":"week"}}
Example: "Notify when VCB volume spikes" -> {"type":"volume","tickerSymbol":"VCB","conditions":{"spike":true}}
User: ${userMessage}
`)
            const text = result.response.text()
            const json = text.replace(/```json?/g, "").replace(/```/g, "").trim()
            return JSON.parse(json) as ParsedAlertIntent
        } catch {
            return this.fallbackParse(userMessage)
        }
    }

    private fallbackParse(message: string): ParsedAlertIntent | null {
        const match = message.match(/(?:alert|notify|when)\s+(\w+)\s+(?:drops?|falls?|goes down|increases?|rises?|spikes?)/i)
        const symbol = match?.[1]?.toUpperCase() || "FPT"
        return {
            type: "price",
            tickerSymbol: symbol,
            conditions: { changePercent: -5, period: "week" },
        }
    }
}
