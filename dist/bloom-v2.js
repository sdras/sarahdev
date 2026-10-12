import * as T from './vendor/three.module.js';
export function createBloom(renderer, scene, camera) {
  const options={type:T.HalfFloatType,depthBuffer:false};
  const full=new T.WebGLRenderTarget(1,1,{...options,depthBuffer:true});
  const a=new T.WebGLRenderTarget(1,1,options),b=new T.WebGLRenderTarget(1,1,options);
  const quadScene=new T.Scene(),quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const vertexShader='varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const blur=new T.ShaderMaterial({toneMapped:false,depthTest:false,depthWrite:false,vertexShader,uniforms:{source:{value:null},direction:{value:new T.Vector2()},threshold:{value:0}},fragmentShader:`varying vec2 vUv;uniform sampler2D source;uniform vec2 direction;uniform float threshold;vec3 sampleAt(vec2 uv){vec3 c=texture2D(source,uv).rgb;float l=max(c.r,max(c.g,c.b));return c*max(l-threshold,0.)/max(l,.001);}void main(){vec3 c=sampleAt(vUv)*.227027;c+=sampleAt(vUv+direction*1.384615)*.316216;c+=sampleAt(vUv-direction*1.384615)*.316216;c+=sampleAt(vUv+direction*3.230769)*.070270;c+=sampleAt(vUv-direction*3.230769)*.070270;gl_FragColor=vec4(c,1.);}`});
  const composite=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader,uniforms:{sceneTex:{value:full.texture},bloomTex:{value:b.texture}},fragmentShader:`varying vec2 vUv;uniform sampler2D sceneTex;uniform sampler2D bloomTex;void main(){vec3 c=texture2D(sceneTex,vUv).rgb+texture2D(bloomTex,vUv).rgb*.42;float vignette=1.-.13*smoothstep(.28,.72,distance(vUv,vec2(.5)));gl_FragColor=vec4(c*vignette,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),blur);quadScene.add(quad);
  let width=1,height=1;
  return { resize(w,h){const ratio=renderer.getPixelRatio();full.setSize(w*ratio,h*ratio);width=Math.max(1,Math.round(w*ratio/4));height=Math.max(1,Math.round(h*ratio/4));a.setSize(width,height);b.setSize(width,height);},render(){
    renderer.setRenderTarget(full);renderer.render(scene,camera);
    quad.material=blur;blur.uniforms.source.value=full.texture;blur.uniforms.threshold.value=1.05;blur.uniforms.direction.value.set(1.8/width,0);renderer.setRenderTarget(a);renderer.render(quadScene,quadCamera);
    blur.uniforms.source.value=a.texture;blur.uniforms.threshold.value=0;blur.uniforms.direction.value.set(0,1.8/height);renderer.setRenderTarget(b);renderer.render(quadScene,quadCamera);
    quad.material=composite;renderer.setRenderTarget(null);renderer.render(quadScene,quadCamera);
  }};
}
