import Groq from 'groq-sdk';
import { executeReadOnlySQL } from './supabase';

const groq = new Groq({ 
  apiKey: import.meta.env.VITE_GROQ_API_KEY,
  dangerouslyAllowBrowser: true 
});

const SCHEMA_PROMPT = `
You are a PostgreSQL expert. Convert the user's natural language into a valid read-only PostgreSQL query based on this exact schema:

CREATE TABLE transactions (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    vendor_name VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    amount NUMERIC(12, 2) NOT NULL,
    type VARCHAR(50) CHECK (type IN ('income', 'expense')) NOT NULL,
    category VARCHAR(100) NOT NULL,
    gst_tax_bracket VARCHAR(10) DEFAULT '0%',
    expense_type VARCHAR(50) DEFAULT 'Opex',
    description TEXT
);

CRITICAL RULES:
1. ONLY return the raw SQL query. Do not include markdown code blocks (\`\`\`sql) or any explanations.
2. The query MUST strictly be a SELECT statement. No mutations.
`;

export async function generateSQL(question: string, errorFeedback: string = ""): Promise<string> {
  let promptContent = question;
  if (errorFeedback) {
    promptContent = `The following query caused an error: ${errorFeedback}. Please rewrite the query to fix the Postgres syntax error based on the original request: ${question}`;
  }

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: SCHEMA_PROMPT },
        { role: "user", content: promptContent }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0,
    });
    
    let rawSql = completion.choices[0]?.message?.content || "";
    return rawSql.replace(/\`\`\`sql/g, '').replace(/\`\`\`/g, '').trim();
  } catch (error) {
    console.error("TEXT_TO_SQL_ERROR:", error);
    throw new Error("Failed to generate SQL query.");
  }
}

export async function executeChatQuery(question: string): Promise<{ sql: string, data: any }> {
  let sql = await generateSQL(question);
  try {
    const data = await executeReadOnlySQL(sql);
    return { sql, data };
  } catch (error: any) {
    console.error("SQL_EXEC_ERROR_TRYING_REWRITE:", error);
    // Single-pass error correction loop
    sql = await generateSQL(question, error.message || String(error));
    const data = await executeReadOnlySQL(sql);
    return { sql, data };
  }
}

export async function generateStrategicAdvice(envelopeString: string) {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are an expert fractional CFO. Given this numerical envelope summary, provide exactly 3 short, actionable, strategic insights for the SME owner. Format as a JSON array of strings under the key 'insights'." },
        { role: "user", content: envelopeString }
      ],
      model: "llama-3.3-70b-versatile",
      response_format: { type: "json_object" }
    });
    
    return JSON.parse(completion.choices[0]?.message?.content || "{}");
  } catch (error) {
    console.error("STRATEGY_ENGINE_ERROR:", error);
    throw new Error("Failed to generate strategic advice.");
  }
}

export async function summarizeDataResults(question: string, data: any) {
  try {
    const completion = await groq.chat.completions.create({
      messages: [
        { role: "system", content: "You are an AI financial analyst. Provide a brief, human-readable summary of the following data result answering the user's question." },
        { role: "user", content: `Question: ${question}\nData Result: ${JSON.stringify(data).substring(0, 2000)}` }
      ],
      model: "llama-3.3-70b-versatile",
    });
    return completion.choices[0]?.message?.content || "";
  } catch (error) {
    console.error("SUMMARIZE_ERROR:", error);
    return "Failed to summarize results.";
  }
}
