include!("../v270/core.rs");
use std::cell::RefCell;
#[derive(Clone, Copy, Default)]
struct Sample { at:f64, pos:[f64;6], v:[f64;2] }
#[derive(Default)]
struct Car { samples:[Sample;10], len:usize, frame:Option<f64>, out:Sample, stamp:f64, tick:f64 }
thread_local! {static CARS:RefCell<[Car;32]>=RefCell::new(std::array::from_fn(|_|Car::default()));}
fn wrap(a:f64)->f64 {(a+std::f64::consts::PI).rem_euclid(std::f64::consts::TAU)-std::f64::consts::PI}
#[no_mangle]
pub extern "C" fn forget(i:usize){CARS.with(|a|a.borrow_mut()[i]=Car::default())}
#[no_mangle]
pub extern "C" fn push(i:usize,tick:f64,stamp:f64,estimate:f64,d:f64,x:f64,y:f64,yaw:f64,pitch:f64,roll:f64,v:f64,vx:f64)->f64{
 CARS.with(|a|{
 let mut a=a.borrow_mut();let c=&mut a[i];
 let mut at=estimate;
 if c.len>0 {
  let last=c.samples[c.len-1];
  if tick<=c.tick{return last.at}
  let delta=if stamp>c.stamp&&c.stamp>0.{stamp-c.stamp}else{tick-c.tick};
  if delta<2200. && (estimate-last.at-delta).abs()<600. {
   at=last.at+delta+((estimate-last.at-delta)*0.08).clamp(-5.,5.);
  }
  at=at.max(last.at+1.);
  if at-last.at>2500. {c.len=0;c.frame=None}
 }
 if c.len==10{c.samples.rotate_left(1);c.len-=1}
 c.tick=tick;c.stamp=stamp;
 c.samples[c.len]=Sample{at,pos:[d,x,y,yaw,pitch,roll],v:[v.clamp(-150.,150.),vx.clamp(-45.,45.)]};
 c.len+=1;at
 })
}
impl Car{
 fn target(&self,now:f64)->Sample{
  let mut t=self.samples[self.len-1];
  let play=now-215.;
  for pair in self.samples[..self.len].windows(2){
   let (a,b)=(pair[0],pair[1]);
   if b.at<play{continue}
   let f=((play-a.at)/(b.at-a.at)).clamp(0.,1.);
   for j in 0..6{
    let diff=b.pos[j]-a.pos[j];
    t.pos[j]=a.pos[j]+f*if j>=3{wrap(diff)}else{diff};
    if j<2{
     let measured=diff*1000./(b.at-a.at);
     let nominal=a.v[j]+f*(b.v[j]-a.v[j]);
     t.v[j]=if (measured-nominal).abs()<20.{0.65*measured+0.35*nominal}else{nominal};
    }
   }
   t.at=play.max(a.at);break
  }
  let lag=((now-t.at)*0.001).max(0.);
  let coast=(lag-0.48).clamp(0.,0.65);
  t.pos[0]+=t.v[0]*(lag.min(0.48)+coast*(1.-coast/1.3));
  t.pos[1]+=t.v[1]*0.24*(1.-(-lag/0.24).exp());
  t.v[0]*=1.-coast/0.65;t.v[1]*=(-lag/0.28).exp();t
 }
 fn draw(&mut self,now:f64)->[f64;6]{
  let t=self.target(now);
  if let Some(prev)=self.frame{
   let dt=((now-prev)*0.001).clamp(0.,0.1);
   let o=&mut self.out;
   for j in 0..2{
    let err=t.pos[j]-o.pos[j]-o.v[j]*dt;
    let cap=if j==0{10.}else{4.};
    let goal=t.v[j]+(err*4.5).clamp(-cap,cap);
    let step=dt*if j==0{38.}else{22.};
    let dv=((goal-o.v[j])*(1.-(-dt*14.).exp())).clamp(-step,step);
    o.pos[j]+=(o.v[j]+dv*0.5)*dt;o.v[j]+=dv
   }
   for j in 2..6{
    let e=t.pos[j]-o.pos[j];let delta=if j==2{e}else{wrap(e)};
    let bound=dt*if j==2{15.}else{4.8};
    o.pos[j]+=(delta*(1.-(-dt*10.).exp())).clamp(-bound,bound);
   }
  }else{self.out=t}
  self.frame=Some(now);self.out.pos
 }
}
#[no_mangle]
pub extern "C" fn draw_peer(i:usize,now:f64){
 let p=CARS.with(|a|a.borrow_mut()[i].draw(now));RESULT.with(|v|v.set(p));
}
#[no_mangle]
pub extern "C" fn integrate(vx:f64,vd:f64,yaw:f64,rate:f64,dt:f64,m:f64,skid:f64,stop:i32,rev:f64,limit:f64,r:i32){
 let (s,c)=(yaw+rate*dt).sin_cos();let mut f=vx*s+vd*c;let mut h=vx*c-vd*s;let mut omega=rate;
 h+=(m*rate-h)*(1.-(-21.*skid*dt).exp());
 if stop!=0&&f.abs()<0.055&&h.abs()<0.24{f=0.;h=0.;omega=0.}
 f=f.clamp(-rev,limit);let a=s*f+c*h;let b=c*f-s*h;let cap=if r!=0&&f<0.{rev}else{limit};
 let k=(cap/a.hypot(b)).min(1.);
 RESULT.with(|v|v.set([a*k,b*k,omega,f,h,yaw+rate*dt]));
}
#[no_mangle]
pub extern "C" fn cabin(dt:f64,speed:f64,ay:f64,ax:f64,rate:f64,steer:f64,front:f64,side:f64,yaw:f64,vf:f64,vs:f64,vy:f64){
 let w=(speed.abs()/2.2).min(1.);
 let f=vf+(((ax*0.146).tanh()*w-front)*113.-16.*vf)*dt;
 let s=vs+((((ay*0.71+rate*speed*0.29)*0.154).tanh()*w-side)*86.-13.*vs)*dt;
 let y=vy+(((rate*2.15+steer*0.2).tanh()*w-yaw)*73.-14.*vy)*dt;
 RESULT.with(|v|v.set([front+f*dt,side+s*dt,yaw+y*dt,f,s,y]));
}
