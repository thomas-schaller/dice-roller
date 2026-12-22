module.exports = {
  '/api/**': { target: process.env.DICE_BACKEND_URL ?? 'http://127.0.0.1:8080', secure: false },
};
