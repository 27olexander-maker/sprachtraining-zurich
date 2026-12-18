/* Sprachtraining Zürich · public frontend config. NOT a secret: the Apps Script /exec URL is public by design.
   Set ENDPOINT after deploying the Web App (DEPLOY.md, step 5). Never put tokens or sheet IDs here. */
window.ST_CONFIG = {
  ENDPOINT: 'https://script.google.com/macros/s/AKfycbzOTsh7I78Vg3ffQf0jK3VFZQTXtcpg8Su8UYk1FCHfexdrdwk9G2b3Av_aDuyMNvZC/exec',            // e.g. https://script.google.com/macros/s/AKfy.../exec
  TIMEOUT_MS: 20000,
  RETRIES: 1               // automatic retry of a network failure with the same request_id
};
