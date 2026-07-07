import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

export async function extractReceiptData(imageBase64: string, mimeType: string) {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    
    const prompt = `
      Analyze this document (receipt/invoice). Extract the following information and return it STRICTLY as a JSON object matching this exact schema:
      {
        "vendor_name": "string",
        "date": "YYYY-MM-DD",
        "total_amount": "number",
        "type": "expense | income",
        "category": "string",
        "gst_tax_bracket": "0% | 5% | 12% | 18% | 28%",
        "expense_type": "Opex | Capex | N/A",
        "description": "string"
      }
      
      RULES:
      - If a value cannot be found, set it to null or a default text block. Never fabricate data.
      - "type" MUST be "income" (if invoice sent to customer) or "expense" (if bill from vendor).
      - Return ONLY valid JSON without markdown wrapping.
    `;

    const documentPart = {
      inlineData: {
        data: imageBase64,
        mimeType
      },
    };

    const result = await model.generateContent([prompt, documentPart]);
    const text = result.response.text();
    
    // clean up any potential markdown
    const cleanedText = text.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("INGEST_ERROR:", error);
    throw new Error("Invalid JSON response from AI or extraction failed");
  }
}
