"use client";
import { useState, useEffect } from "react";
import Activation from "@/components/Activation";
import {DEFAULT_DESIGN,DEFAULT_READER} from "@/lib/workflow";
import Designer from "@/components/Designer";
import Peeking from "@/components/Peeking";
import Reader from "@/components/Reader";
import Log from "@/components/Log";

const TABS = [
  { key: "activate", label: "新手激活", sub: "先改哪一步" },
  { key: "design", label: "实验设计器", sub: "跑之前：要多少样本" },
  { key: "peek", label: "偷看惩罚模拟器", sub: "跑中间：能不能提前停" },
  { key: "read", label: "结果解读器", sub: "跑完：值不值得全量" },
  { key: "log", label: "实验记录", sub: "台账长什么样" },
];

export default function Home() {
  const [tab, setTab] = useState("activate");
  const [exercise,setExercise]=useState(null);
  useEffect(() => {
    const read = () => {
      const id = location.hash.slice(1);
      setExercise(null);
      setTab(TABS.some((t) => t.key === id) ? id : "activate");
    };
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const go = (id, example=null) => {
    setExercise(example);
    setTab(id);
    history.replaceState(history.state, "", "#" + id);
    requestAnimationFrame(()=>{document.querySelector(".tabs")?.scrollIntoView({block:"start"});});
  };
  const inspect=(tool,trial)=>{
    const values=trial ? {...DEFAULT_READER,nControl:trial.perArm,nTreatment:trial.perArm,xControl:trial.control[0],xTreatment:trial.treatment[0],value:0}
      : {...DEFAULT_DESIGN,baselinePct:20,mdeValue:2,mdeType:"absolute"};
    go(tool,{trial,values});
  };

  return (
    <main className="wrap">
      <header className="top">
        <a className="back" href="/works/#project-growth">
          ← Andy 的作品
        </a>
        <h1>Growth Experiment Lab</h1>
        <p>
          先找出用户流失在哪一步，再决定怎样验证改动。
        </p>
        <div className="meta">
          本机计算 · 合成数据 · 可导出判断
        </div>
        <nav className="tabs" aria-label="实验步骤">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`tab ${tab === t.key ? "on" : ""}`}
              aria-pressed={tab === t.key}
              onClick={() => go(t.key)}
            >
              <span className="tab-l">{t.label}</span>
              <span className="tab-s">{t.sub}</span>
            </button>
          ))}
        </nav>
      </header>

      <div hidden={tab!=="activate"}><Activation go={go} inspect={inspect}/></div>
      {exercise && <section className="act-check">
        <div><b>临时代入 · 新手激活</b>
        <p>{exercise.trial ? exercise.trial.segment+" / "+exercise.trial.change+"。首导没有预设收入，单次价值暂设为零。请独立核对分流与护栏。" : "基线 20%，期望检测 2 个百分点的变化。每日流量是可修改的假设。"} 修改只在本页有效，个人草稿保留。</p></div>
        <button type="button" className="act-link" onClick={()=>go("activate")}>返回激活案例</button>
        <button type="button" className="act-link" onClick={()=>go(tab)}>打开个人草稿</button>
      </section>}
      {tab === "design" && <Designer key={exercise?"trial":"personal"} exercise={exercise}/>}
      {tab === "peek" && <Peeking />}
      {tab === "read" && <Reader key={exercise?"trial":"personal"} exercise={exercise}/>}
      {tab === "log" && <Log />}

      {tab==="read" && <a className="act-next" href="/bundle-lab/simulate/?adoption=0.25">转化率上升，利润也会涨吗？去算一笔套餐账 ↗</a>}
      <footer className="foot">
        <p>
          模型假设与上线核对分开说明。
          <a href="https://github.com/AndyZhang666666/growth-experiment-lab/blob/main/docs/DECISIONS.md">
            查看方法与取舍
          </a>{" "}
          ·{" "}
          <a href="https://github.com/AndyZhang666666/growth-experiment-lab/blob/main/docs/VALIDATION.md">
            查看验证记录
          </a>
          。所有示例为合成数据。
        </p>
      </footer>
    </main>
  );
}
