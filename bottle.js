import * as THREE from './assets/three.module.min.js';

export const tau = Math.PI * 2;
const canvas = document.querySelector('#bottle');
const options = { alpha: true, antialias: true, powerPreference: 'low-power' };
const context = canvas.getContext('webgl2', options);
const device = context && new THREE.WebGLRenderer({ canvas, context, ...options });
const loader = new THREE.TextureLoader();

// Height from the top and radius, measured in thousandths of bottle height.
const profiles = [
  [[0,0],[1,33],[3,41],[7,45],[12,46],[34,46],[36,45.5],[38,46],
   [129,46],[151,46.5],[174,48],[182,50],[186,49],[187,46],[193,45],
   [197,44],[213,47],[223,51],[232,57],[241,68],[250,81],[262,97],
   [275,111],[284,119],[292,124],[301,127],[315,128],[328,128],
   [411,126],[620,120],[825,114],[930,112],[958,112],[963,111],
   [969,113],[979,113],[985,111],[990,107],[995,98],[999,86],[1000,0]],
  [[0,0],[1,36],[4,45],[9,48],[13,48],[15,51],[21,52],[38,52],
   [43,51],[46,48],[54,47],[184,49],[201,49],[219,50],[232,53],[245,58],
   [258,66],[285,88],[304,102],[320,111],[340,120],[360,126],[380,129],
   [405,130],[693,126],[970,123],[982,122],[989,118],[995,110],[999,96],[1000,0]]
];

const vertexShader = `
  varying vec3 localPoint;
  varying vec3 viewNormal;
  varying vec3 eye;
  void main(){
    localPoint = position;
    viewNormal = normalMatrix * normal;
    vec4 p = modelViewMatrix * vec4(position,1.);
    eye = -p.xyz;
    gl_Position = projectionMatrix * p;
  }`;

const fragmentShader = `
  uniform sampler2D frontMap, backMap, foilMap;
  uniform bool wine;
  varying vec3 localPoint;
  varying vec3 viewNormal;
  varying vec3 eye;
  const float PI = 3.14159265;
  float bell(float x, float width){
    return exp(-x*x/(width*width));
  }
  vec3 photo(sampler2D tex, vec2 px, vec2 size){
    return texture2D(tex, vec2(px.x/size.x,1.-px.y/size.y)).rgb;
  }
  // Convert an arc on the mesh back to the position on a photographed label.
  vec3 whiskyPaper(float a, float v, bool front){
    float x = sin(a) / sin(front ? 1.37 : 1.073);
    float curve = 1.-sqrt(max(0.,1.-x*x));
    vec2 p;
    if(front){
      p.x = mix(340.,336.,v) + x*mix(278.,246.,v);
      p.y = mix(1033.+curve*2.,1980.-curve*35.,v);
      return photo(frontMap,p,vec2(680.,2380.))*vec3(1.32,1.30,1.26);
    }
    p.x = mix(344.,340.,v)+x*mix(245.,225.,v);
    p.y = mix(1088.,1948.-curve*24.,v);
    return photo(backMap,p,vec2(680.,2380.))*vec3(1.24,1.21,1.18);
  }
  vec3 winePaper(float a, float v, bool front){
    if(front) return photo(frontMap,vec2((.5+a/2.92)*464.,v*675.),vec2(464.,675.));
    float x = sin(a)/sin(.957);
    float y = mix(496.,856.-12.*x*x,v);
    return photo(backMap,vec2(544.+x*mix(100.,94.,v),y),vec2(1080.));
  }
  void main(){
    vec3 n = normalize(viewNormal);
    vec3 V = normalize(eye);
    vec3 R = reflect(-V,n);
    float h = .5-localPoint.y;
    float a = atan(localPoint.x,localPoint.z);
    float face = clamp(dot(n,V),0.,1.);
    float x = n.x;
    float edge = pow(1.-face,2.);
    float side = abs(a);
    bool front = side < PI/2.;
    float arc = front ? a : atan(-localPoint.x,-localPoint.z);
    float paperWidth = wine ? (front ? 1.46 : .957) : (front ? 1.37 : 1.073);
    float top = wine ? (front ? .413 : .456) : (front ? .412 : .445);
    float bottom = wine ? (front ? .88 : .811) : (front ? .824 : .817);
    float v = (h-top)/(bottom-top);
    float grain = fract(sin(dot(floor(vec2(a*750.,h*3400.)),vec2(12.9898,78.233)))*43758.5453)-.5;
    vec3 color;
    float opacity = 1.;
    if(v>=0. && v<=1. && abs(arc)<paperWidth){
      vec3 paper = wine ? winePaper(arc,v,front) : whiskyPaper(arc,v,front);
      float diffuse = .72 + .28*face - .045*x;
      float gold = smoothstep(.13,.38,paper.r-paper.b)*smoothstep(.38,.67,paper.r);
      color = paper*diffuse + gold*bell(x+.22,.24)*vec3(.22,.17,.078)+grain*.024;
    }else if(h < (wine ? .192 : .186)){
      if(wine){
        float u = sin(clamp(arc,-1.5,1.5));
        vec2 p = vec2(540.+u*44.,32.+h*974.);
        color=photo(foilMap,p,vec2(1080.));
        color *= vec3(1.18,1.,1.)*(.85+.14*face);
      }else{
        float u=sin(asin(.85)*asin(sin(2.*a))/1.5708);
        vec2 p=vec2(244.+u*87.,7.+h*1790.);
        color = photo(foilMap,p,vec2(487.,1900.))*(.97+.13*u-.18*x);
      }
      color+=vec3(1.,.87,.66)*(.23*bell(x+.5,.18)+.11*bell(x-.72,.10)+grain*.048);
      color*=.78+.22*face;
    }else{
      // Glass, liquid and the studio light strips have different responses.
      float left = bell(x+.57,.165);
      float right = bell(x-.74,.055);
      float rim = bell(abs(x)-.93,.032);
      float upper = (1.-smoothstep(.22,.54,h));
      if(wine){
        color = vec3(.024,.021,.026) + vec3(.054,.017,.023)*face;
        color+=vec3(.053,.07,.095)*left+vec3(.09,.045,.045)*bell(x-.44,.28);
        color*=1.-.65*bell(h-.969,.016);
      }else{
        float warm = .55+.34*face-.27*pow(abs(x),6.);
        color=mix(vec3(.29,.05,.006),vec3(.99,.415,.016),warm);
        color*=.98-.19*bell(abs(x)-.83,.09)-.15*bell(h-.25,.018)-.09*bell(h-.832,.02);
        color+=vec3(.048,.08,.01)*bell(x-.58,.25);
        color*=1.-.205*bell(x,.32)-.25*bell(abs(x)-.79,.07);
        color*=1.-.20*bell(h-.264,.045);
        if(h>.82){
          float y = 1582.+(h-.82)*1700.;
          vec3 amber=photo(foilMap,vec2(243.+x*201.,y),vec2(487.,1900.));
          color=mix(color,amber*.86,smoothstep(.82,.9,h));
        }
        float chevron = h-.38+.075*abs(sin(a));
        color*=1.-.16*bell(chevron,.008)*upper;
        color+=vec3(.19,.13,.074)*bell(chevron-.009,.003)*upper;
        if(h<.245){
          float line = min(abs(h-.245),abs(h-.963));
          color = mix(vec3(.27,.145,.09),vec3(.89,.85,.80),smoothstep(0.,.01,line));
          color*=.65+.23*face+.12*cos(245.*h+3.*x);
          color+=.25*bell(h-.976,.003)+.29*bell(h-.988,.002);
          opacity=.93;
        }
      }
      if(!wine && h>.188 && h<.411 && side<1.36){
        float pixelX=244.+localPoint.x*1885.;
        float pixelY=h*1900.;
        vec3 amberPhoto=photo(foilMap,vec2(pixelX,pixelY),vec2(487.,1900.));
        float lightest=min(amberPhoto.r,min(amberPhoto.g,amberPhoto.b));
        float fade=(1.-smoothstep(.54,1.36,side))*(1.-smoothstep(.81,.95,lightest));
        color=mix(color,amberPhoto*vec3(.96,.92,.88),.72*fade);
      }
      float softbox=left*(.048+.18*upper)+.065*right+.11*rim;
      softbox+=.11*bell(x+.414,.014)*smoothstep(.41,.51,h);
      float key=bell(R.x+.63,.24)*bell(R.y-.58,.24);
      float fill=bell(R.x-.74,.12)*bell(R.y-.45,.2);
      color+=vec3(.87,.93,1.)*(softbox+key*.32+fill*.37+edge*.12);
      color+=.19*bell(x+.8,.019)+.18*bell(x-.905,.011);
      if(!wine && h>.935){
        float y=clamp(1811.+(h-.935)*1340.-20.*x*x,1792.,1895.);
        float extent=202.-142.*smoothstep(1873.,1898.,y);
        vec3 base=photo(foilMap,vec2(242.+x*extent,y),vec2(487.,1900.));
        color=mix(color,base,smoothstep(.935,.948,h));
      }
      if(!wine && h>.249 && h<.333 && side<.86){
        float q=(h-.249)/.084;
        float u=sin(a)*mix(162.,241.,q);
        if(abs(u)<104.*(1.-q)+3.){
          vec2 p=vec2(237.+u,474.+q*155.);
          color=photo(foilMap,p,vec2(487.,1900.))*(.87+.13*face);
        }
      }
    }
    gl_FragColor=vec4(color,opacity);
  }`;

export async function makeBottle(wine){
  const prefix=wine?'mouton':'macallan';
  const frontFile='assets/'+prefix+(wine?'-label.jpg':'-front.jpg');
  const backFile='assets/'+prefix+'-back.jpg';
  const foilFile=wine?backFile:'assets/glass.png';
  if(!device) return stillBottle(wine,frontFile,backFile);
  const [frontMap,backMap,cap]=await Promise.all([
    loader.loadAsync(frontFile),
    loader.loadAsync(backFile),
    wine?null:loader.loadAsync(foilFile)
  ]);
  const foilMap=cap??backMap;
  for(const image of [frontMap,backMap,foilMap]){
    image.anisotropy=Math.min(8,device.capabilities.getMaxAnisotropy());
  }
  const profile=profiles[Number(wine)].slice().reverse().map(([down,radius])=>
    new THREE.Vector2(radius/1000,.5-down/1000));
  const mesh=new THREE.Mesh(new THREE.LatheGeometry(profile,192),
    new THREE.ShaderMaterial({
      uniforms:{frontMap:{value:frontMap},backMap:{value:backMap},foilMap:{value:foilMap},wine:{value:wine}},
      vertexShader,fragmentShader,transparent:true
    }));
  const scene=new THREE.Scene();
  scene.add(mesh);
  const camera=new THREE.PerspectiveCamera(7,.28,.1,20);
  camera.position.z=8.28;
  return {
    width:280,height:1000,
    draw(angle){
      mesh.rotation.y=angle;
      device.render(scene,camera);
    },
    resize(height){
      const pixels=Math.min(3400,Math.ceil(height*Math.min(3,Math.max(1.5,devicePixelRatio))));
      device.setSize(Math.ceil(.28*pixels),pixels,false);
    }
  };
}

// Devices without WebGL still have access to both source photographs.
function stillBottle(wine,front,back){
  const ctx=canvas.getContext('2d');
  const images=[new Image(),new Image()];
  images[0].src=wine?'assets/mouton.jpg':front;
  images[1].src=back;
  return Promise.all(images.map(img=>img.decode())).then(()=>({
    width:280,height:1000,
    resize(){canvas.width=560;canvas.height=2000},
    draw(angle){
      const rear=Math.cos(angle)<0;
      const photo=images[Number(rear)];
      const rect=wine?(rear?[400,30,280,1020]:[0,10,210,752]):[8,26,664,2334];
      ctx.drawImage(photo,...rect,0,0,560,2000);
    }
  }));
}
