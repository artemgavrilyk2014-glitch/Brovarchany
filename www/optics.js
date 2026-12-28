const sensor = new T.WebGLRenderTarget(1, 1, {
  minFilter: T.LinearMipmapLinearFilter,
  generateMipmaps: true,
})
const outputScene = new T.Scene(),
  outputCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2)
const optics = new T.ShaderMaterial({
  uniforms: {
    frameMap: { value: sensor.texture },
    pixel: { value: new T.Vector2() },
    motion: { value: 0 },
    shake: { value: 0 },
  },
  depthTest: false,
  depthWrite: false,
  vertexShader: `
 varying vec2 screenUV;
 void main(){
   screenUV=uv;
   gl_Position=vec4(position.xy,0.,1.);
 }`,
  fragmentShader: `
 uniform sampler2D frameMap;
 uniform vec2 pixel;
 uniform float motion,shake;
 varying vec2 screenUV;
 vec3 soft(vec2 uv,float lod){
  return texture2D(frameMap,uv,lod).rgb;
 }
 void main(){
   vec2 p=screenUV-.5;
   float radius=dot(p,p);
   vec2 uv=.5+p*(.982+.045*radius);
   vec3 rgb=soft(uv,0.);
   vec3 broad=soft(uv,4.8);
   vec3 bloom=soft(uv,2.45);
   vec3 glint=soft(uv,1.1);
   float exterior=smoothstep(.36,.48,uv.y);
   vec2 smear=p*radius*motion*.035*exterior;
   rgb=mix(rgb,(soft(uv-smear,0.)+soft(uv+smear,0.))*.5,.42);
   vec3 glare=max(bloom-.19,vec3(0.))*.34+max(broad-.10,vec3(0.))*.37;
   rgb+=glare+max(glint-.60,vec3(0.))*.19;
   rgb+=vec3(.27,.45,.71)*max(0.,soft(uv+vec2(9.*pixel.x,0.),2.).b-.61)*.19;
   rgb*=1.06-.72*radius;
   rgb=rgb/(1.+max(rgb-.73,vec3(0.))*.72);
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy+shake,vec2(.06711056,.00583715))))-.5;
   gl_FragColor=vec4(max(vec3(0.),rgb+grain*.016),1.);
 }`,
})
mesh(outputScene, new T.PlaneGeometry(2, 2), optics, 0, 0, -1)
function renderView() {
  if (!driving || fast || !renderer.capabilities.isWebGL2) {
    renderer.render(scene, camera)
    return
  }
  const width = renderer.domElement.width,
    height = renderer.domElement.height
  sensor.setSize(width, height)
  optics.uniforms.pixel.value.set(1 / width, 1 / height)
  optics.uniforms.motion.value = Math.min(speed / 160, 1)
  optics.uniforms.shake.value = ticks % 41
  renderer.setRenderTarget(sensor)
  renderer.render(scene, camera)
  renderer.setRenderTarget(null)
  renderer.render(outputScene, outputCamera)
}
