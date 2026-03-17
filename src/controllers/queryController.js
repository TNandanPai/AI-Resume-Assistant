const { generateEmbedding } = require('../services/embeddingService');
const { searchSimilar } = require('../services/endeeService');
const { generateAnswer } = require('../services/llmService');

/**
 * Handles the POST /api/query request.
 * Expects { query: string } in the body.
 */
exports.askQuestion = async (req, res, next) => {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string') {
      return res.status(400).json({ error: 'Valid "query" field is required in the request body.' });
    }

    // 1. Generate embedding for the user's question
    const queryEmbedding = await generateEmbedding(query);

    // 2. Search Endee for the top 3 most relevant chunks
    const searchResults = await searchSimilar(queryEmbedding, 3);
    
    if (!searchResults || searchResults.length === 0) {
      return res.status(200).json({
        answer: "I couldn't find any relevant information in the uploaded resume to answer your question.",
        contextUsed: []
      });
    }

    // Extract the text payload from the Endee search results
    // Open-source Endee returns an array of arrays representing: [score, id, meta_buffer, filter_buffer, norm, vector_array]
    const contextChunks = searchResults.map(result => {
      try {
        // Elements are at: 0: score, 1: id, 2: meta Buffer
        const metaObj = result[2];
        let payloadJson = "";
        
        if (metaObj && metaObj.data) {
           // It's an object like { type: 'Buffer', data: [ ...bytes... ] }
           payloadJson = Buffer.from(metaObj.data).toString('utf8');
        } else if (Buffer.isBuffer(metaObj)) {
           payloadJson = metaObj.toString('utf8');
        }

        if (payloadJson) {
           const payload = JSON.parse(payloadJson);
           return payload.text || "";
        }
        return "";
      } catch (e) {
        return "";
      }
    }).filter(text => text !== "");

    // 3. Generate natural language answer using LLM
    const answer = await generateAnswer(query, contextChunks);

    return res.status(200).json({
      answer: answer,
      // Returning context used can be helpful for debugging or UI transparency
      contextUsed: contextChunks
    });

  } catch (error) {
    next(error);
  }
};
