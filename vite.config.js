import { defineConfig } from 'vite';
export default defineConfig({
  base:'./',
  plugins:[{
    name:'remove-live-server-import-map',
    apply:'build',
    transformIndexHtml:{order:'pre',handler(html){
      // Vite bundles these dependencies for deployment. The source-only map is
      // needed by VS Code Live Server, which serves ES modules without bundling.
      return html.replace(/<script type="importmap" id="local-three-imports">[\s\S]*?<\/script>/,'');
    }}
  }],
  build:{chunkSizeWarningLimit:650}
});
