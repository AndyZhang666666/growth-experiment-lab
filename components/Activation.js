"use client";
import {useRef,useState} from "react";
import {actions,cohorts,decisions,trial,decisionRecord} from "@/lib/activation";
import {downloadJSON} from "@/lib/workflow";

const pct=v=>(v*100).toFixed(2).replace(/\.?0+$/,"")+"%";
const change=v=>(v>0?"+":"")+Number((v*100).toFixed(2))+" 个百分点";
const steps=["首次新建","改过内容","打开导出","成功导出"];
const advice={
  eligible:"主指标过线，暂未触发风险。先小范围复验，别让早期样本代替长期复用。",
  blocked:"首导更多，复用却下降，投诉也越线了。先暂停，查清提醒打扰了谁。",
  review:"首导略有变化，区间下界没过门槛。先回看人在哪一步离开，再决定要不要重做。",
};
export default function Activation({go,inspect}) {
  const [entry,setEntry]=useState("empty");
  const [action,setAction]=useState("");
  const [choices,setChoices]=useState({});
  const [notice,setNotice]=useState("");
  const [showError,setError]=useState(false);
  const resultRef=useRef(null), reasonRef=useRef(null);
  const run=action?trial(entry,action):null;
  const id=entry+"/"+action, selected=choices[id]??{decision:"",reason:""};
  const update=patch=>{ setChoices(old=>({...old,[id]:{...selected,...patch}}));setError(false);setNotice(""); };
  const choose=(e,a)=>{
    setEntry(e); setAction(a); setError(false); setNotice("");
    if(a)requestAnimationFrame(()=>{
      if(!resultRef.current)return;
      if(matchMedia("(max-width: 820px)").matches || resultRef.current.getBoundingClientRect().top>innerHeight*.72){
        resultRef.current.focus({preventScroll:true});resultRef.current.scrollIntoView({block:"start"});
      }
    });
  };
  const other=entry==="empty"?"ready":"empty";
  const stop=run?.readiness.state==="blocked";
  const save=()=>{
    if(!selected.decision||!selected.reason.trim()){
      setError(true);
      (!selected.decision?resultRef.current.querySelector("input[type=radio]"):reasonRef.current)?.focus();
      return;
    }
    downloadJSON("activation-"+entry+"-"+action+".json",decisionRecord(run,selected.decision,selected.reason));
    setNotice("已导出这组输入、观察结果和你的选择。");
  };
  return <article className="activation">
    <div className="act-head">
      <div><span className="act-meta">首张海报 · 合成案例</span>
      <h2>同样只有 20 人导出，先改哪一步？</h2></div>
      <p>两个入口各有 100 位新用户。只够做一项改动，先看看他们在哪儿停下了。</p>
    </div>
    <div className="cohorts" role="group" aria-label="选择人群">
      {Object.entries(cohorts).map(([key,c])=><button type="button" key={key} aria-pressed={entry===key} onClick={()=>choose(key,action)}>
        <strong>{c.name}</strong>
        <span className="funnel">{c.base.map((v,i)=><span key={i}><span>{steps[i]}</span><b>{v}</b><i><em style={{height:v+"%"}}/></i></span>)}</span>
      </button>)}
    </div>
    <p className="clue" aria-live="polite">{cohorts[entry].clue}</p>
    <div className="act-grid">
      <section className="experiment-action" id="action-choice" tabIndex={-1} aria-label="改动选择">
        <h3>只试一个改动</h3>
        {Object.entries(actions).map(([key,a])=><button type="button" key={key} aria-pressed={action===key} onClick={()=>choose(entry,key)}>
          <strong>{a.name}</strong><span>{a.hint}</span>
        </button>)}
        <button type="button" className="act-link" onClick={()=>inspect("design",null)}>用 20% 基线估算样本量 ↗</button>
      </section>
      <section className="act-run" tabIndex={-1} ref={resultRef} aria-label="实验读数">
        {!run?<><h3>哪些结果会让你叫停？</h3>
          <p>先约好标准，再看结果。目标是首次新建后 24 小时内，成功导出第一张图。</p>
          <ol><li>首导率差值的 95% 区间下界要高于 1 个百分点。</li><li>第 2–7 天复用率下降超过 1 个百分点，或首周投诉率上升超过 0.5 个百分点，就暂停。</li></ol>
          <button type="button" className="act-link" onClick={()=>go("peek")}>每天看一次，显著就停会怎样？ →</button>
        </>:<>
          <div role="status" className="act-summary"><span className="act-meta">{run.segment}　/　{run.change}</span>
            <h3>{advice[run.readiness.state]}</h3></div>
          <table className="act-data"><caption>合成试验 · 同入口随机分流，每组 {run.perArm.toLocaleString("zh-CN")} 人</caption>
            <thead><tr><th>指标</th><th>原版</th><th>改后</th><th>差值¹</th></tr></thead>
            <tbody>{run.metrics.map((m,i)=><tr key={m} className={stop&&i>0?"alarm":""}>
              <th scope="row">{m}</th><td>{pct(run.control[i]/run.perArm)}</td><td>{pct(run.treatment[i]/run.perArm)}</td>
              <td>{change(run.changes[i]).split(" ")[0]}{stop&&i>0?" 越线":""}</td></tr>)}</tbody></table>
          <p className="act-note">¹ 单位为百分点。首导差值的 95% 区间为 {run.interval.map(d=>Number((d*100).toFixed(2))).join(" 到 ")} 个百分点。</p>
          <details><summary>核对分母和暂停条件</summary><p>{run.policy.denominator}。{run.policy.threshold}。{run.policy.guard}。{run.assumptions}</p></details>
          <div className="act-options">
            <button type="button" className="act-link act-return" onClick={()=>{const action=document.getElementById("action-choice"); action.focus({preventScroll:true});action.scrollIntoView({block:"start"});}}>↑ 换一项改动</button>
            <button type="button" className="act-link" onClick={()=>choose(other,action)}>换成「{cohorts[other].name}」试同一招 →</button>
            <button type="button" className="act-link" onClick={()=>inspect("read",run)}>到结果解读器核算 ↗</button>
          </div>
          <fieldset><legend>接下来你会怎么做？</legend>
          {decisions.map(d=><label key={d}><input type="radio" name="decision" checked={selected.decision===d} onChange={()=>update({decision:d})}/>{d}</label>)}</fieldset>
          <label className="act-reason">留一句理由<input ref={reasonRef} value={selected.reason} maxLength={300} onChange={e=>update({reason:e.target.value})} placeholder="哪条证据改变了你的决定？"/></label>
          {showError&&<p role="alert">请选择下一步，并写一句理由。</p>}
          <button type="button" className="act-primary" onClick={save}>导出本次判断 ↓</button>
          <p role="status" className="act-note">{notice}</p>
          <a href="/tasteroom/?direction=swiss" className="act-next">去偏爱实验室，亲手试一次从改字到导出 ↗</a>
        </>}
      </section>
    </div>
  </article>;
}
