import test from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { APPLICATION_EXAMPLES, INITIAL_SURFACE, SURFACE_EXAMPLES } from '../src/data/applications.ts'
import { contourProjection, levelCurves, levelSegments, meshSection, niceTicks, revolvePoint, revolutionMesh, revolutionRings, surfaceGrid, surfaceMesh, surfaceTraces, project } from '../src/utils/geometry.ts'
import { differentiateMath, evaluateMath } from '../src/utils/evaluateMath.ts'
import { RegionGraph } from '../src/components/RegionGraph.tsx'
import { RevolutionGraph } from '../src/components/RevolutionGraph.tsx'
import { GeometryView } from '../src/components/GeometryView.tsx'
import { ApplicationsPage } from '../src/pages/ApplicationsPage.tsx'
import { parseAnnotations } from '../src/utils/annotations.ts'
import { SurfacesPage } from '../src/pages/SurfacesPage.tsx'
import { SurfaceTheory } from '../src/components/SurfaceTheory.tsx'
import { CentroidTheory } from '../src/components/CentroidTheory.tsx'
import { PlatformNavigation } from '../src/components/PlatformNavigation.tsx'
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
    const {mesh}=surfaceMesh(prepared)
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
test('full revolution of a region crossing the axis draws disks without an inner wall',()=>{
  const {prepared}=fixtures.applications.find(({prepared})=>prepared.request.kind==='volume'&&prepared.request.f==='1'&&prepared.request.g==='-1')
  const mesh=revolutionMesh(prepared,360)
  assert.deepEqual(mesh.labels,['x','y','Z'])
  assert.equal(mesh.faces.some(face=>face.role==='inner'),false)
  assert.ok(mesh.faces.some(face=>face.role==='cap'&&face.vertices.some(vertex=>Math.hypot(vertex[1],vertex[2])===0)))
  const rings=revolutionRings(prepared,360)
  assert.equal(rings.length,8)
  assert.ok(rings.flat().every(vertex=>Math.abs(Math.hypot(vertex[1],vertex[2])-1)<1e-12))
})
test('contours keep local segments and the moving section uses the selected height',()=>{
  const {mesh,grid}=surfaceMesh(INITIAL_SURFACE)
  const curves=levelCurves(grid)
  assert.ok(curves.length>8)
  for(const [a,b] of curves){
    assert.equal(a[1],b[1])
    assert.ok(Math.hypot(a[0]-b[0],a[2]-b[2])<=Math.SQRT2/12+1e-12)
  }
  assert.ok(contourProjection(curves).flat().every(vertex=>vertex[1]===0))
  const section=meshSection(mesh,1,.5)
  assert.ok(section.length>0)
  assert.ok(section.flat().every(vertex=>vertex[1]===.5))
})
test('surface lesson links to an explorer with the same active cut and a direct menu entry',()=>{
  const theory=renderToStaticMarkup(createElement(SurfaceTheory))
  assert.match(theory,/href="#\/superficies"/)
  assert.match(theory,/paraboloide/)
  const explorer=renderToStaticMarkup(createElement(SurfacesPage))
  assert.match(explorer,/href="#\/explicacoes\?tema=superficies"/)
  assert.match(explorer,/geometry-plots-paired/)
  assert.match(explorer,/<h1>Superfícies e curvas de nível<\/h1>/)
  assert.match(explorer,/Seguir a curva de nível/)
  assert.match(explorer,/Percorrer C<sub>x<\/sub>/)
  assert.match(explorer,/Percorrer C<sub>y<\/sub>/)
  assert.match(explorer,/Linhas de projeção/)
  assert.match(explorer,/Fibras C<sub>x<\/sub> e C<sub>y<\/sub>/)
  assert.ok((explorer.match(/class="geometry-trace geometry-trace-x"/g) ?? []).length>=2)
  assert.ok((explorer.match(/class="geometry-trace geometry-trace-y"/g) ?? []).length>=2)
  assert.match(explorer,/class="geometry-ticks"/)
  assert.match(explorer,/class="geometry-notable"/)
  assert.match(explorer,/class="surface-workspace"><aside class="surface-quick-form"/)
  assert.match(explorer,/aria-label="Função z = f\(x,y\)"[^>]*value="x\^2\+y\^2"/)
  assert.match(explorer,/inputMode="decimal" value="0,5"|inputmode="decimal" value="0,5"/)
  assert.match(explorer,/Mover P/)
  assert.match(explorer,/P\(0,5; 0,5; 0,5\)/)
  assert.match(explorer,/>\(0,5; 0,5\)</)
  assert.doesNotMatch(explorer,/NaN|Infinity/)
  assert.equal((explorer.match(/class="geometry-marker"/g) ?? []).length,2)
  assert.doesNotMatch(explorer+theory,/gradiente/i)
  assert.equal((explorer.match(/class="geometry-section"/g) ?? []).length,2)
  assert.match(explorer,/type="range" min="0" max="2"[^>]*value="0.5"/)
  const menu=renderToStaticMarkup(createElement(PlatformNavigation,{page:'superficies'}))
  assert.match(menu,/<a href="#\/superficies" aria-current="page">Superfícies 3D<\/a>/)
  for(const {prepared,level} of SURFACE_EXAMPLES){
    const {mesh}=surfaceMesh(prepared)
    assert.ok(meshSection(mesh,1,level).length>0)
  }
})
test('the two-ring example merges its contours at height one',()=>{
  const example=SURFACE_EXAMPLES.find(example=>example.label==='Dois anéis viram um')
  const {mesh}=surfaceMesh(example.prepared)
  const countContours=level=>{
    const graph=new Map()
    const key=vertex=>vertex.map(value=>Math.round(value*1e8)).join(',')
    for(const segment of meshSection(mesh,1,level)){
      const [a,b]=segment.map(key)
      if(!graph.has(a)) graph.set(a,new Set())
      if(!graph.has(b)) graph.set(b,new Set())
      graph.get(a).add(b)
      graph.get(b).add(a)
    }
    let count=0
    while(graph.size){
      count++
      const pending=[graph.keys().next().value]
      while(pending.length){
        const vertex=pending.pop(), neighbors=graph.get(vertex)
        if(!neighbors) continue
        graph.delete(vertex)
        pending.push(...neighbors)
      }
    }
    return count
  }
  assert.deepEqual(example.animation.levels.map(countContours),[2,1,1])
})
test('named variables match the bivariate surface and preserve original heights',()=>{
  assert.equal(evaluateMath(INITIAL_SURFACE.tree,1,1),2)
  assert.equal(evaluateMath(INITIAL_SURFACE.tree,0,0),0)
  const {mesh}=surfaceMesh(INITIAL_SURFACE)
  assert.deepEqual(mesh.bounds,[[-1,1],[0,2],[-1,1]])
  assert.equal(mesh.faces.length,24*24)
  assert.equal(mesh.omitted,0)
  for(const p of mesh.faces.flatMap(face=>face.vertices)) assert.ok(Math.abs(p[1]-p[0]**2-p[2]**2)<1e-12)
})
test('partial domain omits invalid cells instead of bridging holes',()=>{
  const prepared={...INITIAL_SURFACE,tree:{op:'call',value:'sqrt',children:[{op:'variable',value:'x',children:[]}]}}
  const {mesh}=surfaceMesh(prepared)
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
  const {mesh:partial}=surfaceMesh({...INITIAL_SURFACE,tree:{op:'call',value:'sqrt',children:[{op:'variable',value:'x',children:[]}]}})
  assert.match(renderToStaticMarkup(createElement(GeometryView,{mesh:partial,title:'Parcial'})),/Domínio parcial/)
  assert.equal(pageFromHash('#/aplicacoes'),'aplicacoes')
  assert.equal(pageFromHash('#/superficies'),'superficies')
})
test('centroid theory and lab are reachable by topic URL',()=>{
  const original=globalThis.window
  try {
    globalThis.window={location:{hash:'#/aplicacoes?tema=centroide'}}
    const markup=renderToStaticMarkup(createElement(ApplicationsPage))
    assert.match(markup,/Laboratório de centroide/)
    assert.match(markup,/Desenhar polígono/)
    assert.match(markup,/Entre curvas/)
    assert.match(markup,/href="#\/explicacoes\?tema=centroide"/)
    const theory=renderToStaticMarkup(createElement(CentroidTheory))
    assert.match(theory,/href="#\/aplicacoes\?tema=centroide"/)
    assert.doesNotMatch(markup+theory,/Fórmula indisponível/)
  }finally{
    if(original===undefined)delete globalThis.window
    else globalThis.window=original
  }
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
    await apiService.solveCentroid({mode:'polygon',points:[[0,0],[3,0],[0,3]]},controller.signal)
    assert.deepEqual(calls.map(call=>call.url),['/api/v1/applications/prepare','/api/v1/applications/solve','/api/v1/plots/surface/prepare','/api/v1/applications/centroid'])
    assert.ok(calls.every(call=>call.init.signal===controller.signal))
  }finally{globalThis.fetch=original}
})

const v=name=>({op:'variable',value:name,children:[]})
const num=value=>({op:'number',value:String(value),children:[]})
const op=(name,...children)=>({op:name,value:null,children})
const fn=(name,child)=>({op:'call',value:name,children:[child]})
test('automatic differentiation matches the analytic partial derivatives of every example',()=>{
  const analytic={
    'Paraboloide':(x,y)=>[2*x,2*y],
    'Sela':(x,y)=>[2*x,-2*y],
    'Dois anéis viram um':(x,y)=>[4*x*(x*x-1),2*y],
    'Ondas':(x,y)=>[Math.cos(x)*Math.cos(y),-Math.sin(x)*Math.sin(y)],
  }
  for(const {label,prepared} of SURFACE_EXAMPLES){
    for(const [x,y] of [[.5,.5],[-.7,.3],[.9,-.85],[0,0]]){
      const d=differentiateMath(prepared.tree,x,y), [fx,fy]=analytic[label](x,y)
      assert.ok(Math.abs(d.value-evaluateMath(prepared.tree,x,y))<1e-14,label)
      assert.ok(Math.abs(d.dx-fx)<1e-12&&Math.abs(d.dy-fy)<1e-12,`${label} (${x},${y})`)
    }
  }
})
test('automatic differentiation agrees with central differences for every supported rule',()=>{
  const x=v('x'),y=v('y')
  const cases=[
    op('div',fn('sin',op('mul',x,y)),op('add',num(2),fn('cos',x))),
    fn('sqrt',op('add',op('pow',x,num(2)),op('add',op('pow',y,num(2)),num(1)))),
    fn('log',op('add',num(3),op('mul',x,y))),
    fn('exp',op('sub',x,op('mul',num(.5),y))),
    fn('tan',op('mul',num(.4),op('add',x,y))),
    op('add',fn('atan',op('mul',x,y)),fn('asin',op('mul',num(.5),x))),
    op('mul',fn('acos',op('mul',num(.3),y)),op('neg',x)),
    op('pow',op('add',num(2),x),y),
    fn('Abs',op('sub',x,op('mul',num(2),y))),
  ]
  const h=1e-6
  for(const tree of cases) for(const [a,b] of [[.3,.2],[-.4,.7],[.8,-.6]]){
    const d=differentiateMath(tree,a,b)
    const cx=(evaluateMath(tree,a+h,b)-evaluateMath(tree,a-h,b))/(2*h)
    const cy=(evaluateMath(tree,a,b+h)-evaluateMath(tree,a,b-h))/(2*h)
    assert.ok(Math.abs(d.dx-cx)<1e-6&&Math.abs(d.dy-cy)<1e-6,JSON.stringify(tree))
  }
  assert.throws(()=>differentiateMath(fn('sqrt',x),0,0),/derivável/)
  assert.throws(()=>differentiateMath(fn('Abs',x),0,1),/derivável/)
  assert.deepEqual(differentiateMath(fn('sqrt',y),.5,1).dx,0)
})
test('example critical points have zero partials and the stated second-derivative classification',()=>{
  const h=1e-5
  for(const example of SURFACE_EXAMPLES){
    const tree=example.prepared.tree, [[a,b],[c,d]]=example.prepared.bounds
    for(const point of example.critical){
      assert.ok(a<=point.x&&point.x<=b&&c<=point.y&&point.y<=d)
      const at=differentiateMath(tree,point.x,point.y)
      assert.ok(Math.abs(at.value-point.z)<1e-14&&Math.abs(at.dx)<1e-14&&Math.abs(at.dy)<1e-14,example.label)
      const gx=(s,t)=>differentiateMath(tree,s,t)
      const fxx=(gx(point.x+h,point.y).dx-gx(point.x-h,point.y).dx)/(2*h)
      const fyy=(gx(point.x,point.y+h).dy-gx(point.x,point.y-h).dy)/(2*h)
      const fxy=(gx(point.x,point.y+h).dx-gx(point.x,point.y-h).dx)/(2*h)
      const D=fxx*fyy-fxy*fxy
      const kind=D<0?'ponto de sela':fxx>0?'mínimo local':'máximo local'
      assert.ok(Math.abs(D)>1e-3)
      assert.equal(kind,point.kind,example.label)
    }
  }
  // Ondas: f_x = cos x cos y > 0 on [-1,1]^2, so there is no critical point there.
  const waves=SURFACE_EXAMPLES.find(example=>example.label==='Ondas')
  assert.equal(waves.critical.length,0)
  for(const row of surfaceGrid(waves.prepared,40)) for(const [x,,y] of row) assert.ok(differentiateMath(waves.prepared.tree,x,y).dx>0)
})
test('camera: positive elevation looks from above, top view is x right and y up, axes right-handed',()=>{
  const bounds=[[-1,1],[0,2],[-1,1]]
  const high=project([0,2,0],bounds,120,25), low=project([0,0,0],bounds,120,25)
  assert.ok(high.y<low.y&&high.depth<low.depth)
  const top=[[0,1,0],[1,1,0],[0,1,1]].map(vertex=>project(vertex,bounds,0,90))
  assert.ok(top[1].x>top[0].x&&Math.abs(top[1].y-top[0].y)<1e-9)
  assert.ok(top[2].y<top[0].y&&Math.abs(top[2].x-top[0].x)<1e-9)
  // Textbook view: x comes toward the viewer on the left, y goes to the right, z up.
  const o=project([0,0,0],bounds,120,25), ex=project([1,0,0],bounds,120,25), ey=project([0,0,1],bounds,120,25)
  assert.ok(ex.x<o.x&&ex.depth<o.depth&&ey.x>o.x)
  const sx=[ex.x-o.x,ex.y-o.y], sy=[ey.x-o.x,ey.y-o.y]
  assert.ok(sx[0]*sy[1]-sx[1]*sy[0]<0) // screen y points down: negative cross = counter-clockwise x to y seen from above
})
test('axis scales use round steps inside the range',()=>{
  assert.deepEqual(niceTicks(-1,1),[-1,-.5,0,.5,1])
  assert.deepEqual(niceTicks(0,2),[0,.5,1,1.5,2])
  assert.deepEqual(niceTicks(-1.8,1.8),[-1.5,-1,-.5,0,.5,1,1.5])
  assert.deepEqual(niceTicks(0,7.3),[0,2,4,6])
  assert.deepEqual(niceTicks(1,1),[])
})
test('fibers through P lie in the planes y=y0 and x=x0 and on the surface',()=>{
  for(const {prepared} of SURFACE_EXAMPLES){
    const traces=surfaceTraces(prepared,.5,-.25)
    assert.ok(traces.alongX.length&&traces.alongY.length)
    for(const [x,z,y] of traces.alongX.flat()){ assert.equal(y,-.25); assert.equal(z,evaluateMath(prepared.tree,x,y)) }
    for(const [x,z,y] of traces.alongY.flat()){ assert.equal(x,.5); assert.equal(z,evaluateMath(prepared.tree,x,y)) }
    const xs=traces.alongX.flat().map(vertex=>vertex[0])
    assert.equal(Math.min(...xs),prepared.bounds[0][0]); assert.equal(Math.max(...xs),prepared.bounds[0][1])
  }
  const holes={...INITIAL_SURFACE,tree:fn('sqrt',v('x'))}
  const split=surfaceTraces(holes,.5,.5)
  assert.ok(split.alongX.flat().every(([x])=>x>=0))
})
test('the level curve through P has height f(P) and stays close to it between samples',()=>{
  const grid=surfaceGrid(INITIAL_SURFACE,96)
  const segments=levelSegments(grid,.5)
  assert.ok(segments.length>50)
  for(const [x,z,y] of segments.flat()){
    assert.equal(z,.5)
    assert.ok(Math.abs(Math.hypot(x,y)-Math.SQRT1_2)<2e-4)
  }
})
