import {cpSync,copyFileSync,writeFileSync,readFileSync,rmSync} from 'node:fs'
rmSync('dist',{recursive:true,force:true})
cpSync('site','dist',{recursive:true})
const font='node_modules/@fontsource-variable/inter'
copyFileSync(font+'/files/inter-latin-wght-normal.woff2','dist/inter.woff2')
copyFileSync(font+'/LICENSE','dist/Inter-LICENSE.txt')
writeFileSync('dist/tailwind.css',readFileSync('utilities.css','utf8')+readFileSync('site/tailwind.css','utf8'))
writeFileSync('dist/version.json',JSON.stringify({commit:process.env.GITHUB_SHA || 'local'}))
