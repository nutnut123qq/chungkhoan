import {
    Injectable,
    NotFoundException,
    ForbiddenException,
} from "@nestjs/common"
import { InjectModel } from "@nestjs/mongoose"
import { Model } from "mongoose"
import {
    FinancialReport,
    AnalysisReport,
    ReportQASession,
} from "@modules/databases/mongodb/stock"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { envConfig } from "@modules/env"

@Injectable()
export class ReportsService {
    private genAI: GoogleGenerativeAI | null = null

    constructor(
        @InjectModel(FinancialReport.name, "stock")
        private financialReportModel: Model<FinancialReport>,
        @InjectModel(AnalysisReport.name, "stock")
        private analysisReportModel: Model<AnalysisReport>,
        @InjectModel(ReportQASession.name, "stock")
        private qaSessionModel: Model<ReportQASession>,
    ) {
        if (envConfig().gemini.apiKey) {
            this.genAI = new GoogleGenerativeAI(envConfig().gemini.apiKey)
        }
    }

    async getFinancialBySymbol(symbol: string) {
        return this.financialReportModel
            .find({ tickerSymbol: symbol.toUpperCase() })
            .sort({ period: -1 })
            .lean()
    }

    async getAnalysisReports(symbol?: string, limit = 20) {
        const query = symbol ? { tickerSymbol: symbol.toUpperCase() } : {}
        return this.analysisReportModel
            .find(query)
            .sort({ publishedAt: -1 })
            .limit(limit)
            .lean()
    }

    async getAnalysisReportById(id: string) {
        const report = await this.analysisReportModel.findById(id).lean()
        if (!report) throw new NotFoundException("Report not found")
        return report
    }

    async askReportQuestion(
        userId: string,
        reportId: string,
        question: string,
    ) {
        const report = await this.analysisReportModel.findById(reportId).lean()
        if (!report) throw new NotFoundException("Report not found")

        let session = await this.qaSessionModel.findOne({
            reportId,
            userId,
        })

        if (!session) {
            session = await this.qaSessionModel.create({
                reportId,
                userId,
                messages: [],
            })
        }

        session.messages.push({ role: "user", content: question })

        let answer = "AI is not configured. Add GEMINI_API_KEY to enable Q&A."
        if (this.genAI) {
            try {
                const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
                const result = await model.generateContent(`
Report: ${report.title}
Content: ${report.content.substring(0, 8000)}
Firm: ${report.firmName}
Ticker: ${report.tickerSymbol}

Answer this question about the report. Cite sources. Be concise.
Question: ${question}
`)
                answer = result.response.text()
            } catch (e) {
                answer = `Error: ${(e as Error).message}`
            }
        }

        session.messages.push({ role: "assistant", content: answer })
        await session.save()

        return { answer }
    }
}
