import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` makes a normal build. `SINGLE=1 npm run build` inlines
// everything into one HTML file that opens without a server.
export default defineConfig({
  plugins: [react(), process.env.SINGLE && viteSingleFile()],
});
