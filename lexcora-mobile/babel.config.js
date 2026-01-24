module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      // تأكد من عدم وجود plugins متعارضة هنا
    ],
  };
};
