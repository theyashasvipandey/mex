import fs from 'node:fs'
import path from 'node:path'
import {ask} from './ask.mjs'
const {tasks}=JSON.parse(fs.readFileSync(path.join(import.meta.dirname,'matched.json')))
for(const {key,prompt} of tasks)ask(process.argv[2],key,prompt)
