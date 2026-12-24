import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import viteCompression from 'vite-plugin-compression';
import path from 'path';

export default defineConfig(({ command, mode }) => {
  const isProduction = command === 'build' || mode === 'production';
  const shouldCompressAssets = isProduction && process.platform !== 'win32';
  const compressibleAssetPattern = /\.(js|mjs|css|html|svg|json|xml|txt|webmanifest)$/i;
  const assetBase = process.env.VITE_ASSET_BASE || (command === 'serve' ? '/' : '/wp-content/themes/zentheme/dist/');

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Gzip compression (suportado pelo servidor Hostinger)
      shouldCompressAssets && viteCompression({
        algorithm: 'gzip',
        ext: '.gz',
        threshold: 1024, // Só comprime arquivos > 1KB
        deleteOriginFile: false,
        verbose: false,
        filter: compressibleAssetPattern,
      }),
      // Brotli compression (melhor taxa para Cloudflare/CDN)
      shouldCompressAssets && viteCompression({
        algorithm: 'brotliCompress',
        ext: '.br',
        threshold: 1024,
        deleteOriginFile: false,
        verbose: false,
        filter: compressibleAssetPattern,
      }),
    ].filter(Boolean),

    publicDir: 'public',

    // 🚀 BASE PATH: Importante para o Headless WordPress
    // Em produção, os assets ficam na pasta do tema.
    // No dev local (npm run dev), usamos '/' para o Preview funcionar sem subpastas.
    base: assetBase,

    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },

    // framer-motion and lucide-react have many sub-modules that can stall the
    // Vite pre-bundler in memory-constrained environments (containers, CI).
    // They are already split into their own vendor chunks at build time so
    // excluding them from optimizeDeps is safe and consistent.
    optimizeDeps: {
      exclude: ['framer-motion', 'lucide-react'],
    },

    build: {
      manifest: true,
      outDir: 'dist',
      emptyOutDir: true,
      target: 'es2020',
      // Vite 8 uses OXC (Rolldown) by default — faster than terser/esbuild, no extra deps needed
      sourcemap: false,

      rollupOptions: {
        output: {
          assetFileNames: 'assets/[name]-[hash].[ext]',
          chunkFileNames: 'assets/[name]-[hash].js',
          entryFileNames: 'assets/[name]-[hash].js',
          // Só agrupa o que toda página usa, casando o nome exato do pacote.
          // O resto fica a cargo do Rolldown, que mantém cada dependência junto
          // das rotas lazy que a importam. Um grupo "vendor" genérico, ou casar
          // por substring ('react'), puxaria essas libs para o carregamento inicial.
          manualChunks(id) {
            const pkg = id.match(/.*node_modules[\\/]((?:@[^\\/]+[\\/])?[^\\/]+)/)?.[1]?.replaceAll('\\', '/');
            if (!pkg) return;
            if (['react', 'react-dom', 'react-router', 'react-router-dom', 'scheduler'].includes(pkg)) return 'vendor-react';
            if (pkg === 'i18next' || pkg === 'react-i18next') return 'vendor-i18n';
            if (pkg === '@tanstack/react-query' || pkg === '@tanstack/query-core') return 'vendor-query';
          },
        },
      },
    },
  };
});
