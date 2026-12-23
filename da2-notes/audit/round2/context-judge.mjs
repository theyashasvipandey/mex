import path from 'node:path'
import fs from 'node:fs'
import {ask} from './ask.mjs'
for(const {name,prompt} of JSON.parse(fs.readFileSync(path.join(import.meta.dirname,'contexts.json'))))
 ask(process.argv[2],'ctx-'+name,prompt)
