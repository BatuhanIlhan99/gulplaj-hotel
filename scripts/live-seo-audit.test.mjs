import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
const expectedPages=JSON.parse(fs.readFileSync('content/seo-pages.json','utf8')).length+2;

function runAudit(mode){
  const code=`
    import fs from 'node:fs';
    import path from 'node:path';
    globalThis.fetch=async input=>{
      const url=new URL(input),canonical='https://www.gulplajhotel.com';
      const alias=url.origin!==canonical;
      let file=path.join('dist',url.pathname);
      if(alias)file='dist/index.html';
      else if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
      const missing=!fs.existsSync(file);
      let body=fs.readFileSync(missing?'dist/404.html':file,'utf8');
      if(${JSON.stringify(mode)}==='malformed'&&url.pathname==='/')body=body.replace(/<script type="application\\/ld\\+json">[\\s\\S]*?<\\/script>/,'<script type="application/ld+json">{"@graph":{}}</script>');
      if(${JSON.stringify(mode)}==='content-error'&&url.pathname==='/site-content.json')body='{}';
      if(${JSON.stringify(mode)}==='unnamed'&&url.pathname==='/en/')body=body.replace('"name":"Seafront Hotel in Erdek",','');
      if(${JSON.stringify(mode)}==='unpaired'&&url.pathname==='/')body=body.replace('rel="alternate" hreflang="en"','rel="alternate"');
      if(${JSON.stringify(mode)}==='incorrect-cover'&&url.pathname==='/')body=body.replace('"primaryImageOfPage":{','"primaryImageOfPage":{"url":"other"},"discard":{');
      if(${JSON.stringify(mode)}==='missing-album'&&url.pathname==='/fotograflar/')body=body.replace('id="photos-','id="empty-');
      if(${JSON.stringify(mode)}==='stale-title'&&url.pathname==='/')body=body.replace('property="og:title" content="','property="og:title" content="Old ');
      if(${JSON.stringify(mode)}==='missing-plan'&&url.pathname==='/erdek-konaklama/')body=body.replace('aile=2-2&amp;paket=ikisi','aile=2-2');
      if(${JSON.stringify(mode)}==='weak-link'&&url.pathname==='/cugra-plaji/')body=body.replace('href="../erdek-konaklama/"','href="../"');
      if(${JSON.stringify(mode)}==='missing-city'&&url.pathname==='/erdek-hafta-sonu/')body=body.replace('href="#tekirdag"','href="#bursa"');
      if(${JSON.stringify(mode)}==='wrong-destination'&&url.pathname==='/bandirma-erdek-ulasim/')body=body.replace('api=1&amp;destination=','api=1&amp;destination=unrelated');
      if(${JSON.stringify(mode)}==='former-domain'&&url.pathname==='/konum-ulasim/')body+='<a href="https://hotelgulplaj.com/">obsolete</a>';
      if(${JSON.stringify(mode)}==='pet-switch'&&url.pathname==='/rezervasyon/')body=body.includes('name="pet"')?body.replace('name="pet"','name="missing"'):body+'<input name="pet">';
      return {status:missing?404:200,url:alias?canonical+'/':String(url),redirected:alias,headers:new Headers(),text:async()=>body};
    };
    await import('./scripts/audit-live-seo.mjs');
  `;
  const result=spawnSync(process.execPath,['--input-type=module','--eval',code],{encoding:'utf8'});
  assert.equal(result.stderr,'');
  return {status:result.status,report:JSON.parse(result.stdout)};
}

test('Live audit accepts a valid deployment including utility noindex pages and canonical redirects',()=>{
  const {status,report}=runAudit('valid');assert.equal(status,0);assert.equal(report.failed,0);assert.equal(report.informationPages,expectedPages);
});
test('Live audit reports malformed server responses as failures without crashing or hiding them',()=>{
  for(const mode of ['malformed','content-error']){
    const {status,report}=runAudit(mode);assert.equal(status,1);assert(report.failed>0);
    assert(report.failures.some(f=>mode==='malformed'?f.name==='Hotel and page structured data resolve':f.name==='Published managed content is readable'));
  }
});

test('English breadcrumb names and reciprocal language links are verified on the published HTML',()=>{
  for(const [mode,scope,rule] of [['unnamed','/en/','Named breadcrumb'],['unpaired','/','Reciprocal alternate']]){
    const {status,report}=runAudit(mode);
    assert.equal(status,1);
    assert(report.failures.some(f=>f.scope===scope&&f.name.startsWith(rule)));
  }
});

test('Live checks detect inconsistent search previews, missing package options and contextual links',()=>{
  for(const [mode,scope,rule] of [['stale-title','/','Search and share title'],['missing-plan','/erdek-konaklama/','Three family presets'],['weak-link','/cugra-plaji/','Contextual path']]){
    const {status,report}=runAudit(mode);
    assert.equal(status,1);
    assert(report.failures.some(f=>f.scope===scope&&f.name.startsWith(rule)));
  }
});

test('Live checks detect stale social covers and missing gallery destinations',()=>{
  for(const [mode,rule] of [['incorrect-cover','Primary image'],['missing-album','All active albums']]){
    const {status,report}=runAudit(mode);
    assert.equal(status,1);
    assert(report.failures.some(f=>f.name.startsWith(rule)));
  }
});

test('Live checks detect broken local routes and missing city selectors',()=>{
  for(const [mode,rule] of [['missing-city','Every city'],['wrong-destination','Distinct arrival']]){
    const {status,report}=runAudit(mode);
    assert.equal(status,1);
    assert(report.failures.some(f=>f.name.startsWith(rule)));
  }
});

test('Audit flags legacy redirects and a stale optional pet field on a quote',()=>{
  for(const [mode,rule] of [['former-domain','No reference to redirected'],['pet-switch','Pet option reflects']]){
    const {status,report}=runAudit(mode);
    assert.equal(status,1);
    assert(report.failures.some(f=>f.name.startsWith(rule)));
  }
});
