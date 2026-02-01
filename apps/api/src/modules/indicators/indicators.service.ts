import { Injectable } from "@nestjs/common"
import { ChartService } from "../chart/chart.service"

export interface IndicatorResult {
    ma?: { sma: number[]; period: number }
    rsi?: { value: number; period: number }
    macd?: {
        line: number[]
        signal: number[]
        histogram: number[]
    }
    trendAssessment: "Bullish" | "Bearish" | "Neutral"
}

@Injectable()
export class IndicatorsService {
    constructor(private chartService: ChartService) {}

    async getIndicators(symbol: string): Promise<IndicatorResult> {
        const candles = await this.chartService.getOHLCV(symbol, "1d")
        const closes = candles.map((c) => c.close)

        const ma = this.calcMA(closes, 20)
        const rsi = this.calcRSI(closes, 14)
        const macd = this.calcMACD(closes)

        const trend = this.assessTrend(ma, rsi, macd)

        return {
            ma: ma ? { sma: ma, period: 20 } : undefined,
            rsi: rsi !== null ? { value: rsi, period: 14 } : undefined,
            macd: macd ? { line: macd.line, signal: macd.signal, histogram: macd.histogram } : undefined,
            trendAssessment: trend,
        }
    }

    async getMA(symbol: string, period = 20) {
        const candles = await this.chartService.getOHLCV(symbol, "1d")
        const closes = candles.map((c) => c.close)
        const sma = this.calcMA(closes, period)
        return { sma: sma || [], period }
    }

    async getRSI(symbol: string, period = 14) {
        const candles = await this.chartService.getOHLCV(symbol, "1d")
        const closes = candles.map((c) => c.close)
        const rsi = this.calcRSI(closes, period)
        return { value: rsi, period }
    }

    async getMACD(symbol: string) {
        const candles = await this.chartService.getOHLCV(symbol, "1d")
        const closes = candles.map((c) => c.close)
        return this.calcMACD(closes)
    }

    private calcMA(closes: number[], period: number): number[] | null {
        if (closes.length < period) return null
        const result: number[] = []
        for (let i = period - 1; i < closes.length; i++) {
            const sum = closes.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0)
            result.push(sum / period)
        }
        return result
    }

    private calcRSI(closes: number[], period: number): number | null {
        if (closes.length < period + 1) return null
        let gains = 0
        let losses = 0
        for (let i = closes.length - period; i < closes.length - 1; i++) {
            const change = closes[i + 1] - closes[i]
            if (change > 0) gains += change
            else losses += Math.abs(change)
        }
        const avgGain = gains / period
        const avgLoss = losses / period
        if (avgLoss === 0) return 100
        const rs = avgGain / avgLoss
        return 100 - 100 / (1 + rs)
    }

    private calcMACD(closes: number[]) {
        const ema12 = this.ema(closes, 12)
        const ema26 = this.ema(closes, 26)
        if (!ema12 || !ema26 || ema12.length !== ema26.length) return null
        const macdLine = ema12.map((v, i) => v - ema26[i])
        const signalLine = this.ema(macdLine, 9)
        if (!signalLine) return null
        const histLen = Math.min(macdLine.length, signalLine.length)
        const histogram = macdLine.slice(-histLen).map((v, i) => v - signalLine[signalLine.length - histLen + i])
        return {
            line: macdLine.slice(-20),
            signal: signalLine.slice(-20),
            histogram: histogram.slice(-20),
        }
    }

    private ema(data: number[], period: number): number[] | null {
        if (data.length < period) return null
        const k = 2 / (period + 1)
        const result: number[] = []
        let ema = data.slice(0, period).reduce((a, b) => a + b, 0) / period
        result.push(ema)
        for (let i = period; i < data.length; i++) {
            ema = data[i] * k + ema * (1 - k)
            result.push(ema)
        }
        return result
    }

    private assessTrend(
        ma: number[] | null,
        rsi: number | null,
        macd: { histogram: number[] } | null,
    ): "Bullish" | "Bearish" | "Neutral" {
        let score = 0
        if (macd?.histogram?.length && macd.histogram[macd.histogram.length - 1] > 0) score++
        if (macd?.histogram?.length && macd.histogram[macd.histogram.length - 1] < 0) score--
        if (rsi !== null && rsi < 30) score++
        if (rsi !== null && rsi > 70) score--
        if (score > 0) return "Bullish"
        if (score < 0) return "Bearish"
        return "Neutral"
    }
}
