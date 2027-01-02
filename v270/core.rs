// Rust 2021. WebAssembly ABI: scalars in SI units, no JS heap references.
use std::cell::Cell;
fn smooth(low:f64, high:f64, value:f64)->f64 {
    let t=((value-low)/(high-low)).clamp(0.,1.);
    t*t*(3.-2.*t)
}
#[no_mangle]
pub extern "C" fn engine(rpm:f64, boost:f64, turbo:f64, start:f64, end:f64, low:f64, high:f64, limited:i32)->f64 {
    let v=(low+(high-low)*((rpm-start)/(end-start)).clamp(0.,1.))*(1.+boost*turbo);
    if limited!=0 { v.min(1050.) } else { v }
}
#[no_mangle]
pub extern "C" fn motor(rpm:f64)->f64 {
    let w=(rpm.abs()*std::f64::consts::PI/30.).max(1.);
    (1040000.*0.73549875/w).min(1435.)*(1.-0.105*smooth(14400.,19400.,rpm.abs()))
}
#[no_mangle]
pub extern "C" fn diff(vector:f64, torque:f64, front:i32, left:f64, right:f64)->f64 {
    if torque<0.1||vector==0. {return 0.}
    let gain=if front!=0 {0.54} else {1.};
    ((right-left)*(vector*gain)).clamp(-0.33*torque,0.33*torque)
}
#[no_mangle]
pub extern "C" fn traction(mu:f64, slip:f64, desired:f64, budget:f64, cut:f64, front:i32)->f64 {
    let c=(slip.abs()/mu.clamp(0.15,1.8)-0.092).max(0.);
    let factor=(1.-0.87*smooth(0.,0.078,c))*(1.-0.46*cut);
    let cap:f64=1435.*8.89*0.961*if front!=0{0.216}else{0.346};
    let lim=cap.min(budget*1.058*factor);
    (-lim).max(lim.min(desired))
}
#[no_mangle]
pub extern "C" fn shift(gear:i32, gears:i32, speed:f64, throttle:f64, rpm:f64, red:f64, up:f64, prev:f64, down:f64, flags:i32, lock:f64, slip:f64)->i32 {
    let auto=flags&1!=0;
    let granit=flags&2!=0;
    let rys=flags&4!=0;
    let free=flags&8!=0;
    let blend=if auto {smooth(0.19,0.92,throttle)} else {1.};
    let thresh=up*if granit{0.446+0.509*blend}else if auto{0.629+0.371*blend}else{1.};
    if gear<gears&&(speed>thresh||((rys||flags&16!=0)&&free&&speed>0.96*up&&rpm>=0.995*red)){return 1}
    if gear<=1{return 0}
    let mut d=if granit{prev*(0.34+0.46*blend)}else if auto{
       (down*0.76+(prev*0.827-down*0.76)*blend).min(prev*(0.51+0.317*blend))
    }else{down};
    if rys&&flags&32!=0&&free&&lock<0.12 {
        let mix=smooth(0.58,0.94,throttle)*(1.-smooth(0.13,0.32,slip));
        d+=(prev*(if gear==2{0.801}else{0.855})-d)*mix;
    }
    if speed<d {-1}else{0}
}
// Solve longitudinal and lateral tyre forces together with rotational inertia.
thread_local!{static RESULT:Cell<[f64;6]>=const {Cell::new([0.;6])};}
#[no_mangle]
pub extern "C" fn sample270(i:usize)->f64 {RESULT.with(|v|v.get()[i])}
#[no_mangle]
pub extern "C" fn tire(load:f64, spin:f64, brake:f64, inertia:f64, radius:f64, forward:f64, denom:f64, stiffness:f64, grip:f64, lat:f64, snow:i32, rear_slide:i32, angle:f64) {
    let(mut lo,mut hi)=(-load,load);
    let(mut omega,mut slip,mut fx,mut fy)=(0.,0.,0.,0.);
    for _ in 0..14 {
        let mid=(lo+hi)*0.5;
        let free=spin-inertia*mid;
        omega=free.signum()*(free.abs()-brake).max(0.);
        slip=(omega*radius-forward)/denom;
        let longitudinal=slip*17.1*stiffness/grip;
        let u=(longitudinal*longitudinal+lat*lat).sqrt();
        let curve=if u<3. {1.-u/3.+u*u/27.}else{(1.-(if snow!=0{0.101}else{0.074})*smooth(3.,10.,u))/u};
        fx=longitudinal*load*curve;
        fy=-lat*load*curve;
        if rear_slide!=0&&u>1.22 {
            let target=load*(if snow!=0{0.37}else{0.296})*(lat*2.37).tanh()*(1.-smooth(0.015,0.149,angle.abs()));
            if target.abs()>fy.abs(){
                fy+=(-target-fy)*smooth(1.22,3.47,u);
                let wall=(load*load-fy*fy).max(0.).sqrt();
                fx=fx.clamp(-wall,wall);
            }
        }
        if fx>mid {lo=mid}else{hi=mid}
    }
    RESULT.with(|v|v.set([omega,slip,fx,fy,0.,0.]));
}
#[no_mangle]
pub extern "C" fn drift(dt:f64, speed:f64, slip:f64, eligible:i32, vd:f64, time:f64, chain:f64, grace:f64, combo:f64, points:f64){
    let t=if eligible!=0 {time+dt}else{0.};
    let (mut c,mut g,mut m,mut p)=(chain,grace,combo,points);
    if t>=0.13{
        c+=dt;g=1.65;m=(1.+(c*2.5).floor()*0.1).min(5.);
        p+=dt*speed*(1.+slip.min(0.62)*15.)*m;
    }else if g>0.{
        g-=dt;if g<=0.||vd<2. {c=0.;g=0.;m=1.}
    }
    RESULT.with(|v|v.set([t,c,g,m,p,p.floor()]))
}
// 0 en route, 1 overshot, 2 brake, 3 hold, 4 issue parcel, 5 completed.
#[no_mangle]
pub extern "C" fn parcel(index:i32,left:f64,kmh:f64,hold:f64,dt:f64)->i32{
    if index>=3{return 5}
    if left>28.{return 0}
    if left< -28.{return 1}
    if kmh.abs()>=3.{return 2}
    let next=hold+dt.clamp(0.,0.1);
    RESULT.with(|v|v.set([next,0.,0.,0.,0.,0.]));
    if next>=2.{4}else{3}
}
#[cfg(test)]
mod tests {
 use super::*;
 #[test] fn drivetrain(){
   assert_eq!(diff(300.,100.,1,1.,100.),33.);
   assert_eq!(engine(1500.,1.,0.5,1000.,2000.,100.,300.,0),300.);
   assert_eq!(motor(0.),1435.);
   assert_eq!(shift(1,6,13.,1.,4500.,5200.,12.,0.,0.,1,0.,0.),1);
 }
 #[test] fn wheels(){
   tire(3000.,30.,0.,0.001,0.35,10.,10.,1.,0.85,0.,1,0,0.);
   assert!(sample270(2)>0.&&sample270(2)<=3000.);
 }
 #[test] fn deliveries(){
   assert_eq!(parcel(0,-29.,0.,1.99,0.08),1);
   assert_eq!(parcel(0,1.,0.,1.99,0.08),4);
   assert_eq!(parcel(3,0.,0.,2.,0.1),5);
 }
}
