const axios = require('axios');
const msgpack = require('msgpack-lite');
const { endee } = require('../config/env');

const ENDEE_URL = endee.url;
const HEADERS = endee.authToken ? { 'Authorization': endee.authToken } : {};
const INDEX_NAME = 'resume_index';

/**
 * Ensures the 'resume_index' exists in Endee.
 * If not, creates it. We'll use 1536 dimensions (matching OpenAI's text-embedding-ada-002 or text-embedding-3-small).
 */
async function initializeEndee() {
  try {
    // Check if index exists
    const listRes = await axios.get(`${ENDEE_URL}/api/v1/index/list`, { headers: HEADERS });
    const indexes = listRes.data.indexes || [];
    const indexExists = indexes.some(idx => idx.name === INDEX_NAME);
    
    if (!indexExists) {
      console.log(`Index '${INDEX_NAME}' not found. Creating it...`);
      await axios.post(`${ENDEE_URL}/api/v1/index/create`, {
        index_name: INDEX_NAME,
        dim: 3072,
        space_type: 'cosine' // typically best for text embeddings
      }, { headers: HEADERS });
      console.log(`Index '${INDEX_NAME}' created successfully.`);
    } else {
      console.log(`Index '${INDEX_NAME}' already exists.`);
    }
  } catch (error) {
    console.error('Error initializing Endee index:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Stores an array of vectors (chunks + embeddings) into Endee.
 * 
 * @param {Array<{id: string, vector: number[], payload: Object}>} vectors 
 */
async function insertVectors(vectors) {
  try {
    // Endee open-source bulk insert expects an array of objects directly in the POST body to /vector/insert
    // Each object should have: id (string/number), vector (array of floats), meta (string)
    const payload = vectors.map(v => ({
        id: v.id,
        vector: v.vector,
        meta: JSON.stringify(v.payload) // Storing payload as a stringified JSON in the 'meta' field
    }));

    await axios.post(`${ENDEE_URL}/api/v1/index/${INDEX_NAME}/vector/insert`, payload, { headers: HEADERS });
    console.log(`Successfully inserted ${vectors.length} vectors into Endee.`);
  } catch (error) {
    console.error('Error inserting vectors into Endee:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Searches for the most similar vectors to the query embedding.
 * 
 * @param {number[]} queryVector 
 * @param {number} topK 
 * @returns {Array<{id: string, score: number, payload: Object}>}
 */
async function searchSimilar(queryVector, topK = 3) {
  try {
    const payload = {
      vector: queryVector,
      k: topK
    };
    
    // Note: The open-source Endee `/search` endpoint returns MsgPack by default.
    const searchHeaders = { ...HEADERS, 'Accept': 'application/msgpack' };
    
    const response = await axios.post(`${ENDEE_URL}/api/v1/index/${INDEX_NAME}/search`, payload, { 
        headers: searchHeaders,
        responseType: 'arraybuffer' // force arraybuffer because Endee returns application/msgpack
    });

    // Decode the msgpack response
    const decoded = msgpack.decode(new Uint8Array(response.data));
    
    // The decoded msgpack has a structure like { results: [ { point: { id, payload, vector }, score }, ... ] }
    // Or just a direct array of results. We'll map it safely.
    let resultsList = [];
    if (decoded && Array.isArray(decoded)) {
        resultsList = decoded;
    } else if (decoded && decoded.results && Array.isArray(decoded.results)) {
        resultsList = decoded.results;
    }
    
    return resultsList;
  } catch (error) {
    console.error('Error searching Endee:', error.response?.data || error.message);
    throw error;
  }
}

module.exports = {
  initializeEndee,
  insertVectors,
  searchSimilar
};
