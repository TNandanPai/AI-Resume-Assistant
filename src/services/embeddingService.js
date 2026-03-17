const { gemini } = require('../config/env');
const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
if (gemini.apiKey) {
  genAI = new GoogleGenerativeAI(gemini.apiKey);
}

/**
 * Generates an embedding for a given text using Gemini or a Mock.
 * @param {string} text Text to embed
 * @returns {number[]} 3072-dimensional array
 */
async function generateEmbedding(text) {
  if (genAI) {
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-embedding-001" });
      const result = await model.embedContent(text);
      return result.embedding.values;
    } catch (error) {
      console.error('Error generating Gemini embedding, falling back to mock.', error);
      return generateMockEmbedding();
    }
  } else {
    // Return a mock embedding
    return generateMockEmbedding();
  }
}

/**
 * Simulates a 3072-dimensional embedding using deterministic randomness.
 * @returns {number[]} Mock embedding
 */
function generateMockEmbedding() {
  const dim = 3072;
  const arr = new Array(dim);
  for (let i = 0; i < dim; i++) {
    // Generate pseudo random values based on index
    arr[i] = (Math.sin(i) * 0.5) + (Math.cos(i * 1.5) * 0.5); 
  }
  // Normalize vector
  const norm = Math.sqrt(arr.reduce((acc, val) => acc + val * val, 0));
  return arr.map(v => v / norm);
}

module.exports = {
  generateEmbedding
};
