import test from 'node:test';
import assert from 'node:assert/strict';
import {structuralReview,renderStructuralReview} from '../src/magnum-growth-evidence.mjs';
import {growthPreviewData,renderGrowthExperience} from '../src/growth-experience.mjs';
import {renderGrowthShowcase} from '../src/renaissance-command.mjs';
test('M09.2 groups actual findings without counting a page twice',()=>{
 const {passport:p}=growthPreviewData(),r=structuralReview(p.audit);
 assert.equal(r.reviewed,3);
 assert.equal(r.groups.reduce((n,x)=>n+x.count,0),p.audit.findings.length);
 assert.deepEqual(r.pages.map(x=>x.slug),['home','rooms','contact']);
 assert.equal(r.groups.find(x=>x.severity==='blocker').count,3);
 assert.equal(structuralReview({pageCount:2,findings:[]}).pages.length,0);
});
test('M09.2 structural review shared and reference links truthful',()=>{
 const {passport:p}=growthPreviewData(),h=renderStructuralReview(p);
 assert.ok(renderGrowthExperience('view=seo').includes(h));
 assert.ok(renderGrowthShowcase().includes(h));
 for(const slug of ['home','rooms','contact'])assert.ok(h.includes('page='+slug+'"'));
 assert.match(h,/not the audited SiteSpec/);
 assert.match(h,/No live crawl/);
});
