const { getDefaultConfig } = require('expo/metro-config');

// Enable CSS support for NativeWind and Expo Router.
const config = getDefaultConfig(__dirname, {
  isCSSEnabled: true,
});

module.exports = config;
