import {cpSync,copyFileSync} from 'node:fs'
cpSync('site','dist',{recursive:true})
const font = 'node_modules/@fontsource-variable/inter'
copyFileSync(font+'/files/inter-latin-wght-normal.woff2','dist/inter.woff2')
copyFileSync(font+'/LICENSE','dist/Inter-LICENSE.txt')
