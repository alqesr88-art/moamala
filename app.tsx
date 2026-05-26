import { useState, useEffect, useRef } from "react";

const STAGES = ["⏳ جديدة","🔵 قيد المراجعة","🟠 قيد المعالجة","🟣 في الانتظار","✅ مكتملة","❌ تم الرفض"];
const STAGE_COLORS = [
  {border:"#94a3b8",bg:"rgba(148,163,184,.12)",text:"#94a3b8"},
  {border:"#60a5fa",bg:"rgba(96,165,250,.12)",text:"#60a5fa"},
  {border:"#f97316",bg:"rgba(249,115,22,.12)",text:"#f97316"},
  {border:"#8b5cf6",bg:"rgba(139,92,246,.12)",text:"#8b5cf6"},
  {border:"#10b981",bg:"rgba(16,185,129,.12)",text:"#10b981"},
  {border:"#ef4444",bg:"rgba(239,68,68,.12)",text:"#ef4444"},
];
const TYPE_PALETTE = [
  {bg:"rgba(59,130,246,.15)",text:"#60a5fa"},
  {bg:"rgba(249,115,22,.15)",text:"#f97316"},
  {bg:"rgba(139,92,246,.15)",text:"#8b5cf6"},
  {bg:"rgba(16,185,129,.15)",text:"#10b981"},
  {bg:"rgba(245,158,11,.15)",text:"#f59e0b"},
  {bg:"rgba(239,68,68,.15)",text:"#ef4444"},
  {bg:"rgba(6,182,212,.15)",text:"#06b6d4"},
];

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

const DEMO = [
  {id:uid(),name:"أحمد محمد الجابري",phone:"07712345678",type:"تسجيل عقار",address:"بغداد - الكرخ",notes:"معاملة عاجلة",stage:2,imgs:[null,null,null],date:new Date(Date.now()-86400000*3).toISOString()},
  {id:uid(),name:"فاطمة علي الموسوي",phone:"07801234567",type:"نقل ملكية",address:"البصرة",notes:"",stage:4,imgs:[null,null,null],date:new Date(Date.now()-86400000*7).toISOString()},
  {id:uid(),name:"كريم حسن الربيعي",phone:"07901234567",type:"ترخيص تجاري",address:"النجف",notes:"انتظار الموافقة",stage:3,imgs:[null,null,null],date:new Date(Date.now()-86400000).toISOString()},
  {id:uid(),name:"زينب عبد الله",phone:"07701234567",type:"خدمة حكومية",address:"أربيل",notes:"",stage:5,imgs:[null,null,null],date:new Date().toISOString()},
];

const s = {
  app:{fontFamily:"'Tajawal',sans-serif",background:"#0a0e1a",color:"#f1f5f9",minHeight:"100vh",direction:"rtl"},
  nav:{position:"sticky",top:0,zIndex:100,background:"rgba(10,14,26,0.95)",borderBottom:"1px solid rgba(59,130,246,0.15)",padding:"0 16px",display:"flex",alignItems:"center",gap:10,height:60},
  logo:{fontSize:"1.1rem",fontWeight:900,color:"#3b82f6",flex:1},
  page:{padding:"20px 16px",maxWidth:880,margin:"0 auto"},
  card:{background:"#111827",border:"1px solid rgba(59,130,246,0.15)",borderRadius:14,padding:18,marginBottom:14,boxShadow:"0 0 30px rgba(59,130,246,0.08)"},
  cardTitle:{fontSize:"0.95rem",fontWeight:700,color:"#06b6d4",marginBottom:14,display:"flex",alignItems:"center",gap:8},
  inp:{background:"#1a2236",border:"1px solid rgba(59,130,246,0.2)",borderRadius:9,padding:"10px 13px",fontFamily:"'Tajawal',sans-serif",fontSize:"0.9rem",color:"#f1f5f9",outline:"none",width:"100%",boxSizing:"border-box"},
  btn:{padding:"10px 20px",borderRadius:9,border:"none",cursor:"pointer",fontFamily:"'Tajawal',sans-serif",fontSize:"0.88rem",fontWeight:700,display:"inline-flex",alignItems:"center",gap:6,transition:"all .18s"},
};

function Toast({msg,type}) {
  return msg ? (
    <div style={{position:"fixed",bottom:24,right:24,background:type==="error"?"#ef4444":"#10b981",color:"#fff",padding:"12px 20px",borderRadius:10,fontWeight:600,fontSize:"0.9rem",zIndex:9999,fontFamily:"'Tajawal',sans-serif"}}>
      {msg}
    </div>
  ) : null;
}

function StatCard({val,lbl,color}) {
  return (
    <div style={{background:"#111827",border:"1px solid rgba(59,130,246,0.15)",borderRadius:14,padding:"16px",display:"flex",flexDirection:"column",gap:5,position:"relative",overflow:"hidden"}}>
      <div style={{fontSize:"1.8rem",fontWeight:900,color}}>{val}</div>
      <div style={{fontSize:"0.8rem",color:"#94a3b8",fontWeight:500}}>{lbl}</div>
    </div>
  );
}

function StageBadge({stage}) {
  const c = STAGE_COLORS[stage||0];
  return <span style={{background:c.bg,color:c.text,border:`1px solid ${c.border}`,padding:"3px 10px",borderRadius:20,fontSize:"0.76rem",fontWeight:700,display:"inline-flex",alignItems:"center",gap:4}}>{STAGES[stage||0]}</span>;
}

function TypeBadge({type,colorMap}) {
  const c = colorMap[type] || TYPE_PALETTE[0];
  return <span style={{background:c.bg,color:c.text,padding:"3px 10px",borderRadius:20,fontSize:"0.76rem",fontWeight:600}}>{type}</span>;
}

function ProgressBar({stage}) {
  const pct = [0,25,50,75,100,0][stage||0];
  const dots = [0,1,2,3,4];
  return (
    <div>
      <div style={{position:"relative",display:"flex",justifyContent:"space-between",margin:"14px 0 6px"}}>
        <div style={{position:"absolute",top:"50%",left:0,right:0,height:2,background:"rgba(59,130,246,0.15)",transform:"translateY(-50%)"}}/>
        <div style={{position:"absolute",top:"50%",left:0,height:2,background:"#3b82f6",transform:"translateY(-50%)",width:`${pct}%`,transition:"width .4s"}}/>
        {dots.map(i => {
          const done = i < stage && stage < 5;
          const cur = i === stage && stage < 5;
          return (
            <div key={i} style={{width:26,height:26,borderRadius:"50%",background:done?"#3b82f6":"#1a2236",border:`2px solid ${done||cur?"#3b82f6":"rgba(59,130,246,0.2)"}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:"0.7rem",fontWeight:700,color:done?"#fff":cur?"#3b82f6":"#94a3b8",zIndex:2,position:"relative"}}>
              {i+1}
            </div>
          );
        })}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.7rem",color:"#94a3b8",padding:"0 2px"}}>
        {["جديدة","مراجعة","معالجة","انتظار","مكتملة"].map(l=><span key={l}>{l}</span>)}
      </div>
    </div>
  );
}

function ImgSlot({idx,value,onChange,onRemove}) {
  const ref = useRef();
  return (
    <div onClick={()=>ref.current.click()} style={{aspectRatio:"4/3",borderRadius:10,border:`2px dashed ${value?"#3b82f6":"rgba(59,130,246,0.2)"}`,background:"#1a2236",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:5,cursor:"pointer",position:"relative",overflow:"hidden"}}>
      <input ref={ref} type="file" accept="image/*" style={{display:"none"}} onChange={e=>{
        const f=e.target.files[0]; if(!f) return;
        const r=new FileReader(); r.onload=ev=>onChange(idx,ev.target.result); r.readAsDataURL(f);
      }}/>
      {value ? (
        <>
          <img src={value} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",borderRadius:8}}/>
          <button onClick={e=>{e.stopPropagation();onRemove(idx);}} style={{position:"absolute",top:4,left:4,background:"rgba(239,68,68,.9)",color:"#fff",border:"none",borderRadius:"50%",width:22,height:22,cursor:"pointer",fontSize:"0.8rem",display:"flex",alignItems:"center",justifyContent:"center",zIndex:2}}>✕</button>
        </>
      ) : (
        <>
          <div style={{fontSize:"1.4rem",color:"#94a3b8"}}>＋</div>
          <div style={{fontSize:"0.72rem",color:"#94a3b8"}}>صورة {idx+1}</div>
        </>
      )}
    </div>
  );
}

// ── LIST PAGE ──
function ListPage({db,setDb,colorMap,onEdit,onDetail,showToast}) {
  const [search,setSearch]=useState("");
  const [filterStage,setFilterStage]=useState("");
  const [filterType,setFilterType]=useState("");

  const allTypes=[...new Set(db.map(t=>t.type))];
  const list=db.filter(tx=>{
    const mq=!search||tx.name.toLowerCase().includes(search.toLowerCase())||tx.phone.includes(search);
    const ms=filterStage===""||((tx.stage||0)===parseInt(filterStage));
    const mt=!filterType||tx.type===filterType;
    return mq&&ms&&mt;
  });

  const total=db.length, done=db.filter(t=>t.stage===4).length, inprog=db.filter(t=>t.stage>0&&t.stage<4).length, rejected=db.filter(t=>t.stage===5).length;

  function deleteTx(id) {
    if(!confirm("هل تريد حذف هذه المعاملة؟")) return;
    setDb(prev=>prev.filter(t=>t.id!==id));
    showToast("🗑️ تم الحذف");
  }

  return (
    <div style={s.page}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:12,marginBottom:16}}>
        <StatCard val={total} lbl="إجمالي المعاملات" color="#3b82f6"/>
        <StatCard val={done} lbl="مكتملة" color="#10b981"/>
        <StatCard val={inprog} lbl="قيد التنفيذ" color="#f97316"/>
        <StatCard val={rejected} lbl="مرفوضة" color="#ef4444"/>
      </div>
      <div style={s.card}>
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:14}}>
          <input style={{...s.inp,flex:1,minWidth:160}} placeholder="🔍 بحث بالاسم أو رقم الهاتف..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <select style={{...s.inp,width:"auto"}} value={filterStage} onChange={e=>setFilterStage(e.target.value)}>
            <option value="">كل المراحل</option>
            {STAGES.map((st,i)=><option key={i} value={i}>{st}</option>)}
          </select>
          <select style={{...s.inp,width:"auto"}} value={filterType} onChange={e=>setFilterType(e.target.value)}>
            <option value="">كل الأنواع</option>
            {allTypes.map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        {!list.length ? (
          <div style={{textAlign:"center",padding:"50px 20px",color:"#94a3b8"}}>
            <div style={{fontSize:"2.5rem",marginBottom:10}}>📭</div>
            <p>لا توجد معاملات مطابقة</p>
          </div>
        ) : list.map(tx=>(
          <div key={tx.id} onClick={()=>onDetail(tx)} style={{background:"#111827",border:"1px solid rgba(59,130,246,0.12)",borderRight:`4px solid ${STAGE_COLORS[tx.stage||0].border}`,borderRadius:12,padding:"14px 16px",marginBottom:10,cursor:"pointer",position:"relative",transition:"all .18s"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8,marginBottom:8}}>
              <div style={{fontWeight:700,fontSize:"1rem"}}>{tx.name}</div>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                <TypeBadge type={tx.type} colorMap={colorMap}/>
                <button onClick={e=>{e.stopPropagation();onEdit(tx);}} style={{background:"rgba(59,130,246,.15)",color:"#3b82f6",border:"none",borderRadius:7,width:28,height:28,cursor:"pointer",fontSize:"0.8rem"}}>✏️</button>
                <button onClick={e=>{e.stopPropagation();deleteTx(tx.id);}} style={{background:"rgba(239,68,68,.1)",color:"#ef4444",border:"none",borderRadius:7,width:28,height:28,cursor:"pointer",fontSize:"0.8rem"}}>🗑️</button>
              </div>
            </div>
            <div style={{display:"flex",gap:12,flexWrap:"wrap",fontSize:"0.82rem",color:"#94a3b8",alignItems:"center"}}>
              <span>📞 {tx.phone}</span>
              {tx.address&&<span>📍 {tx.address}</span>}
              <span>📅 {new Date(tx.date).toLocaleDateString("ar-IQ")}</span>
              <StageBadge stage={tx.stage||0}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── ADD/EDIT PAGE ──
function AddPage({editTx,onSave,onCancel,showToast}) {
  const [name,setName]=useState(editTx?.name||"");
  const [phone,setPhone]=useState(editTx?.phone||"");
  const [type,setType]=useState(editTx?.type||"");
  const [address,setAddress]=useState(editTx?.address||"");
  const [notes,setNotes]=useState(editTx?.notes||"");
  const [stage,setStage]=useState(editTx?.stage||0);
  const [imgs,setImgs]=useState(editTx?.imgs||[null,null,null]);

  function handleImg(idx,val) { setImgs(prev=>{const a=[...prev];a[idx]=val;return a;}); }
  function removeImg(idx) { setImgs(prev=>{const a=[...prev];a[idx]=null;return a;}); }

  function save() {
    if(!name.trim()||!phone.trim()||!type.trim()) { showToast("يرجى ملء الحقول الإلزامية!","error"); return; }
    const tx={id:editTx?.id||uid(),name:name.trim(),phone:phone.trim(),type:type.trim(),address:address.trim(),notes:notes.trim(),stage,imgs,date:editTx?.date||new Date().toISOString()};
    onSave(tx);
  }

  const stageInfo=[
    {label:"⏳ جديدة",color:"#94a3b8",bg:"rgba(148,163,184,.1)"},
    {label:"🔵 قيد المراجعة",color:"#60a5fa",bg:"rgba(96,165,250,.1)"},
    {label:"🟠 قيد المعالجة",color:"#f97316",bg:"rgba(249,115,22,.1)"},
    {label:"🟣 في الانتظار",color:"#8b5cf6",bg:"rgba(139,92,246,.1)"},
    {label:"✅ مكتملة",color:"#10b981",bg:"rgba(16,185,129,.1)"},
    {label:"❌ تم الرفض",color:"#ef4444",bg:"rgba(239,68,68,.1)"},
  ];

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.cardTitle}>{editTx?"✏️ تعديل المعاملة":"إضافة معاملة جديدة"}</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            <label style={{fontSize:"0.8rem",color:"#94a3b8"}}>الاسم الكامل *</label>
            <input style={s.inp} placeholder="أدخل الاسم" value={name} onChange={e=>setName(e.target.value)}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            <label style={{fontSize:"0.8rem",color:"#94a3b8"}}>رقم الهاتف *</label>
            <input style={s.inp} placeholder="07xxxxxxxx" value={phone} onChange={e=>setPhone(e.target.value)}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            <label style={{fontSize:"0.8rem",color:"#94a3b8"}}>نوع المعاملة *</label>
            <input style={s.inp} placeholder="مثال: تسجيل عقار، ترخيص تجاري..." value={type} onChange={e=>setType(e.target.value)}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            <label style={{fontSize:"0.8rem",color:"#94a3b8"}}>العنوان</label>
            <input style={s.inp} placeholder="المدينة / المنطقة" value={address} onChange={e=>setAddress(e.target.value)}/>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:5,gridColumn:"1/-1"}}>
            <label style={{fontSize:"0.8rem",color:"#94a3b8"}}>الملاحظات</label>
            <textarea style={{...s.inp,minHeight:80,resize:"vertical"}} placeholder="أي تفاصيل إضافية..." value={notes} onChange={e=>setNotes(e.target.value)}/>
          </div>
        </div>
      </div>

      <div style={s.card}>
        <div style={s.cardTitle}>مرحلة الإنجاز</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:14}}>
          {stageInfo.map((si,i)=>(
            <button key={i} onClick={()=>setStage(i)} style={{padding:"8px 14px",borderRadius:8,border:`2px solid ${stage===i?si.color:"transparent"}`,background:stage===i?si.bg:"#1a2236",color:stage===i?si.color:"#94a3b8",cursor:"pointer",fontFamily:"'Tajawal',sans-serif",fontSize:"0.82rem",fontWeight:600,transition:"all .2s"}}>
              {si.label}
            </button>
          ))}
        </div>
        <ProgressBar stage={stage}/>
      </div>

      <div style={s.card}>
        <div style={s.cardTitle}>الصور المرفقة (حتى 3 صور)</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
          {[0,1,2].map(i=><ImgSlot key={i} idx={i} value={imgs[i]} onChange={handleImg} onRemove={removeImg}/>)}
        </div>
      </div>

      <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
        <button style={{...s.btn,background:"#3b82f6",color:"#fff"}} onClick={save}>💾 حفظ المعاملة</button>
        <button style={{...s.btn,background:"transparent",color:"#94a3b8",border:"1px solid rgba(59,130,246,0.2)"}} onClick={onCancel}>↩️ إلغاء</button>
      </div>
    </div>
  );
}

// ── REPORT PAGE ──
function ReportPage({db,colorMap}) {
  const total=db.length;
  const done=db.filter(t=>t.stage===4).length;
  const inprog=db.filter(t=>t.stage>0&&t.stage<4).length;
  const pct=total?Math.round(done/total*100):0;

  const typeCounts={};
  db.forEach(t=>{typeCounts[t.type]=(typeCounts[t.type]||0)+1;});
  const types=Object.keys(typeCounts);
  const maxT=Math.max(...Object.values(typeCounts),1);

  const stageCounts=Array(6).fill(0);
  db.forEach(t=>stageCounts[t.stage||0]++);
  const maxS=Math.max(...stageCounts,1);
  const scols=["#94a3b8","#60a5fa","#f97316","#8b5cf6","#10b981","#ef4444"];

  return (
    <div style={s.page}>
      <div style={s.card}>
        <div style={s.cardTitle}>📊 التقرير الإجمالي</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:12}}>
          <StatCard val={total} lbl="إجمالي" color="#3b82f6"/>
          <StatCard val={done} lbl="مكتملة" color="#10b981"/>
          <StatCard val={inprog} lbl="قيد التنفيذ" color="#f97316"/>
          <StatCard val={pct+"%"} lbl="نسبة الإنجاز" color="#f59e0b"/>
        </div>
      </div>

      <div style={s.card}>
        <div style={s.cardTitle}>توزيع حسب نوع المعاملة</div>
        {types.length ? types.map(t=>(
          <div key={t} style={{marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.83rem",marginBottom:4}}>
              <TypeBadge type={t} colorMap={colorMap}/>
              <span style={{color:"#94a3b8",fontWeight:700}}>{typeCounts[t]}</span>
            </div>
            <div style={{background:"#1a2236",borderRadius:6,overflow:"hidden",height:8}}>
              <div style={{height:"100%",width:`${typeCounts[t]/maxT*100}%`,background:"#3b82f6",borderRadius:6}}/>
            </div>
          </div>
        )) : <div style={{color:"#94a3b8",fontSize:"0.85rem"}}>لا توجد بيانات</div>}
      </div>

      <div style={s.card}>
        <div style={s.cardTitle}>توزيع حسب مرحلة الإنجاز</div>
        {STAGES.map((st,i)=>(
          <div key={i} style={{marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:"0.83rem",marginBottom:4}}>
              <span>{st}</span>
              <span style={{color:"#94a3b8",fontWeight:700}}>{stageCounts[i]}</span>
            </div>
            <div style={{background:"#1a2236",borderRadius:6,overflow:"hidden",height:8}}>
              <div style={{height:"100%",width:`${stageCounts[i]/maxS*100}%`,background:scols[i],borderRadius:6}}/>
            </div>
          </div>
        ))}
      </div>

      <div style={s.card}>
        <div style={s.cardTitle}>جدول المعاملات الكامل</div>
        <div style={{overflowX:"auto"}}>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:"0.84rem"}}>
            <thead>
              <tr style={{background:"#1a2236"}}>
                {["#","الاسم","الهاتف","النوع","العنوان","المرحلة","التاريخ"].map(h=>(
                  <th key={h} style={{padding:"10px 12px",textAlign:"right",color:"#94a3b8",fontWeight:600,borderBottom:"1px solid rgba(59,130,246,0.15)"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {db.length ? db.map((tx,i)=>(
                <tr key={tx.id} style={{borderBottom:"1px solid rgba(255,255,255,.04)"}}>
                  <td style={{padding:"10px 12px",color:"#94a3b8"}}>{i+1}</td>
                  <td style={{padding:"10px 12px",fontWeight:600}}>{tx.name}</td>
                  <td style={{padding:"10px 12px"}}>{tx.phone}</td>
                  <td style={{padding:"10px 12px"}}><TypeBadge type={tx.type} colorMap={colorMap}/></td>
                  <td style={{padding:"10px 12px"}}>{tx.address||"—"}</td>
                  <td style={{padding:"10px 12px"}}><StageBadge stage={tx.stage||0}/></td>
                  <td style={{padding:"10px 12px",color:"#94a3b8"}}>{new Date(tx.date).toLocaleDateString("ar-IQ")}</td>
                </tr>
              )) : (
                <tr><td colSpan={7} style={{textAlign:"center",padding:30,color:"#94a3b8"}}>لا توجد معاملات</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── DETAIL MODAL ──
function DetailModal({tx,colorMap,onClose,onEdit,onDelete}) {
  if(!tx) return null;
  return (
    <div onClick={e=>{if(e.target===e.currentTarget)onClose();}} style={{position:"fixed",inset:0,background:"rgba(0,0,0,.75)",backdropFilter:"blur(6px)",zIndex:999,display:"flex",alignItems:"center",justifyContent:"center",padding:20}}>
      <div style={{background:"#111827",border:"1px solid rgba(59,130,246,0.2)",borderRadius:18,padding:24,width:"100%",maxWidth:700,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
          <div style={{fontSize:"1.1rem",fontWeight:800}}>تفاصيل المعاملة</div>
          <button onClick={onClose} style={{background:"#1a2236",border:"none",color:"#94a3b8",width:30,height:30,borderRadius:8,cursor:"pointer",fontSize:"1rem"}}>✕</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:18}}>
          {[["الاسم الكامل",<span style={{fontSize:"1.05rem",fontWeight:800}}>{tx.name}</span>],["رقم الهاتف","📞 "+tx.phone],["نوع المعاملة",<TypeBadge type={tx.type} colorMap={colorMap}/>],["العنوان","📍 "+(tx.address||"—")],["التاريخ","📅 "+new Date(tx.date).toLocaleDateString("ar-IQ")],["المرحلة",<StageBadge stage={tx.stage||0}/>]].map(([l,v],i)=>(
            <div key={i}>
              <div style={{fontSize:"0.77rem",color:"#94a3b8",marginBottom:4}}>{l}</div>
              <div style={{fontSize:"0.92rem",fontWeight:500}}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{marginBottom:18}}>
          <div style={{fontSize:"0.77rem",color:"#94a3b8",marginBottom:10}}>مراحل الإنجاز</div>
          <ProgressBar stage={tx.stage||0}/>
        </div>
        {tx.notes&&(
          <div style={{marginBottom:18}}>
            <div style={{fontSize:"0.77rem",color:"#94a3b8",marginBottom:6}}>الملاحظات</div>
            <div style={{background:"#1a2236",borderRadius:9,padding:12,fontSize:"0.9rem",border:"1px solid rgba(59,130,246,0.15)"}}>{tx.notes}</div>
          </div>
        )}
        {tx.imgs&&tx.imgs.some(Boolean)&&(
          <div style={{marginBottom:18}}>
            <div style={{fontSize:"0.77rem",color:"#94a3b8",marginBottom:8}}>الصور المرفقة</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
              {tx.imgs.map((img,i)=>img&&<img key={i} src={img} alt="" onClick={()=>window.open(img)} style={{width:"100%",aspectRatio:"4/3",objectFit:"cover",borderRadius:9,border:"1px solid rgba(59,130,246,0.15)",cursor:"pointer"}}/>)}
            </div>
          </div>
        )}
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
          <button style={{...s.btn,background:"#3b82f6",color:"#fff"}} onClick={()=>{onClose();onEdit(tx);}}>✏️ تعديل</button>
          <button style={{...s.btn,background:"rgba(239,68,68,.1)",color:"#ef4444",border:"1px solid rgba(239,68,68,.3)"}} onClick={()=>{onClose();onDelete(tx.id);}}>🗑️ حذف</button>
        </div>
      </div>
    </div>
  );
}

// ── MAIN APP ──
export default function App() {
  const [db, setDb] = useState(() => {
    try {
      const saved = localStorage.getItem("txdb_v2");
      if (saved) return JSON.parse(saved);
    } catch(e) {}
    return DEMO;
  });
  const [page, setPage] = useState("list");
  const [editTx, setEditTx] = useState(null);
  const [detailTx, setDetailTx] = useState(null);
  const [toast, setToast] = useState(null);

  // Build type color map
  const colorMap = {};
  let ci = 0;
  db.forEach(tx => { if(!colorMap[tx.type]) { colorMap[tx.type]=TYPE_PALETTE[ci%TYPE_PALETTE.length]; ci++; } });

  useEffect(() => {
    try { localStorage.setItem("txdb_v2", JSON.stringify(db)); } catch(e) {}
  }, [db]);

  function showToast(msg, type="ok") {
    setToast({msg,type});
    setTimeout(()=>setToast(null), 2800);
  }

  function handleSave(tx) {
    setDb(prev => {
      const idx = prev.findIndex(t=>t.id===tx.id);
      if(idx>=0) { const n=[...prev]; n[idx]=tx; return n; }
      return [tx,...prev];
    });
    showToast(editTx?"✅ تم التحديث":"✅ تمت الإضافة");
    setEditTx(null);
    setPage("list");
  }

  function handleEdit(tx) { setEditTx(tx); setPage("add"); }
  function handleDelete(id) {
    if(!confirm("هل تريد حذف هذه المعاملة؟")) return;
    setDb(prev=>prev.filter(t=>t.id!==id));
    showToast("🗑️ تم الحذف");
  }

  const tabs=[{id:"list",label:"القائمة"},{id:"add",label:"➕ إضافة"},{id:"report",label:"التقارير"}];

  return (
    <div style={s.app}>
      <link href="https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;900&display=swap" rel="stylesheet"/>
      <nav style={s.nav}>
        <div style={s.logo}>📋 إدارة <span style={{color:"#06b6d4"}}>المعاملات</span></div>
        <div style={{display:"flex",gap:4}}>
          {tabs.map(t=>(
            <button key={t.id} onClick={()=>{if(t.id==="add")setEditTx(null);setPage(t.id);}} style={{padding:"7px 12px",borderRadius:8,border:"none",background:page===t.id?"#1a2236":"transparent",color:page===t.id?"#3b82f6":"#94a3b8",cursor:"pointer",fontFamily:"'Tajawal',sans-serif",fontSize:"0.84rem",fontWeight:500}}>
              {t.label}
            </button>
          ))}
        </div>
      </nav>

      {page==="list" && <ListPage db={db} setDb={setDb} colorMap={colorMap} onEdit={handleEdit} onDetail={setDetailTx} showToast={showToast}/>}
      {page==="add" && <AddPage editTx={editTx} onSave={handleSave} onCancel={()=>setPage("list")} showToast={showToast}/>}
      {page==="report" && <ReportPage db={db} colorMap={colorMap}/>}

      <DetailModal tx={detailTx} colorMap={colorMap} onClose={()=>setDetailTx(null)} onEdit={handleEdit} onDelete={handleDelete}/>
      {toast && <Toast msg={toast.msg} type={toast.type}/>}
    </div>
  );
}
