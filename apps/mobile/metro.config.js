// ──────────────────────────────────────────────────────────────
// metro.config.js
// Enables Metro to resolve packages from the monorepo root and
// the shared workspace package. Without this, Metro can't find
// @commerce/shared or hoisted node_modules.
// ──────────────────────────────────────────────────────────────

const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;

// Required for Expo Router web bundling in monorepo setups
process.env.EXPO_ROUTER_APP_ROOT = path.resolve(projectRoot, "app");
const monorepoRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// 1. Watch all files in the monorepo (so shared package changes trigger reload)
config.watchFolders = [monorepoRoot];

// 2. Tell Metro where to find node_modules (project-level first, then root)
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

// 3. Force react and react-native to always resolve to the app-local copies.
//    In a monorepo, npm hoists react@19.2.x (from apps/web) to root while
//    apps/mobile needs react@19.1.x. When root packages (expo-router, etc.)
//    import 'react' they find root/react@19.2.x; the RN renderer uses
//    apps/mobile/react@19.1.x — two instances → "Invalid hook call" crash.
//    extraNodeModules only adds new entries; resolveRequest intercepts ALL
//    resolution and guarantees one canonical copy.
const mobileReact = path.resolve(projectRoot, "node_modules/react");
const mobileReactNative = path.resolve(projectRoot, "node_modules/react-native");

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "react" || moduleName.startsWith("react/")) {
    const filePath = require.resolve(moduleName, { paths: [mobileReact + "/.."] });
    return { filePath, type: "sourceFile" };
  }
  if (moduleName === "react-native" || moduleName.startsWith("react-native/")) {
    const filePath = require.resolve(moduleName, { paths: [mobileReactNative + "/.."] });
    return { filePath, type: "sourceFile" };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
