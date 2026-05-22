module.exports = {
  info(message, extra) {
    console.log('[INFO]', new Date().toISOString(), message, extra || '');
  },
  error(message, extra) {
    console.log('[ERROR]', new Date().toISOString(), message, extra || '');
  }
};