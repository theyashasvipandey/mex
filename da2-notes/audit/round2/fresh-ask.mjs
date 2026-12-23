import path from 'node:path'
import fs from 'node:fs'
import {ask} from './ask.mjs'
const jobs=JSON.parse(fs.readFileSync(path.join(import.meta.dirname,process.argv[3]??'fresh.json')))
for(const {key,prompt} of jobs.tasks)ask(process.argv[2],key,prompt)
