/* 実物の形の骨と筋肉（mesh.js）を立体で描き、関節の角度で動かす。
   向き：x 画面の右 / y 上 / z 前。R = 画面の右側の手足。動きは RIG の角度（a→b）。
   キー：腕 ab 横へ, fl 前へ, ho 水平に前へ, er 外へひねる, el 肘, pr 手のひら下, wf 手首曲げ, rd 親指側
     肩甲骨 sx 外へ, sy 上へ, su 上へ回る   脚 hb 横へ, hf 前へ, hr 外へひねる, kn 膝, df つま先上げ, sp 足裏を内へ, fa つま先を内へ
     胴 p* 骨盤, l* 腰, t* 胸, n* 首（x 前へ / z 右へ / y 右へ回る）  br 息  be お腹をへこます */
const Model = (() => {
  const VIEW = {front:[0,0], q:[-28,8], q2:[-24,14], q3:[-34,14], side:[-66,5], back:[180,3], top:[0,62], sac:[150,8], knee:[-20,8], mid:[-8,28], over:[0,60], fore:[-30,24], legs:[-10,16], foot:[-30,22], blade:[-118,6]};
  const RIG = {
    sAdd:{c:["back",0,128,62], h:["scR","scL"], a:{Bfl:12, Bsx:2}, b:{Bfl:-22, Bab:16, Bsx:-3.4}, o:["scap"], tr:["sc",-4,-1,0], two:1},
    sAbd:{c:["back",0,128,62], h:["scR","scL"], a:{Bfl:0, Bsx:-2}, b:{Bfl:48, Bsx:6, tx:6}, o:["scap"], tr:["sc",-4,-1,0], two:1},
    sUp:{c:["back",0,130,66], h:["scR","scL"], b:{Bsy:7}, o:["scap","clav"], tr:["sc",0,5,0], two:1},
    sDown:{c:["back",0,130,66], h:["scR","scL"], a:{Bsy:5}, b:{Bsy:-4}, o:["scap","clav"], tr:["sc",0,-6,0], two:1},
    sURot:{c:["back",8,140,100], h:["scR"], k:["uaR","faR","haR"], b:{Rab:155, Rsu:50}, o:["scap"], tr:["sc",-1,-9,0]},
    sDRot:{c:["back",8,140,100], h:["scR"], k:["uaR","faR","haR"], a:{Rab:150, Rsu:48}, b:{Rab:4, Rsu:-10}, o:["scap"], tr:["sc",-1,-9,0]},
    sAT:{c:["blade",6,126,60], h:["scR"], b:{Rti:20, Rsy:-.8, Rel:40}},
    sPT:{c:["blade",6,126,60], h:["scR"], a:{Rti:14}, b:{Rti:-12}},
    tFlex:{c:["side",8,118,100], h:["chest","waist"], k:["head","neck","pelvis"], b:{px:14, lx:20, tx:25, nx:28, Bfl:52}, tr:["ch",0,24,-6], o:["spine"]},
    tExt:{c:["side",0,122,100], h:["chest","waist"], k:["head","neck"], b:{px:-4, lx:-15, tx:-15, nx:-22}, tr:["ch",0,22,8], o:["spine"]},
    tSide:{c:["front",4,124,92], h:["chest","waist"], k:["head","neck"], b:{lz:20, tz:26, nz:8}, tr:["ch",0,25,8], o:["spine"]},
    tRot:{c:["q2",0,122,92], h:["chest","waist"], k:["head","neck","uaR","uaL","faR","faL","haR","haL"], b:{ly:7, ty:33, ny:6}, tr:["ch",10,16,8]},
    pAnt:{c:["side",0,100,74], h:["pelvis"], k:["waist"], b:{px:24, lx:-30, tx:6}, tr:["pe",0,12,7], o:["spine"]},
    pPost:{c:["side",0,100,74], h:["pelvis"], k:["waist"], b:{px:-22, lx:26, tx:-4}, tr:["pe",0,12,7], o:["spine"]},
    pSide:{c:["front",0,92,92], h:["pelvis"], k:["waist","thR","shR","ftR"], b:{pz:13, lz:15, tz:-2}, tr:["pe",15,8,2], o:["spine"]},
    pRot:{c:["q2",0,92,84], h:["pelvis"], k:["waist"], b:{py:30, ly:-26, ty:-4}, tr:["pe",9,4,8]},
    cSide:{c:["front",3,130,74], h:["chest"], k:["head","neck","uaR","uaL","faR","faL"], b:{tz:24}, o:["ribs"], tr:["ch",0,25,8]},
    cFlex:{c:["side",4,130,74], h:["chest"], k:["head","neck","uaR","faR"], b:{tx:26, nx:12, Bfl:20}, o:["ribs"], tr:["ch",0,22,9]},
    cRot:{c:["q2",0,130,74], h:["chest"], k:["head","neck","uaR","uaL","faR","faL"], b:{ty:33}, o:["ribs"], tr:["ch",9,14,9]},
    cExt:{c:["side",-2,130,74], h:["chest"], k:["head","neck","uaR","faR"], b:{tx:-18, nx:-6}, o:["ribs"], tr:["ch",0,20,10]},
    cTwist:{c:["q2",0,130,74], h:["chest"], k:["head","neck","uaR","uaL","faR","faL"], b:{ty:26, tz:-17}, o:["ribs"], tr:["ch",13,8,6]},
    nFlex:{c:["side",3,148,56], h:["head","neck"], k:[], b:{nx:58}, tr:["he",0,14,9]},
    nExt:{c:["side",-3,148,56], h:["head","neck"], k:["chest"], b:{nx:-50, tx:-5}, tr:["he",0,14,9]},
    nSide:{c:["front",2,148,56], h:["head","neck"], k:[], b:{nz:46}, tr:["he",0,19,4]},
    nRot:{c:["q2",0,148,56], h:["head","neck"], k:[], b:{ny:60}, tr:["he",0,8,12]},
    aFlex:{c:["side",12,144,128], h:["uaR","faR","haR"], k:["scR"], b:{Rfl:155, tx:-4}, o:["scap"], tr:["fa",0,-22,0]},
    aExt:{c:["side",-12,120,100], h:["uaR","faR","haR"], k:["scR"], a:{Rfl:100}, b:{Rfl:-42, Rsx:-3}, o:["scap"], tr:["fa",0,-22,0]},
    aAdd:{c:["front",4,122,84], h:["uaR","faR","haR"], k:["scR"], a:{Rab:105, Rfl:8}, b:{Rab:-22, Rfl:22}, tr:["fa",0,-22,0]},
    aAbd:{c:["front",16,144,124], h:["uaR","faR","haR"], k:["scR"], b:{Rab:152}, o:["scap"], tr:["fa",0,-22,0]},
    aHF:{c:["top",18,130,96], h:["uaR","faR","haR"], k:["scR"], a:{Rab:88}, b:{Rab:88, Rho:122, Rsx:5}, tr:["fa",0,-22,0]},
    aHE:{c:["top",24,134,100], h:["uaR","faR","haR"], k:["scR"], a:{Rab:88, Rho:70}, b:{Rab:88, Rho:-28, Rsx:-5}, tr:["fa",0,-22,0]},
    aIR:{c:["mid",10,124,66], h:["uaR","faR","haR"], k:["scR"], a:{Rel:90, Rer:10}, b:{Rel:90, Rer:-76}, tr:["fa",0,-24,0]},
    aER:{c:["mid",18,122,72], h:["uaR","faR","haR"], k:["scR"], a:{Rel:90, Rer:-20}, b:{Rel:90, Rer:62, Rsx:-3}, tr:["fa",0,-24,0]},
    wFlex:{c:["side",27,107,54], h:["haR"], k:[], a:{Rel:86, Rpr:90}, b:{Rel:86, Rpr:90, Rwf:86}, tr:["ha",0,-16,0]},
    wExt:{c:["side",27,114,54], h:["haR"], k:[], a:{Rel:86, Rpr:90}, b:{Rel:86, Rpr:90, Rwf:-68}, tr:["ha",0,-16,0]},
    wRad:{c:["over",20,112,44,34], h:["haR"], k:[], a:{Rel:86, Rpr:90}, b:{Rel:86, Rpr:90, Rrd:25}, tr:["ha",0,-17,0]},
    wUln:{c:["over",20,112,44,34], h:["haR"], k:[], a:{Rel:86, Rpr:90}, b:{Rel:86, Rpr:90, Rrd:-50}, tr:["ha",0,-17,0]},
    fSup:{c:["fore",20,112,46,24], h:["haR"], k:[], a:{Rel:82, Rpr:84}, b:{Rel:82, Rpr:-84}, o:["fore"], tr:["ha",0,-9,6]},
    fPro:{c:["fore",20,112,46,24], h:["haR"], k:[], a:{Rel:82, Rpr:-84}, b:{Rel:82, Rpr:84}, o:["fore"], tr:["ha",0,-9,6]},
    lExt:{c:["side",-12,64,146], h:["thR","shR","ftR"], k:["pelvis"], b:{Rhf:-22, px:7, lx:-8}, tr:["sh",0,-38,0]},
    lAbd:{c:["front",18,64,148], h:["thR","shR","ftR"], k:["pelvis"], b:{Rhb:46, pz:4, lz:4}, tr:["sh",0,-38,0]},
    lER:{c:["legs",4,46,108], h:["thR","shR","ftR"], k:[], b:{Rhr:45}, o:["cap"], tr:["ft",0,-5,17]},
    lFlex:{c:["side",16,74,146], h:["thR","shR","ftR"], k:["pelvis"], b:{Rhf:115, Rkn:100, px:-10, lx:8}, tr:["th",0,-41,0]},
    lAdd:{c:["front",0,64,140], h:["thR","shR","ftR"], k:[], a:{Rhb:14, Rhf:12}, b:{Rhb:-22, Rhf:16}, tr:["sh",0,-38,0]},
    lIR:{c:["legs",4,46,108], h:["thR","shR","ftR"], k:[], b:{Rhr:-44}, o:["cap"], tr:["ft",0,-5,17]},
    kFlex:{c:["side",22,62,128], h:["shR","ftR"], k:[], a:{Rhf:72, Rkn:6}, b:{Rhf:72, Rkn:130}, o:["cap"], tr:["sh",0,-38,0]},
    kExt:{c:["side",34,68,132], h:["shR","ftR"], k:[], a:{Rhf:76, Rkn:96}, b:{Rhf:76, Rkn:0}, o:["cap"], tr:["sh",0,-38,0]},
    kPlan:{c:["side",38,16,58], h:["ftR"], k:[], a:{Rhf:26, Rkn:4}, b:{Rhf:26, Rkn:4, Rdf:-45}, tr:["ft",0,-5,17]},
    kDors:{c:["side",38,20,58], h:["ftR"], k:[], a:{Rhf:26, Rkn:4, Rdf:-8}, b:{Rhf:26, Rkn:4, Rdf:20}, tr:["ft",0,-5,17]},
    oSup:{c:["foot",9,12,34,6], h:["ftR"], k:[], b:{Rsp:30}, tr:["ft",-4,-4,12]},
    oPro:{c:["foot",9,12,34,6], h:["ftR"], k:["shR"], b:{Rsp:-20}, tr:["ft",4,-4,12]},
    oAdd:{c:["foot",9,12,34,6], h:["ftR"], k:[], b:{Rfa:20}, tr:["ft",0,-4,17]},
    oAbd:{c:["foot",10,12,34,6], h:["ftR"], k:[], b:{Rfa:-10}, tr:["ft",0,-4,17]},
    oInv:{c:["foot",9,12,34,6], h:["ftR"], k:[], b:{Rsp:30, Rfa:20, Rdf:-26}, tr:["ft",0,-4,17]},
    oEv:{c:["foot",10,14,34,6], h:["ftR"], k:[], b:{Rsp:-20, Rfa:-10, Rdf:18}, tr:["ft",3,-4,16]},
    plH:{c:["q3",0,88,186], h:[], k:["chest","head","neck","uaR","uaL","faR","faL","haR","haL"], b:{ty:34, ly:10, ny:10}, o:["plH"], tr:["ch",10,16,9]},
    plS:{c:["q3",0,88,186], h:[], k:["uaR","faR","haR","thR","shR","ftR"], b:{Rfl:120, Rhf:50, Rkn:20}, o:["plS"], tr:["fa",0,-22,0]},
    plF:{c:["q3",4,88,186], h:[], k:["uaR","faR","haR","thR","shR","ftR"], b:{Rab:120, Rhb:32}, o:["plF"], tr:["fa",0,-22,0]},
    eFlex:{c:["side",8,122,70], h:["faR","haR"], k:[], a:{Rel:4, Rpr:-60}, b:{Rel:142, Rpr:-80}, tr:["fa",0,-22,0]},
    eExt:{c:["side",10,122,70], h:["faR","haR"], k:[], a:{Rfl:18, Rel:122}, b:{Rfl:18, Rel:0}, tr:["fa",0,-22,0]},
    brIn:{c:["q",0,126,74], h:["chest"], k:["waist"], b:{br:1}, o:["ribs"], tr:["ch",15,8,2]},
    brOut:{c:["q",0,126,74], h:["chest"], k:["waist"], a:{br:1}, b:{br:-.5, be:.6}, o:["ribs"], tr:["ch",15,8,2]},
    belly:{c:["side",2,110,70], h:["waist"], k:[], a:{be:-.6}, b:{be:1}, tr:["lu",0,7,8]},
  };

  RIG.siN = {c:["sac",0,86,50], b:{si:11}};
  /* 課題の図に合わせた形（名前の後ろに * ）。筋肉の説明用の形とは、始めの姿勢が違う */
  RIG["aExt*"] = {...RIG.aExt, a:{}, b:{Rfl:-46, Rsx:-3}};
  RIG["aAdd*"] = {...RIG.aAdd, a:{Rab:48, Rfl:4}};
  RIG["lER*"] = {c:["knee",6,66,110], a:{Rhf:80, Rkn:90}, b:{Rhf:80, Rkn:90, Rhr:45}};
  RIG["lIR*"] = {c:["knee",8,66,110], a:{Rhf:80, Rkn:90}, b:{Rhf:80, Rkn:90, Rhr:-45}};
  Object.assign(RIG.sAdd.b, {tx:-5}); Object.assign(RIG.aIR.b, {Rsx:2}); Object.assign(RIG.lAdd.b, {pz:-3}); Object.assign(RIG.aHE.b, {tx:-3}); Object.assign(RIG.cRot.b, {Rsx:-2.5, Lsx:2}); Object.assign(RIG.cExt.b, {Bsx:-2}); Object.assign(RIG.cFlex.b, {Bsx:3});
  /* 角度ごとの、動く時間（0〜1）。書いていない角度は最初から最後まで動く */
  const WIN = {
    sAdd:{tx:[.7,1]}, sAbd:{Bfl:[.2,1], tx:[.5,1]}, sURot:{Rsu:[.2,1]}, tFlex:{nx:[0,.35], tx:[.2,.62], lx:[.5,.88], px:[.8,1], Bfl:[.2,1]}, tExt:{nx:[0,.35], tx:[.2,.65], lx:[.55,.9], px:[.85,1]}, tSide:{nz:[0,.3], tz:[.15,.7], lz:[.6,1]}, tRot:{ty:[0,.85], ly:[.7,1]},
    pAnt:{px:[0,.7], lx:[.25,.9], tx:[.8,1]}, pPost:{px:[0,.7], lx:[.25,.9], tx:[.8,1]}, pSide:{pz:[0,.7], lz:[.25,.9]}, pRot:{py:[0,.75], ly:[.2,.9], ty:[.75,1]},
    cFlex:{tx:[0,.8], Bsx:[.65,1], Bfl:[.5,1]}, cExt:{tx:[0,.85], Bsx:[.7,1]}, cRot:{ty:[0,.85], Rsx:[.7,1], Lsx:[.7,1]}, cTwist:{ty:[0,.7], tz:[.45,1]}, nExt:{nx:[0,.85], tx:[.7,1]},
    aFlex:{tx:[.8,1]}, aExt:{Rsx:[.5,1]}, "aExt*":{Rsx:[.5,1]}, aHF:{Rsx:[.4,1]}, aHE:{Rsx:[.4,1], tx:[.6,1]}, aIR:{Rsx:[.6,1]}, aER:{Rsx:[.6,1]},
    lExt:{Rhf:[0,.75], px:[.5,.85], lx:[.7,1]}, lAbd:{Rhb:[0,.8], pz:[.55,.9], lz:[.75,1]}, lFlex:{Rhf:[0,.8], Rkn:[.25,.75], px:[.6,.9], lx:[.75,1]}, lAdd:{pz:[.6,1]},
    oInv:{Rfa:[0,.4], Rsp:[.3,.75], Rdf:[.65,1]}, oEv:{Rfa:[0,.4], Rsp:[.3,.75], Rdf:[.65,1]},
  };

  /* ---------- 行列 ---------- */
  const D = Math.PI / 180, I = [1,0,0, 0,1,0, 0,0,1];
  const mul = (a, b) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r.push(a[i*3]*b[j] + a[i*3+1]*b[3+j] + a[i*3+2]*b[6+j]); return r; };
  const all = (...m) => m.reduce(mul);
  const rx = d => { const c = Math.cos(d*D), s = Math.sin(d*D); return [1,0,0, 0,c,-s, 0,s,c]; };
  const ry = d => { const c = Math.cos(d*D), s = Math.sin(d*D); return [c,0,s, 0,1,0, -s,0,c]; };
  const rz = d => { const c = Math.cos(d*D), s = Math.sin(d*D); return [c,-s,0, s,c,0, 0,0,1]; };
  const T = m => [m[0],m[3],m[6], m[1],m[4],m[7], m[2],m[5],m[8]];
  const rot = (m, p) => [m[0]*p[0]+m[1]*p[1]+m[2]*p[2], m[3]*p[0]+m[4]*p[1]+m[5]*p[2], m[6]*p[0]+m[7]*p[1]+m[8]*p[2]];
  const add = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]], sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
  const norm = a => { const l = Math.hypot(...a) || 1; return [a[0]/l, a[1]/l, a[2]/l]; };
  const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const around = (axis, deg) => { const [x, y, z] = norm(axis), c = Math.cos(deg*D), s = Math.sin(deg*D), t = 1 - c; return [t*x*x+c, t*x*y-s*z, t*x*z+s*y, t*x*y+s*z, t*y*y+c, t*y*z-s*x, t*x*z-s*y, t*y*z+s*x, t*z*z+c]; };

  /* 剛体の動き {m, t}：v' = m v + t */
  const ID = {m: I, t: [0,0,0]};
  const move = (F, p) => add(rot(F.m, p), F.t);
  const at = (parent, j, m) => ({m: mul(parent.m, m), t: sub(move(parent, j), rot(mul(parent.m, m), j))});   // 親の中で、点 j を中心に m 回す
  const place = (m, j, to) => ({m, t: sub(to, rot(m, j))});   // 向き m、点 j を to へ

  const flat = p => { const o = {}; for (const k in p || {}) if (k[0] === "B") { o["R" + k.slice(1)] = p[k]; o["L" + k.slice(1)] = p[k]; } else o[k] = p[k]; return o; };
  const REST = flat({Bab:9, Bel:6, Bhb:2, Bpr:-90});
  function pose(id, t, mirror) {
    const r = RIG[id]; let a = Object.assign({}, REST, flat(r.a)), b = Object.assign({}, REST, flat(r.b));
    if (mirror) { const sw = o => { const q = {}; for (const k in o) q[k[0] === "R" ? "L" + k.slice(1) : k[0] === "L" ? "R" + k.slice(1) : k] = /^[pltn][yz]$/.test(k) ? -o[k] : o[k]; return q; }; a = sw(a); b = sw(b); }
    const o = {}, w = {}; for (const [k, v] of Object.entries(WIN[id] || {})) for (const q of k[0] === "B" ? ["R" + k.slice(1), "L" + k.slice(1)] : [k]) w[mirror && q[0] === "R" ? "L" + q.slice(1) : mirror && q[0] === "L" ? "R" + q.slice(1) : q] = v;
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const u = a[k] ?? 0, v = b[k] ?? 0, z = w[k], e = z ? Math.min(1, Math.max(0, (t - z[0]) / (z[1] - z[0]))) : t; o[k] = u + (v - u) * e; }
    return o;
  }

  const J = MESH.joints; MESH.segs.push("sac");
  /* 角度 → 骨ごとの動き。背骨は1個ずつ少しずつ曲げる */
  const keys = id => Object.keys(Object.assign({}, RIG[id].a, RIG[id].b));
  const isBoth = id => !keys(id).some(k => k[0] === "R") || keys(id).some(k => k[0] === "L");   // 左右の骨が、どちらも動く
  const isSkew = id => keys(id).some(k => /^[pltn][yz]$/.test(k));   // 横に曲げる・ひねる：骨は左右とも動くが、働く筋肉は片側
  function frames(P) {
    const g = k => P[k] || 0, F = {};
    F.pe = at(ID, J.pe, all(ry(g("py")), rz(g("pz")), rx(g("px"))));
    F.sac = at(F.pe, [0, 88, 4.6], rx(g("si")));   // 仙腸関節の小さな動き。仙骨と尾骨だけ
    let f = F.pe;
    for (let i = 5; i >= 1; i--) f = F["L" + i] = at(f, J["L" + i], all(ry(g("ly")/5), rz(-g("lz")/5), rx(g("lx")/5)));
    for (let i = 12; i >= 1; i--) f = F["T" + i] = at(f, J["T" + i], all(ry(g("ty")/12), rz(-g("tz")/12), rx(g("tx")/12)));
    for (let i = 7; i >= 2; i--) f = F["C" + i] = at(f, J["C" + i], all(ry(g("ny")*.4/6), rz(-g("nz")*.7/6), rx(g("nx")*.6/6)));
    f = F.C1 = at(f, J.C1, all(ry(g("ny")*.5), rz(-g("nz")*.15), rx(g("nx")*.2)));
    F.head = at(f, J.head, all(ry(g("ny")*.1), rz(-g("nz")*.15), rx(g("nx")*.2)));
    const br = g("br");
    for (let i = 1; i <= 12; i++) F["rib" + i] = at(F["T" + i], J["rib" + i], rx(-br * (i < 6 ? 7 : 6)));
    F.st = {m: F.T5.m, t: add(F.T5.t, rot(F.T5.m, [0, br * 1.6, br * 1.4]))};
    const A = F.T3;   // 肩の土台（胸の上のほう）
    for (const S of ["R", "L"]) {
      const s = S === "R" ? 1 : -1, v = k => g(S + k), up = Math.max(v("ab") - 9, v("fl"), 0), su = P[S + "su"] ?? Math.max(0, (up - 30) / 3);
      const sm = all(rz(su * s), ry(-v("sx") * 2.6 * s), rx(v("ti")));
      const scap = F["scap" + S] = place(mul(A.m, sm), J["scap" + S], move(A, add(J["scap" + S], [s * v("sx"), v("sy"), Math.max(0, v("sx")) * 1.1])));
      const sc = move(A, J["sc" + S]), from = norm(sub(move(A, J["ac" + S]), sc)), to = norm(sub(move(scap, J["ac" + S]), sc));
      const ax = cross(from, to), sin = Math.hypot(...ax), cm = mul(sin > 1e-4 ? around(ax, Math.asin(Math.min(1, sin)) / D) : I, A.m);
      F["clav" + S] = place(cm, J["sc" + S], sc);
      const um = all(ry(-v("ho") * s), rz(v("ab") * s), rx(-v("fl")), ry(v("er") * s)), hum = F["hum" + S] = place(all(A.m, um, T(rz(9 * s))), J["sh" + S], move(scap, J["sh" + S]));
      const ulna = F["ulna" + S] = at(hum, J["el" + S], rx(-(v("el") - 6)));
      const turn = around(sub(J["radTop" + S], J["ulnaBot" + S]), -(v("pr") + 90) * s);
      F["rad" + S] = at(ulna, J["radTop" + S], turn);
      F["hand" + S] = at(F["rad" + S], J["wr" + S], all(ry(90 * s), rz(-v("wf") * s), rx(-v("rd")), ry(-90 * s)));
      const th = F["fem" + S] = place(all(rz(v("hb") * s), rx(-v("hf")), ry(v("hr") * s), T(rz(2 * s))), J["hip" + S], move(F.pe, J["hip" + S]));
      const tib = F["tib" + S] = at(th, J["knee" + S], rx(v("kn")));
      F["pat" + S] = at(th, J["knee" + S], rx(v("kn") * .62));
      F["foot" + S] = at(tib, J["ank" + S], all(rx(-v("df")), ry(-v("fa") * s), rz(-v("sp") * s)));
      F["toe" + S] = at(F["foot" + S], J["toe" + S], rx(Math.min(0, v("df")) * .7));
    }
    return F;
  }

  /* 剛体の動き → [回転の四元数 x,y,z,w, 移動をまとめた四元数 x,y,z,w] */
  function dual(f) {
    const [a,b,c, d,e,g, h,i,j] = f.m, tr = a + e + j; let x, y, z, w, s;
    if (tr > 0) { s = 2*Math.sqrt(1+tr); w = s/4; x = (i-g)/s; y = (c-h)/s; z = (d-b)/s; }
    else if (a > e && a > j) { s = 2*Math.sqrt(1+a-e-j); w = (i-g)/s; x = s/4; y = (b+d)/s; z = (c+h)/s; }
    else if (e > j) { s = 2*Math.sqrt(1+e-a-j); w = (c-h)/s; x = (b+d)/s; y = s/4; z = (g+i)/s; }
    else { s = 2*Math.sqrt(1+j-a-e); w = (d-b)/s; x = (c+h)/s; y = (g+i)/s; z = s/4; }
    const [u, v, q] = f.t;
    return [x, y, z, w, (u*w + v*z - q*y)/2, (-u*z + v*w + q*x)/2, (u*y - v*x + q*w)/2, (-u*x - v*y - q*z)/2];
  }

  /* ---------- 描画 ---------- */
  const VS = `#version 300 es
  in vec3 p; in vec3 n; in vec4 bi; in vec4 bw; in float jm;
  uniform vec4 uQ[140]; uniform mat3 uV; uniform vec3 uC; uniform vec2 uS; uniform float uDrop; uniform float uSq;
  out vec3 vN; out float vZ; out float vM;
  vec3 turn(vec4 q, vec3 v){ return v + 2.*cross(q.xyz, cross(q.xyz, v) + q.w*v); }
  void main(){
    ivec4 k = ivec4(bi+.5); vec4 t = bw/dot(bw, vec4(1.));
    vec3 q = p*.01; q.xz = mix(q.xz, vec2(0.,6.), uSq); q.y -= uDrop;
    // 回転と移動をまとめて混ぜる。大きく回る関節でも筋肉がつぶれない
    vec4 first = uQ[k[0]*2], r = vec4(0.), d = vec4(0.);
    for (int i = 0; i < 4; i++) if (t[i] > 0.) { float s = dot(first, uQ[k[i]*2]) < 0. ? -t[i] : t[i]; r += uQ[k[i]*2]*s; d += uQ[k[i]*2+1]*s; }
    float len = length(r); r /= len; d /= len;
    vec3 v = turn(r, q) + 2.*(r.w*d.xyz - d.w*r.xyz + cross(r.xyz, d.xyz));
    vN = uV*turn(r, n); vM = jm;
    vec3 e = uV*(v-uC); vZ = e.z;
    gl_Position = vec4(e.x*uS.x, e.y*uS.y, -e.z/400., 1.);
  }`;
  const FS = `#version 300 es
  precision mediump float;
  in vec3 vN; in float vZ; in float vM; uniform vec3 uHot; uniform vec4 uColor; uniform int uPick; uniform float uFlat; out vec4 o;
  void main(){
    if (uPick == 1) { o = uColor; return; }
    if (uPick == 3 && vM < .5) discard;
    if (uPick == 2) { float a = smoothstep(.3, .7, vM)*uColor.a; o = vec4(uHot*a, a); return; }   // 陰にある関節の面を透かして見せる
    vec3 n = normalize(vN); if (n.z < 0.) n = -n;
    float key = max(dot(n, normalize(vec3(-.45,.55,.7))), 0.), fill = max(dot(n, normalize(vec3(.8,.1,.5))), 0.);
    float l = .40 + .12*(n.y*.5+.5) + .48*key + .14*fill;
    l *= mix(.52, 1., smoothstep(0., .55, n.z));          // 縁を少し暗くして、形の境目を出す
    l *= clamp(1. + vZ*.0045, .82, 1.08);                  // 奥は少し暗く
    vec3 c = mix(uColor.rgb, uHot, smoothstep(.3, .7, vM)) * mix(l, 1., uFlat) + vec3(.10) * pow(key, 24.);
    o = vec4(c * uColor.a, uColor.a);
  }`;

  const COL = {bone:[.89,.85,.75], cart:[.80,.84,.86], ctx:[.60,.62,.64], faint:[.86,.83,.74], muscle:[.70,.40,.36], sel:[.86,.13,.09], near1:[.10,.34,.66], near2:[.33,.58,.84], near3:[.60,.77,.92], joint:[.98,.60,.10], hold:[.93,.62,.55], rest:[.80,.64,.60], from:[.10,.36,.78], to:[.02,.55,.36], H:[.90,.36,.44], S:[.22,.66,.54], F:[.93,.74,.16]};
  /* 1つの筋肉の中で、働く部分だけを分ける（体を起こした元の形での位置） */
  const PART = {"trap:u":(x,y) => y > 135.6, "trap:m":(x,y) => y <= 135.6 && y > 130.6, "trap:l":(x,y) => y <= 130.6, "delt:a":(x,y,z) => z > 8.6, "delt:m":(x,y,z) => z <= 8.6 && z > 5, "delt:p":(x,y,z) => z <= 5, "gmax:u":(x,y) => y > 82, "gmax:l":(x,y) => y <= 82, "gmed:a":(x,y,z) => z > 6, "gmed:p":(x,y,z) => z <= 6, "serr:u":(x,y) => y > 124, "serr:l":(x,y) => y <= 124, "pec:u":(x,y) => y > 128.5, "pec:l":(x,y) => y <= 128.5};
  const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };

  /* 重みを「骨4つ＋割合4つ」の形にそろえる。元が [骨a, 骨b, aの割合] の部品は2つだけ使う */
  function weights4(w, count) {
    if (w.length === count * 8) return w;
    const o = new Uint8Array(count * 8);
    for (let i = 0; i < count; i++) o.set([w[i*3], w[i*3+1], 0, 0, w[i*3+2], 255 - w[i*3+2], 0, 0], i*8);
    return o;
  }
  function create(cv) {
    const gl = cv.getContext("webgl2", {antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false});
    if (!gl) return null;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s)); return s; };
    const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pg)); gl.useProgram(pg);
    const U = Object.fromEntries(["uQ","uV","uC","uS","uDrop","uSq","uColor","uPick","uFlat","uHot"].map(k => [k, gl.getUniformLocation(pg, k)]));
    const parts = MESH.parts.map((d, no) => {
      const v = new Int16Array(bytes(d.v)), f = new Uint16Array(bytes(d.f)), w = new Uint8Array(bytes(d.w)).map((q, i) => (d.i === "sacrum" || d.i === "coccyx") && i % 3 < 2 ? MESH.segs.length - 1 : q), n = new Float32Array(v.length), c = [0,0,0], lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9];
      for (let i = 0; i < f.length; i += 3) {
        const a = f[i]*3, b = f[i+1]*3, e = f[i+2]*3, x1 = v[b]-v[a], y1 = v[b+1]-v[a+1], z1 = v[b+2]-v[a+2], x2 = v[e]-v[a], y2 = v[e+1]-v[a+1], z2 = v[e+2]-v[a+2];
        const nx = y1*z2-z1*y2, ny = z1*x2-x1*z2, nz = x1*y2-y1*x2;
        for (const k of [a, b, e]) { n[k] += nx; n[k+1] += ny; n[k+2] += nz; }
      }
      for (let i = 0; i < v.length; i += 3) { const l = Math.hypot(n[i], n[i+1], n[i+2]) || 1; for (let k = 0; k < 3; k++) { n[i+k] /= l; const q = v[i+k]*.01; c[k] += q; lo[k] = Math.min(lo[k], q); hi[k] = Math.max(hi[k], q); } }
      const count = v.length / 3; for (let k = 0; k < 3; k++) c[k] /= count;
      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      const buf = (name, data, type, size = 3, stride = 0, off = 0) => { const b = gl.createBuffer(), loc = gl.getAttribLocation(pg, name); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, type, false, stride, off); };
      const w4 = weights4(w, count);
      buf("p", v, gl.SHORT); buf("n", n, gl.FLOAT); buf("bi", w4, gl.UNSIGNED_BYTE, 4, 8, 0); buf("bw", w4, gl.UNSIGNED_BYTE, 4, 8, 4);
      const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, f, gl.STATIC_DRAW);
      // 左右のある部品は、頂点の重みが付いた骨で動く。中心は代表の骨で動かす
      // 筋肉は2つ以上の骨にまたがって伸びるので、真ん中は表面の点をいくつか動かして求める
      const pins = d.k === "m" ? Array.from({length: 24}, (_, j) => { const i = j * count / 24 | 0; return [[v[i*3]*.01, v[i*3+1]*.01, v[i*3+2]*.01], [0,1,2,3].filter(q => w4[i*8+4+q]).map(q => [MESH.segs[w4[i*8+q]], w4[i*8+4+q]])]; }) : null;
      return {no, v, pins, masks: {}, id: d.i, side: d.s, kind: d.k, deep: d.d, vao, len: f.length, c, lo, hi, seg: MESH.segs[w[0]], vol: (hi[0]-lo[0])*(hi[1]-lo[1])*(hi[2]-lo[2])};
    });
    /* 部品の一部だけに色をつける：頂点ごとの印を、必要になったときに作る */
    const JM = gl.getAttribLocation(pg, "jm");
    function mark(p, key) {
      gl.bindVertexArray(p.vao);
      if (!key) { gl.disableVertexAttribArray(JM); gl.vertexAttrib1f(JM, 0); return; }
      if (!p.masks[key]) {
        const a = new Uint8Array(p.v.length / 3), f = PART[key];
        if (key.startsWith("@")) for (const i of touching(p, key)) a[i] = 255; else if (f) for (let i = 0; i < a.length; i++) a[i] = f(p.v[i*3]*.01, p.v[i*3+1]*.01, p.v[i*3+2]*.01) ? 255 : 0; else for (const j of key.split("+")) for (const i of FACES[j].mask[p.no] || []) a[i] = 255;
        gl.bindBuffer(gl.ARRAY_BUFFER, p.masks[key] = gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, p.masks[key]); gl.enableVertexAttribArray(JM); gl.vertexAttribPointer(JM, 1, gl.UNSIGNED_BYTE, true, 0, 0);
    }
    /* 筋肉が付く所：骨の表面のうち、筋肉に触れている頂点。key = @筋肉:o か i:左右。
       どの骨に付くかは book.js が決める。広がりは形から出した目安 */
    const hits = {}, NEAR = {trap: .3, pmin: .3, serr: .35, subs: .5, isp: .5};
    function touching(p, key) {
      const k = key + p.no; if (hits[k]) return hits[k];
      const [id, end, side] = key.slice(1).split(":"), R = (NEAR[id] || .6) * 100, C = 100, grid = new Map(), at3 = (x, y, z) => x + "," + y + "," + z, out = [];
      for (const m of parts) if (m.id === id && m.kind === "m" && (!m.side || m.side === side)) for (let i = 0; i < m.v.length; i += 3) { const q = at3(m.v[i]/C|0, m.v[i+1]/C|0, m.v[i+2]/C|0); if (!grid.has(q)) grid.set(q, []); grid.get(q).push([m.v[i], m.v[i+1], m.v[i+2]]); }
      if (id === "tfl" && end === "i") {   // 長い膜（腸脛靱帯）は形のデータに無いので、着く所＝すねの外側の出っぱりを直に選ぶ
        let top = -1e9, far = 0; for (let i = 0; i < p.v.length; i += 3) { top = Math.max(top, p.v[i+1]); far = Math.max(far, Math.abs(p.v[i])); }
        for (let i = 0; i < p.v.length; i += 3) if (p.v[i+1] > top - 380 && p.v[i+1] < top - 80 && Math.abs(p.v[i]) > far - 130) out.push(i/3);
        return hits[k] = out;
      }
      const edge = {}; if (id === "serr" && end === "i") for (let i = 0; i < p.v.length; i += 3) { const y = p.v[i+1]/100|0; edge[y] = Math.min(edge[y] ?? 1e9, Math.abs(p.v[i])); }   // 前鋸筋は、肩甲骨の内側の縁だけに付く
      for (let i = 0; i < p.v.length; i += 3) {
        const x = p.v[i], y = p.v[i+1], z = p.v[i+2]; if (edge[y/100|0] !== undefined && Math.abs(x) - edge[y/100|0] > 110) continue;
        let ok = false; for (let a = -1; a < 2 && !ok; a++) for (let b = -1; b < 2 && !ok; b++) for (let c = -1; c < 2 && !ok; c++) for (const q of grid.get(at3((x/C|0)+a, (y/C|0)+b, (z/C|0)+c)) || []) if ((q[0]-x)**2 + (q[1]-y)**2 + (q[2]-z)**2 < R*R) { ok = true; break; }
        if (ok) out.push(i/3);
      }
      return hits[k] = out;
    }
    /* 起始と停止の真ん中。姿勢 P のときの位置で返す */
    function ends(att, P) {
      const FF = frames(P), mid = (list, e) => { let n = 0, s = [0,0,0]; for (const p of parts) if (list.includes(p.id) && (!p.side || p.side === att.side)) { const h = touching(p, `@${att.id}:${e}:${att.side}`); if (!h.length) continue; const c = [0,0,0]; for (const i of h) for (let a = 0; a < 3; a++) c[a] += p.v[i*3+a]*.01/h.length; const q = move(FF[p.seg] || ID, c); for (let a = 0; a < 3; a++) s[a] += q[a]*h.length; n += h.length; } return n ? s.map(v => v/n) : null; };
      return [mid(att.ob, "o"), mid(att.ib, "i")];
    }
    /* 体を分ける3つの面 */
    const sheet = pts => { const vao = gl.createVertexArray(), b = gl.createBuffer(), loc = gl.getAttribLocation(pg, "p"); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Int16Array(pts.flat().map(q => q * 100)), gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 3, gl.SHORT, false, 0, 0); return vao; };
    const SHEET = {H: sheet([[-44,96,-34],[44,96,-34],[44,96,48],[-44,96,48]]), S: sheet([[0,-6,-40],[0,-6,56],[0,172,56],[0,172,-40]]), F: sheet([[-44,-6,7],[44,-6,7],[44,172,7],[-44,172,7]])};
    function drawPlane(k) {
      uq.set([0,0,0,1, 0,0,0,0]); gl.uniform4fv(U.uQ, uq); gl.bindVertexArray(SHEET[k]);
      const at4 = (n, ...v) => gl.vertexAttrib4f(gl.getAttribLocation(pg, n), ...v); at4("bi", 0,0,0,0); at4("bw", 1,0,0,0); at4("n", 0,0,1,0); gl.vertexAttrib1f(JM, 0);
      gl.uniform1f(U.uDrop, 0); gl.uniform1f(U.uSq, 0); gl.uniform1f(U.uFlat, 1); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      gl.uniform4fv(U.uColor, [...COL[k], .34]); gl.drawArrays(gl.TRIANGLE_FAN, 0, 4); gl.uniform4fv(U.uColor, [...COL[k], 1]); gl.drawArrays(gl.LINE_LOOP, 0, 4);
      gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1f(U.uFlat, 0);
    }
    gl.bindVertexArray(null); gl.enable(gl.DEPTH_TEST);

    const cam = {yaw: 0, pit: 0, c: [0, 79, 8], h: 174};
    const uq = new Float32Array(140 * 4);
    let size = [0, 0], scale = 1, F = null;
    function bones(P) {
      F = frames(P);
      MESH.segs.forEach((k, i) => uq.set(dual(F[k] || ID), i*8));
      gl.uniform4fv(U.uQ, uq);
    }
    const viewM = () => mul(rx(cam.pit), ry(cam.yaw));
    function resize() {
      const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2.5, devicePixelRatio || 1);
      if (cv.width !== Math.round(w*dpr) || cv.height !== Math.round(h*dpr)) { cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr); }
      size = [w, h]; scale = Math.min(h / cam.h, w / (cam.h * .46));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(U.uS, 2*scale/w, 2*scale/h);
      const m = viewM(); gl.uniformMatrix3fv(U.uV, false, [m[0],m[3],m[6], m[1],m[4],m[7], m[2],m[5],m[8]]); gl.uniform3fv(U.uC, cam.c);
    }
    const project = p => { const e = rot(viewM(), sub(p, cam.c)); return [size[0]/2 + e[0]*scale, size[1]/2 - e[1]*scale]; };
    const drawPart = (p, color, st, key, hot) => {
      mark(p, key); if (hot) gl.uniform3fv(U.uHot, hot);
      gl.uniform1f(U.uDrop, p.id === "dia" ? st.br * 2.6 : 0); gl.uniform1f(U.uSq, p.id === "tva" ? st.be * .09 : 0);
      gl.uniform4fv(U.uColor, color); gl.bindVertexArray(p.vao); gl.drawElements(gl.TRIANGLES, p.len, gl.UNSIGNED_SHORT, 0);
    };
    /* 何を見せるか。o = {kind, sel, side, near, miss, deep, solo} */
    function look(o) {
      const out = [];
      if (o.att) {   // 筋肉を透かして、付く所を見せる。青＝起始、緑＝停止
        const {id, side, ob, ib} = o.att;
        for (const p of parts) {
          if (p.kind === "m") { if (p.id === id && (!p.side || p.side === side)) out.push([p, COL.sel, null, null, true]); continue; }
          const e = p.side && p.side !== side ? "" : ob.includes(p.id) ? "o" : ib.includes(p.id) ? "i" : "";
          out.push([p, p.kind === "x" ? COL.ctx : p.kind === "c" ? COL.cart : COL.faint, e && `@${id}:${e}:${side}`, e === "o" ? COL.from : COL.to]);
        }
        return out;
      }
      if (o.hl) {   // 骨＝青、関節＝橙、筋肉＝赤 で、同時に見せる
        const {bones = [], joints = [], muscles = []} = o.hl, ok = p => o.both || !p.side || p.side === (o.side || "R");
        for (const p of parts) {
          if (p.kind === "m") {
            for (const m of muscles) if (m.id === p.id && ((o.both && !o.skew) || (m.opp ? p.side !== (o.side || "R") : !p.side || p.side === (o.side || "R")))) {
              const c = m.hold ? COL.hold : COL.sel; if (!out.some(q => q[0] === p && !q[2])) out.push(m.part ? [p, COL.rest, m.id + ":" + m.part, c] : [p, c]);
            }
            continue;
          }
          const i = ok(p) ? bones.indexOf(p.id) : -1, js = joints.filter(j => FACES[j] && FACES[j].mask[p.no] && (o.both || o.kind === "joints" || !p.side || p.side === (o.side || "R")));
          out.push([p, i >= 0 ? (o.kind === "joints" ? COL["near" + (i ? 3 : 2)] : COL.near2) : p.kind === "x" ? COL.ctx : p.kind === "c" ? COL.cart : COL.faint, js.join("+"), COL.joint]);
        }
        return out;
      }
      for (const p of parts) {
        const muscle = p.kind === "m", mine = o.sel && p.id === o.sel && (o.both || !o.side || !p.side || p.side === o.side);
        let color = p.kind === "c" ? COL.cart : p.kind === "x" ? COL.ctx : COL.bone;
        if (o.kind !== "muscles") { if (muscle) continue; }
        else if (muscle) {
          if (o.solo) { if (p.id !== o.sel && p.id !== o.miss) continue; } else if (p.deep !== (o.deep ? 1 : 0)) continue;
          color = COL.muscle;
        } else color = p.kind === "x" ? COL.ctx : COL.faint;
        const ni = o.near ? o.near.indexOf(p.id) : -1;
        if (mine) color = COL.sel; else if (p.id === o.miss) color = COL.near1; else if (ni >= 0 && (o.both || !p.side || !o.side || p.side === o.side)) color = COL["near" + Math.min(3, ni + 1)];
        if (mine && muscle && o.part) out.push([p, COL.rest, p.id + ":" + o.part, COL.sel]); else out.push([p, color]);
      }
      return out;
    }
    let shown = [];
    function draw(o, P, ghost) {
      resize(); shown = look(o);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1i(U.uPick, 0); gl.uniform1f(U.uFlat, 0);
      const st = {br: P.br || 0, be: P.be || 0};
      gl.disable(gl.BLEND); gl.depthMask(true); bones(P);
      /* 同じ筋肉の2つの部分が働くとき（僧帽筋の上と下など）は、2枚目を印の所だけ上から重ねる */
      const seen = new Set();
      for (const [p, c, key, hot, clear] of shown) {
        if (clear) continue;
        if (p.kind === "m" && key && seen.has(p)) { gl.uniform1i(U.uPick, 0); gl.depthFunc(gl.LEQUAL); gl.uniform1i(U.uPick, 3); drawPart(p, [...c, 1], st, key, hot); gl.uniform1i(U.uPick, 0); gl.depthFunc(gl.LESS); }
        else drawPart(p, [...c, 1], st, key, hot);
        seen.add(p);
      }
      if (o.att) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.uniform1i(U.uPick, 2);
        for (const [p, c, key, hot, clear] of shown) if (!clear && key) drawPart(p, [...c, .45], st, key, hot);
        gl.uniform1i(U.uPick, 0); gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE); for (const [p, c, , , clear] of shown) if (clear) drawPart(p, [...c, .3], st); gl.disable(gl.CULL_FACE);
        gl.depthMask(true); gl.disable(gl.BLEND);
      }
      if (o.hl && o.hl.joints && o.hl.joints.length) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.uniform1i(U.uPick, 2);
        for (const [p, c, key, hot] of shown) if (p.kind !== "m" && key) drawPart(p, [...c, .3], st, key, hot);
        gl.uniform1i(U.uPick, 0); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
      }
      if (ghost) {   // 始めの形を薄く重ねる
        bones(ghost); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
        for (const [p, c] of shown) if (o.att ? false : o.hl ? c === COL.near2 : c === COL.sel || c === COL.near1 || c === COL.rest) drawPart(p, [...c, .2], {br: ghost.br || 0, be: ghost.be || 0});
        gl.depthMask(true); gl.disable(gl.BLEND); bones(P);
      }
      if (o.plane) drawPlane(o.plane);
    }
    /* 押した場所の部位。細い骨でも当たるように、周りも探す */
    function pick(x, y, o, P, any) {
      resize(); const list = look(o); const fb = gl.createFramebuffer(), tex = gl.createTexture(), rb = gl.createRenderbuffer(), W = cv.width, H = cv.height;
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, W, H);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.uniform1i(U.uPick, 1); bones(P);
      list.forEach(([p], i) => drawPart(p, [((i+1) & 255)/255, ((i+1) >> 8)/255, 0, 1], {br: P.br || 0, be: P.be || 0}));
      const k = W / size[0], R = Math.round(16*k), px = new Uint8Array((2*R+1)**2 * 4);
      gl.readPixels(Math.round(x*k) - R, H - Math.round(y*k) - R, 2*R+1, 2*R+1, gl.RGBA, gl.UNSIGNED_BYTE, px);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(tex); gl.deleteRenderbuffer(rb);
      let best = null, bd = 1e9;
      for (let j = 0; j < 2*R+1; j++) for (let i = 0; i < 2*R+1; i++) {
        const q = (j*(2*R+1) + i)*4, n = px[q] + px[q+1]*256; if (!n) continue;
        const p = list[n-1][0]; if (p.id === "disk") continue;
        const main = o.hl ? p.kind === "m" || p.kind === "b" : p.kind !== "x" && (o.kind === "muscles") === (p.kind === "m"); if (!main && !any) continue;
        const d = (i-R)**2 + (j-R)**2 + (main ? 0 : 1e6); if (d < bd) { bd = d; best = p; }
      }
      return best && {id: best.id, side: best.side, kind: best.kind};
    }
    const partsOf = (id, side) => parts.filter(p => p.id === id && (!side || !p.side || p.side === side));
    const posed = (p, FF) => {
      if (!p.pins) return move(FF[p.seg] || ID, p.c);
      const s = [0,0,0]; for (const [q, ws] of p.pins) { const n = ws.reduce((a, b) => a + b[1], 0); for (const [k, u] of ws) { const e = move(FF[k] || ID, q); for (let a = 0; a < 3; a++) s[a] += e[a] * u / n / p.pins.length; } } return s;
    };
    /* いくつかの部位が、動きの始めと終わりの両方で入る枠 */
    function fit(list, move_, mirror, pad = 1.35, min = 30) {
      const lo = [1e9,1e9,1e9], hi = [-1e9,-1e9,-1e9];
      for (const t of move_ ? [0, .5, 1] : [0]) {
        const FF = frames(move_ ? pose(move_, t, mirror) : REST);
        for (const p of list) { const f = FF[p.seg] || ID; for (let k = 0; k < 8; k++) { const q = move(f, [k&1 ? p.hi[0] : p.lo[0], k&2 ? p.hi[1] : p.lo[1], k&4 ? p.hi[2] : p.lo[2]]); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], q[a]); hi[a] = Math.max(hi[a], q[a]); } } }
      }
      const c = [0,1,2].map(a => (lo[a]+hi[a])/2), m = mul(rx(cam.pit), ry(cam.yaw)); let ex = 0, ey = 0;
      for (let k = 0; k < 8; k++) { const e = rot(m, sub([k&1 ? hi[0] : lo[0], k&2 ? hi[1] : lo[1], k&4 ? hi[2] : lo[2]], c)); ex = Math.max(ex, Math.abs(e[0])); ey = Math.max(ey, Math.abs(e[1])); }
      const r = cv.clientWidth / Math.max(1, cv.clientHeight);
      return {c, h: Math.min(180, Math.max(min, 2 * Math.max(ey, ex / r) * pad))};
    }
    return {cam, draw, pick, ends, project, partsOf, fit, posed, frames: () => F, get scale() { return scale; }};
  }
  return {create, pose, frames, weights4, isBoth, isSkew, move, RIG, VIEW, REST};
})();
