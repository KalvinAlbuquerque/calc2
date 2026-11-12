import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { APPLICATION_EXAMPLES, INITIAL_SURFACE } from '../src/data/applications.ts'
import { revolvePoint, revolutionMesh, surfaceMesh, project } from '../src/utils/geometry.ts'
import { evaluateMath } from '../src/utils/evaluateMath.ts'
import { RegionGraph } from '../src/components/RegionGraph.tsx'
import { RevolutionGraph } from '../src/components/RevolutionGraph.tsx'
import { GeometryView } from '../src/components/GeometryView.tsx'
import { ApplicationsPage } from '../src/pages/ApplicationsPage.tsx'
import { parseAnnotations } from '../src/utils/annotations.ts'
import { SurfacesPage } from '../src/pages/SurfacesPage.tsx'
import { ApplicationReferences } from '../src/components/ApplicationReferences.tsx'
import { apiService } from '../src/services/api.ts'
import { pageFromHash } from '../src/utils/navigation.ts'
import { readFileSync } from 'node:fs'
import katex from 'katex'
import { APPLICATION_LESSONS } from '../src/data/applications.ts'

const fixtures=JSON.parse(readFileSync(new URL('./fixtures/application-cases.json',import.meta.url),'utf8'))
for(const {prepared,result} of fixtures.applications){
  test(`real Python contract + independent quadrature: ${result.kind}, ${prepared.request.f}, axis ${prepared.request.axis}, k=${prepared.request.k}`,()=>{
    const f=x=>evaluateMath(prepared.f.tree,x),g=x=>evaluateMath(prepared.g.tree,x)
    const {a,b}=prepared.f,k=prepared.k
    const integrand=x=>{
      const first=f(x),second=g(x)
      if(result.kind==='area')return Math.abs(first-second)
      if(result.kind==='volume'){
        if(prepared.request.axis==='vertical')return 2*Math.PI*Math.abs(x-k)*Math.abs(first-second)
        const outer=Math.max(Math.abs(first-k),Math.abs(second-k))
        const inner=(first-k)*(second-k)<=0?0:Math.min(Math.abs(first-k),Math.abs(second-k))
        return Math.PI*(outer**2-inner**2)
      }
      const h=1e-5,derivative=(f(x+h)-f(x-h))/(2*h),length=Math.sqrt(1+derivative**2)
      return result.kind==='arc'?length:2*Math.PI*Math.abs(first-k)*length
    }
    let sum=0
    const n=4000,dx=(b-a)/n
    for(let i=0;i<n;i++)sum+=integrand(a+(i+.5)*dx)*dx
    assert.ok(Math.abs(sum-result.numeric_value)<1e-6,`${sum} vs ${result.numeric_value}`)
    for(const step of result.steps)assert.doesNotThrow(()=>katex.renderToString(step.expression_latex,{throwOnError:true,trust:false}))
    assert.doesNotThrow(()=>katex.renderToString(result.result_latex,{throwOnError:true}))
    assert.doesNotMatch(renderToStaticMarkup(createElement(RegionGraph,{prepared})),/NaN|Infinity/)
  })
}
test('all lesson formulas are valid and real multivariate trees keep domain holes',()=>{
  for(const lesson of Object.values(APPLICATION_LESSONS))assert.doesNotThrow(()=>katex.renderToString(lesson.formula,{throwOnError:true}))
  for(const prepared of fixtures.surfaces){
    const mesh=surfaceMesh(prepared)
    assert.ok(mesh.faces.length>0)
    if(prepared.request.expression==='sqrt(x)+y')assert.ok(mesh.omitted>0)
  }
})

test('rotation preserves distance to both displaced axes',()=>{
  for(const axis of ['horizontal','vertical'])for(const angle of [0,.4,Math.PI,2*Math.PI]){
    const p=revolvePoint(2,3,angle,axis,1)
    const radius=axis==='horizontal'?Math.hypot(p[1]-1,p[2]):Math.hypot(p[0]-1,p[2])
    assert.ok(Math.abs(radius-(axis==='horizontal'?2:1))<1e-12)
  }
})
test('volume has caps, lateral surface excludes them, zero turn has no faces',()=>{
  const volume=APPLICATION_EXAMPLES.volume[0].prepared
  assert.ok(revolutionMesh(volume,360).faces.some(face=>face.role==='cap'))
  assert.equal(revolutionMesh(volume,0).faces.length,0)
  const surface=revolutionMesh(APPLICATION_EXAMPLES.surface[0].prepared,360)
  assert.ok(surface.faces.every(face=>face.role==='outer'))
})
test('named variables match the bivariate surface and preserve original heights',()=>{
  assert.equal(evaluateMath(INITIAL_SURFACE.tree,1,1),2)
  assert.equal(evaluateMath(INITIAL_SURFACE.tree,0,0),0)
  const mesh=surfaceMesh(INITIAL_SURFACE)
  assert.deepEqual(mesh.bounds,[[-1,1],[0,2],[-1,1]])
  assert.equal(mesh.faces.length,24*24)
  assert.equal(mesh.omitted,0)
  for(const p of mesh.faces.flatMap(face=>face.vertices)) assert.ok(Math.abs(p[1]-p[0]**2-p[2]**2)<1e-12)
})
test('partial domain omits invalid cells instead of bridging holes',()=>{
  const prepared={...INITIAL_SURFACE,tree:{op:'call',value:'sqrt',children:[{op:'variable',value:'x',children:[]}]}}
  const mesh=surfaceMesh(prepared)
  assert.ok(mesh.omitted>0)
  assert.ok(mesh.faces.every(face=>face.vertices.every(p=>p[0]>=0)))
  assert.throws(()=>surfaceMesh({...prepared,bounds:[[-2,-1],[-1,1]]}),/Nenhuma célula/)
})
test('uniform projection keeps equal world lengths equal before camera rotation',()=>{
  const bounds=[[-1,1],[-20,20],[-1,1]]
  const origin=project([0,0,0],bounds,0,0),x=project([1,0,0],bounds,0,0),y=project([0,1,0],bounds,0,0)
  assert.equal(x.x-origin.x,origin.y-y.y)
})
test('graphs expose inputs, controls, full angle range and safe annotation text',()=>{
  const prepared={...APPLICATION_EXAMPLES.area[0].prepared,annotations:[{x:.5,y:.5,label:'<img src=x>'}]}
  const region=renderToStaticMarkup(createElement(RegionGraph,{prepared}))
  assert.match(region,/&lt;img src=x&gt;/)
  assert.doesNotMatch(region,/<img/)
  const revolution=renderToStaticMarkup(createElement(RevolutionGraph,{prepared:APPLICATION_EXAMPLES.volume[0].prepared}))
  assert.match(revolution,/min="0" max="360"/)
  assert.match(revolution,/Restaurar câmera/)
  assert.doesNotMatch(revolution,/NaN|Infinity/)
})
test('all new pages and references render without IA, server or browser globals',()=>{
  for(const component of [ApplicationsPage,SurfacesPage,ApplicationReferences]){
    const html=renderToStaticMarkup(createElement(component))
    assert.doesNotMatch(html,/NaN|Infinity|Fórmula indisponível|Gemini|Chainlit/)
  }
  const partial=surfaceMesh({...INITIAL_SURFACE,tree:{op:'call',value:'sqrt',children:[{op:'variable',value:'x',children:[]}]}})
  assert.match(renderToStaticMarkup(createElement(GeometryView,{mesh:partial,title:'Parcial'})),/Domínio parcial/)
  assert.equal(pageFromHash('#/aplicacoes'),'aplicacoes')
  assert.equal(pageFromHash('#/superficies'),'superficies')
})
test('exact annotations retain source constants, with bounded list and label size',()=>{
  assert.deepEqual(parseAnnotations('pi/4;sqrt(2)/2;P\npi/4;;troca'),[{x:'pi/4',y:'sqrt(2)/2',label:'P'},{x:'pi/4',y:null,label:'troca'}])
  assert.throws(()=>parseAnnotations(Array(9).fill('0;;P').join('\n')),/oito/)
  assert.throws(()=>parseAnnotations(`0;;${'a'.repeat(25)}`),/24/)
})
test('new API clients use explicit endpoints and forward cancellation',async()=>{
  const original=globalThis.fetch
  const calls=[]
  globalThis.fetch=async(url,init)=>{calls.push({url,init});return {ok:true,json:async()=>({})}}
  try{
    const controller=new AbortController()
    await apiService.prepareApplication(APPLICATION_EXAMPLES.area[0].prepared.request,controller.signal)
    await apiService.solveApplication(APPLICATION_EXAMPLES.area[0].prepared.request,controller.signal)
    await apiService.prepareSurface(INITIAL_SURFACE.request,controller.signal)
    assert.deepEqual(calls.map(call=>call.url),['/api/v1/applications/prepare','/api/v1/applications/solve','/api/v1/plots/surface/prepare'])
    assert.ok(calls.every(call=>call.init.signal===controller.signal))
  }finally{globalThis.fetch=original}
})
