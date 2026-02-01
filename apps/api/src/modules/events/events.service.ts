import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import { CorporateEvent } from "@modules/databases/mongodb/stock"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { envConfig } from "@modules/env"

@Injectable()
export class EventsService {
    private genAI: GoogleGenerativeAI | null = null

    constructor(
        @InjectModel(CorporateEvent.name, "stock")
        private eventModel: Model<CorporateEvent>,
    ) {
        if (envConfig().gemini.apiKey) {
            this.genAI = new GoogleGenerativeAI(envConfig().gemini.apiKey)
        }
    }

    async getEvents(symbol?: string, limit = 50) {
        const query = symbol ? { tickerSymbol: symbol.toUpperCase() } : {}
        return this.eventModel
            .find(query)
            .sort({ date: 1 })
            .limit(limit)
            .lean()
    }

    async analyze(id: string) {
        const event = await this.eventModel.findById(id)
        if (!event) throw new NotFoundException("Event not found")

        if (event.impactAssessment) {
            return { impactAssessment: event.impactAssessment }
        }

        if (!this.genAI) {
            return { impactAssessment: "Review recommended." }
        }

        try {
            const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
            const result = await model.generateContent(`
Analyze this corporate event's potential market impact in 1-2 sentences.
Event: ${event.eventType} for ${event.tickerSymbol} on ${event.date}
Description: ${event.description || "N/A"}
`)
            const assessment = result.response.text()
            event.impactAssessment = assessment
            await event.save()
            return { impactAssessment: assessment }
        } catch {
            return { impactAssessment: "Review recommended." }
        }
    }
}
