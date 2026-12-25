// Run with Node.js from the source folder to regenerate the offline portfolio.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
const mime = {svg:'image/svg+xml',pdf:'application/pdf',woff2:'font/woff2',png:'image/png',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',avif:'image/avif'};
const scripts = [];
let speedInsightsScripts = '';
const html = read('index.html')
  .replace(/  <link rel="preload".*\n/,'')
  .replace(/<link rel="stylesheet" href="(.*?)">/g,(_,file)=>'<style>'+read(file)+'</style>')
  .replace(/  <script>\n    window\.si = .*?\n  <\/script>\n/s, match => {
    // Preserve Speed Insights initialization script
    speedInsightsScripts += match;
    return '';
  })
  .replace(/  <script defer src="(.*?)"><\/script>\n/g,(_,file)=>{
    // Skip Vercel Speed Insights script (external resource)
    if (file.includes('/_vercel/')) {
      speedInsightsScripts += _;
      return '';
    }
    scripts.push('<script>\n'+read(file)+'</script>');
    return '';
  })
  .replace('</body>',()=>speedInsightsScripts+scripts.join('\n')+'\n<!--\n'+
    ['OFL.txt','Space-OFL.txt','Instrument-OFL.txt'].map(file=>read('assets/'+file)).join('\n')+'\n-->\n</body>')
  .replace(/assets\/[a-z0-9._-]+\.(svg|woff2|pdf|png|webp|jpe?g|avif)/gi,(file,ext)=>{
    const data = fs.readFileSync(path.join(__dirname,file)).toString('base64');
    return 'data:'+mime[ext.toLowerCase()]+';base64,'+data;
  });
fs.writeFileSync(path.resolve(process.argv[2]||'Akshay-Portfolio.html'),html);
