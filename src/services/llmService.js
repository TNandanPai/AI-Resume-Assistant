const { gemini } = require('../config/env');
const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
if (gemini.apiKey) {
  genAI = new GoogleGenerativeAI(gemini.apiKey);
}

/**
 * Generate an answer to a query based on retrieved context.
 * 
 * @param {string} query The user's question
 * @param {Array<string>} contextChunks The relevant chunks retrieved from Endee
 * @returns {string} The LLM generated answer
 */
async function generateAnswer(query, contextChunks) {
  const systemPrompt = `You are a helpful and professional Resume Assistant AI. 
  Answer the user's question based strictly on the provided context.
  If the answer cannot be found in the context, say "I don't have enough information in the resume to answer that." 
  Do not invent or hallucinate information.
  Here is the context extracted from the resume:\n\n${contextChunks.join('\n\n---\n\n')}`;

  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        systemInstruction: systemPrompt
      });
      const result = await model.generateContent(query);
      return result.response.text();
    } catch (error) {
      console.error('Error generating Gemini response, falling back to mock.', error);
      return generateMockAnswer(query, contextChunks);
    }
  } else {
    // Return a mock answer
    return generateMockAnswer(query, contextChunks);
  }
}

/**
 * Simulates an LLM response based on context when Gemini API key is missing.
 * 
 * @param {string} query 
 * @param {Array<string>} contextChunks 
 * @returns {string}
 */
function generateMockAnswer(query, contextChunks) {
  return `[MOCK RESPONSE - Gemini API Key missing]\n\nBased on the query: "${query}", here is what I found in the resume snippet:\n\n"${contextChunks[0] || 'No context found.'}"\n\n(In a real deployment with an LLM, this would be a synthesized natural language answer answering your question).`;
}

module.exports = {
  generateAnswer
};
