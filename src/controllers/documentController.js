const { chunkText } = require('../utils/chunking');
const { generateEmbedding } = require('../services/embeddingService');
const { initializeEndee, insertVectors } = require('../services/endeeService');

/**
 * Handles the POST /api/upload request.
 * Expects { text: string } in the body.
 */
exports.uploadResume = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: 'Valid "text" field is required in the request body.' });
    }

    // 1. Initialize Endee (ensure index exists)
    await initializeEndee();

    // 2. Split text into chunks
    const chunks = chunkText(text, 500, 100);
    console.log(`Split resume into ${chunks.length} chunks.`);

    // 3. Generate embeddings and prepare vectors for Endee
    const vectors = [];
    for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        // Generate embedding (calls OpenAI or mock)
        const embedding = await generateEmbedding(chunk);
        
        // Prepare Point object for Endee VectorDB
        vectors.push({
            id: `chunk_${Date.now()}_${i}`,
            vector: embedding,
            payload: {
                source: 'resume',
                text: chunk
            }
        });
    }

    // 4. Store in Endee
    await insertVectors(vectors);

    return res.status(200).json({
      message: 'Resume processed and stored successfully!',
      chunksProcessed: chunks.length
    });

  } catch (error) {
    next(error);
  }
};
