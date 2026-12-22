import fs from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import {stripVTControlCharacters} from 'node:util';
import assert from 'node:assert/strict';
for (const version of ['base','head']) {
 let src=fs.readFileSync(version+'.ts','utf8');
 src=src.replace(/import \{ getAsBooleanFromENV \} from '@utils\/env';/, 'const getAsBooleanFromENV=(_n,d)=>d;')
 .replace(/import \{ toPosixPath \} from '@utils\/fileUtils';/, 'const toPosixPath=s=>s;')
 .replace(/import \{ createTestFilter, .*? \} from '.\/base';/, 'const createTestFilter=()=>undefined,filterTests=s=>s,formatFailure=()=>"mocked assertion detail",formatError=(_s,e)=>({message:e.stack||e.message||e.value||""}),nonTerminalScreen={},resolveOutputFile=(_n,o)=>({outputFile:o.outputFile}),visitTests=s=>s.allTests();')
 .replace("import { stripAnsiEscapes } from '../util';", "import {stripVTControlCharacters as stripAnsiEscapes} from 'node:util';");
 fs.writeFileSync(version+'.mjs',stripTypeScriptTypes(src));
 const {default:Reporter}=await import('./'+version+'.mjs');
 const makeTest=(title,status,error)=>({title,titlePath:()=>['','project','suite.spec.ts',title],annotations:[],location:{file:'suite.spec.ts',line:2,column:1},outcome:()=>status==='skipped'?'skipped':status==='failed'?'unexpected':'expected',ok:()=>status!=='failed',results:[{status,duration:5,error,stdout:[],stderr:[],attachments:[]}]});
 const passed=makeTest('passes','passed'), skipped=makeTest('skipped','skipped');
 const failed=makeTest('fails','failed',{message:'Error: expect(1).toBe(2)'});
 const err1={message:'Error: teardown <service> & "quoted"',stack:'Error: teardown <service> & "quoted"\n  at teardown.ts:2'};
 const err2={value:'raw rejection value'};
 const cases=[
 ['clean',[passed],[]],
 ['multiplicity',[passed],[err1,err2]],
 ['empty',[],[err1]],
 ['mixed',[passed,failed,skipped],[err1,err2]]
 ];
 for(const [id,tests,errors] of cases){
  const reporter=new Reporter({configDir:process.cwd(), outputFile:version+'-'+id+'.xml'});
  reporter.onConfigure({rootDir:process.cwd()});
  reporter.onBegin({suites:tests.length?[{title:'project',suites:[{title:'suite.spec.ts',allTests:()=>tests}]}]:[]});
  errors.forEach(e=>reporter.onError?.(e));
  await reporter.onEnd({status:errors.length||tests.includes(failed)?'failed':'passed',duration:10});
 }
}
