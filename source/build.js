// joins the modules into one offline file. Usage: node build.js
const fs=require('fs'),p=require('path'),d=p.join(__dirname,'src'),rd=f=>fs.readFileSync(p.join(d,f),'utf8');const js="'use strict';\n"+['sim.js','field.js','shaders.js','gl.js','flat.js','audio.js','app.js'].map(rd).join('\n');
if(js.includes('</script'))throw Error('script close in bundle');const out=rd('index.html').replace('/*__BUNDLE__*/',()=>js);for(const x of[/https?:\/\//,/\bfetch\(/,/XMLHttpRequest/,/@import/])if(x.test(out))throw Error('external reference '+x);
const f=p.join(__dirname,'..','Starsilk_The_Tension_of_the_All.html');fs.writeFileSync(f,out);console.log(f,Buffer.byteLength(out),require('crypto').createHash('sha256').update(out).digest('hex'))
