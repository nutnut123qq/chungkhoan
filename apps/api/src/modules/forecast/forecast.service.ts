import { Injectable } from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { StockForecast } from "@modules/databases/mongodb/stock"
import { ChartService } from "../chart/chart.service"
import { IndicatorsService } from "../indicators/indicators.service"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { envConfig } from "@modules/env"

@Injectable()
export class ForecastService {
    private genAI: GoogleGenerativeAI | null = null

    constructor(
        @InjectModel(StockForecast.name, "stock")
        private forecastModel: Model<StockForecast>,
        private chartService: ChartService,
        private indicatorsService: IndicatorsService,
    ) {
        if (envConfig().gemini.apiKey) {
            this.genAI = new GoogleGenerativeAI(envConfig().gemini.apiKey)
        }
    }

    async getForecast(symbol: string) {
        let forecast = await this.forecastModel
            .findOne({ tickerSymbol: symbol.toUpperCase() })
            .sort({ generatedAt: -1 })
            .lean()

        if (!forecast && this.genAI) {
            forecast = await this.generateAndSave(symbol)
        }

        if (!forecast) {
            return {
                tickerSymbol: symbol,
                trend: "sideways",
                periodDays: 5,
                confidenceLevel: "Low",
                keyDrivers: ["Insufficient data"],
                generatedAt: new Date(),
            }
        }

        return forecast
    }

    async chatForecast(message: string) {
        const symbolMatch = message.match(/(?:for|about)\s+(\w+)|forecast\s+(\w+)|(\w+)\s+this week/i)
        const symbol = (symbolMatch?.[1] || symbolMatch?.[2] || symbolMatch?.[3] || "FPT").toUpperCase()

        const forecast = await this.getForecast(symbol)

        if (this.genAI) {
            try {
                const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
                const result = await model.generateContent(`
Based on this forecast, respond to the user conversationally:
Forecast: ${JSON.stringify(forecast)}
User: ${message}

Give a concise, helpful response with reasoning and confidence.
`)
                return {
                    symbol,
                    forecast,
                    response: result.response.text(),
                }
            } catch {
                return { symbol, forecast, response: `Forecast for ${symbol}: ${forecast.trend}, ${forecast.confidenceLevel} confidence.` }
            }
        }

        return {
            symbol,
            forecast,
            response: `${symbol} forecast: ${forecast.trend} over ${forecast.periodDays} days. Confidence: ${forecast.confidenceLevel}.`,
        }
    }

    private async generateAndSave(symbol: string) {
        if (!this.genAI) return null

        const [candles, indicators] = await Promise.all([
            this.chartService.getOHLCV(symbol, "1d"),
            this.indicatorsService.getIndicators(symbol).catch(() => null),
        ])

        const recentCloses = candles.slice(-30).map((c) => c.close).join(",")

        try {
            const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
            const result = await model.generateContent(`
Recent closes (last 30 days): ${recentCloses}
RSI/MACD trend: ${indicators?.trendAssessment || "N/A"}

Generate a short-term stock forecast. Return JSON only:
{"trend":"up|down|sideways","periodDays":5,"confidenceLevel":"High|Medium|Low","keyDrivers":["driver1","driver2"]}
`)
            const text = result.response.text()
            const json = text.replace(/```json?/g, "").replace(/```/g, "").trim()
            const parsed = JSON.parse(json)

            const forecast = await this.forecastModel.create({
                tickerSymbol: symbol,
                trend: parsed.trend || "sideways",
                periodDays: parsed.periodDays || 5,
                confidenceLevel: parsed.confidenceLevel || "Medium",
                keyDrivers: parsed.keyDrivers || [],
                generatedAt: new Date(),
            })
            return forecast.toObject()
        } catch {
            return null
        }
    }
}
