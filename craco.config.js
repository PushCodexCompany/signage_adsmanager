// craco.config.js
// Tailwind/PostCSS is handled natively by react-scripts 5 (tailwind.config.js is auto-detected).
module.exports = {
  // Dev only: forward Node API calls through localhost to avoid CORS.
  // Used when REACT_APP_NODEAPI_ADSMANAGER=/adsmanager/nodeapi (.env.development.local)
  devServer: {
    proxy: {
      "/adsmanager/nodeapi": {
        target: "https://cds.push-signage.com",
        changeOrigin: true,
      },
    },
  },
  webpack: {
    configure: (webpackConfig) => {
      // Allow ESM packages (MUI, react-chartjs-2) to import 'react/jsx-runtime' without extension
      webpackConfig.module.rules.push({
        test: /\.m?js$/,
        resolve: { fullySpecified: false },
      });
      return webpackConfig;
    },
  },
};
