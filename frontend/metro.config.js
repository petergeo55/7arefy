// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Limit parallel workers to prevent out-of-memory crashes during bundling.
// Metro defaults to CPU count (often 8+), which exhausts RAM on large projects.
config.maxWorkers = 2;

// Enable CSS support for web
config.resolver.sourceExts = process.env.RN_SRC_EXT
  ? [...process.env.RN_SRC_EXT.split(',').concat(config.resolver.sourceExts)]
  : config.resolver.sourceExts;

// Stub out packages that are not compatible with the web platform
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web') {
    // react-native-maps has no web support — return an empty stub
    if (moduleName === 'react-native-maps') {
      return {
        filePath: require.resolve('./src/utils/web-stubs/MapStub.js'),
        type: 'sourceFile',
      };
    }
    // react-native-skeleton-placeholder has no web support
    if (moduleName === 'react-native-skeleton-placeholder') {
      return {
        filePath: require.resolve('./src/utils/web-stubs/SkeletonStub.js'),
        type: 'sourceFile',
      };
    }
  }
  // Fall back to default resolution
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
