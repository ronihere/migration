import GeminiService from "./GeminiService";


class Utils {
    static cleanTextForEmbedding(text: string, chunkSize : number) {
        // Convert the text to lowercase to ensure consistency.
        let cleanedText = text.toLowerCase();
      
        // Remove punctuation and special characters. This regex keeps only letters, numbers, and spaces.
        cleanedText = cleanedText.replace(/[^a-z0-9\s]/g, '');
      
        // Remove multiple spaces and trim leading/trailing whitespace.
        return cleanedText.replace(/\s+/g, ' ').trim();
      }
    static async extractPdfText(signedUrl : string) {
      if (!signedUrl) {
        console.error("No PDF URL provided.");
        return "";
      }
    
      try {
        // Step 1: Fetch the PDF data from the signed URL
        console.log("Fetching PDF from URL...");
        const response = await fetch(signedUrl);
        if (!response.ok) {
          console.error(`Failed to download file: HTTP status ${response.status}`);
          return "";
        }
        const pdfBuffer = await response.arrayBuffer();
        const base64Data = Buffer.from(pdfBuffer).toString("base64");
        const pdfBlob = {
          inlineData: {
            data: base64Data,
            mimeType: 'application/pdf',
          },
        };
        console.log("Calling Gemini API to extract text...");
        const result = await GeminiService.generateContent("Extract all the text content from the candidates resume please.", pdfBlob);
        const geminiResponse = result.response;
        const extractedText = geminiResponse.text();
        return Utils.cleanTextForEmbedding(extractedText.trim(), 2000);
    
      } catch (e) {
        console.error(`Error extracting text from PDF: ${e}`);
        return "";
      }
    }


    
}
export default Utils