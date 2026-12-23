import {registerHooks} from 'node:module'
import path from 'node:path'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
process.chdir(import.meta.dirname)
assert.equal(createHash('sha512').update(fs.readFileSync('trailhq-trail-code-0.30.5.tgz')).digest('base64'),'jrFT0Z3j11fjJ/yoKOTd2zbFswNeiozGwAito40wtYwkZ2n+n9IS28L/NbE4MeCqao7jA1Bk9DKjb0mx54fufA==')
process.env.TRAIL_INVOKED_AS='trail'
process.env.TRAIL_SUMMARY='full'
process.env.HOME=process.env.USERPROFILE=path.resolve('unwired')
const hook=registerHooks({resolve(spec,ctx,next){
  if(spec==='gray-matter') return {shortCircuit:true,url:'data:text/javascript,'+encodeURIComponent('export default function unused(){throw Error("front matter parsing outside this test")}')}
  return next(spec,ctx)
}})
const {findNotes}=await import('./package/dist/notes/find-notes.js')
const {checkLocally}=await import('./package/dist/check/local-check.js')
const {standingDirective,notesOnTouch,notesForPrompt}=await import('./package/dist/claude/format.js')
const {learningBody}=await import('./package/dist/learn/bar.js')
hook.deregister()
export {findNotes,checkLocally,standingDirective,notesOnTouch,notesForPrompt,learningBody}
