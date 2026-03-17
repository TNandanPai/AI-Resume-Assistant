/**
 * Split text into roughly equal sized chunks based on character length.
 * In a production environment, you might use a more sophisticated token-based chunker
 * like LangChain's RecursiveCharacterTextSplitter for optimal LLM context windows.
 *
 * @param {string} text The resume or document text.
 * @param {number} maxChunkSize Maximum characters per chunk
 * @param {number} overlap Characters to overlap between chunks to retain context
 * @returns {string[]} Array of text chunks
 */
function chunkText(text, maxChunkSize = 1000, overlap = 200) {
  if (!text) return [];
  
  const chunks = [];
  let startIndex = 0;

  while (startIndex < text.length) {
    let endIndex = startIndex + maxChunkSize;
    
    // Adjust logic to try and break at newlines or spaces if possible,
    // though for simplicity we will just slice the text.
    if (endIndex < text.length) {
      // Find the last space within the chunk to not cut words
      const lastSpaceIndex = text.lastIndexOf(' ', endIndex);
      if (lastSpaceIndex > startIndex + overlap) {
        endIndex = lastSpaceIndex;
      }
    }

    chunks.push(text.slice(startIndex, endIndex).trim());
    startIndex = endIndex - overlap;
    
    // Safeguard to prevent infinite loops if overlap isn't moving pointer forward
    if (startIndex <= 0 || endIndex - overlap <= 0) break;
  }

  return chunks;
}

module.exports = {
  chunkText
};
