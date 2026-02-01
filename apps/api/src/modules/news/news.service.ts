import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { News } from "@modules/databases/mongodb/stock"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { envConfig } from "@modules/env"

@Injectable()
export class NewsService {
    private genAI: GoogleGenerativeAI | null = null

    constructor(
        @InjectModel(News.name, "stock")
        private newsModel: Model<News>,
    ) {
        if (envConfig().gemini.apiKey) {
            this.genAI = new GoogleGenerativeAI(envConfig().gemini.apiKey)
        }
    }

    async getNews(symbol?: string, from?: string, to?: string, limit = 50) {
        const query: Record<string, unknown> = {}
        if (symbol) query.tickerSymbols = { $in: [symbol.toUpperCase()] }
        if (from || to) {
            query.publishedAt = {}
            if (from) (query.publishedAt as Record<string, Date>).$gte = new Date(from)
            if (to) (query.publishedAt as Record<string, Date>).$lte = new Date(to)
        }
        return this.newsModel
            .find(query)
            .sort({ publishedAt: -1 })
            .limit(limit)
            .lean()
    }

    async summarize(id: string) {
        const news = await this.newsModel.findById(id)
        if (!news) throw new NotFoundException("News not found")

        if (news.summary && news.impactAssessment) {
            return { summary: news.summary, impactAssessment: news.impactAssessment }
        }

        if (!this.genAI) {
            return {
                summary: news.content.substring(0, 200) + "...",
                impactAssessment: "neutral",
            }
        }

        try {
            const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
            const result = await model.generateContent(`
Summarize this news in 2-3 sentences. Then assess market impact: positive, negative, or neutral.
News: ${news.title}
${news.content}

Respond in JSON: {"summary":"...","impactAssessment":"positive|negative|neutral"}
`)
            const text = result.response.text()
            const json = text.replace(/```json?/g, "").replace(/```/g, "").trim()
            const parsed = JSON.parse(json) as { summary: string; impactAssessment: string }

            news.summary = parsed.summary
            news.impactAssessment = parsed.impactAssessment as "positive" | "negative" | "neutral"
            await news.save()

            return parsed
        } catch {
            return {
                summary: news.content.substring(0, 200) + "...",
                impactAssessment: "neutral",
            }
        }
    }
}
