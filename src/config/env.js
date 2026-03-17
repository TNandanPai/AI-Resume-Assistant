require('dotenv').config();

module.exports = {
  port: process.env.PORT || 3000,
  endee: {
    url: process.env.ENDEE_URL || 'http://localhost:8081',
    authToken: process.env.ENDEE_AUTH_TOKEN || ''
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY || ''
  }
};
