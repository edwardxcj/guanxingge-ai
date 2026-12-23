import {build} from 'esbuild'
await build({
 entryPoints:['src/orrery.mjs'], bundle:true,format:'iife',
 target:'es2021',legalComments:'inline',minify:true,
 banner:{js:"if (typeof document!=='undefined' && document.createElement && typeof window!=='undefined') {"},
 footer:{js:'}'},outfile:'dist/orrery.js'
})
