import { GoogleGenAI } from "@google/genai";
import { GenerativeModel, GoogleGenerativeAI } from "@google/generative-ai";
const GEMINI_API_KEY = "AIzaSyCegv-bGz7_14WWQf-BASFTVubwhzGGXDk"; // Replace with your actual API Key

class GeminiService {
    model: GenerativeModel
    genAI: GoogleGenAI
    constructor() {
        
        this.genAI = new GoogleGenAI({
            apiKey: GEMINI_API_KEY
        });
        this.model = new GoogleGenerativeAI(GEMINI_API_KEY).getGenerativeModel({ model: 'gemini-2.0-flash' });
    }
    async generateContent(prompt: string , data: any){
        return this.model.generateContent([prompt, data])
    }
    async generateEmbedding(chunks : string){
        // console.log({chunks})
        const response = await this.genAI.models.embedContent({
            model: 'gemini-embedding-001',
            contents: chunks,
            config:{
                outputDimensionality: 768
            }
        })
        return response.embeddings?.[0]?.values
    }
}

export default new GeminiService()