const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Habilitar archivos .mjs utilizados por Lucide
if (!config.resolver.sourceExts.includes("mjs")) {
  config.resolver.sourceExts.push("mjs");
}

module.exports = config;
