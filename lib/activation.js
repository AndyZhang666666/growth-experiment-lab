import { interpret, sampleSize } from "./stats.js";
import { releaseReadiness } from "./workflow.js";

// Two cohorts defined before assignment. Each row is a separate synthetic experiment.
// [first exports within 24h, reuses on days 2–7, complaints within 7d] per 10,000 users.
export const cohorts = {
  empty: {
    name: "从空白稿开始", base: [100, 32, 25, 20],
    clue: "68 人没动过第一行字。等他们准备导出时再帮忙，会漏掉谁？",
    results: { example: [2500, 1430, 16], export: [2070, 1190, 24], reminder: [2310, 1030, 112] },
  },
  ready: {
    name: "带着图片进入", base: [100, 91, 84, 20],
    clue: "84 人打开过导出面板，只有 20 人拿到图片。他们已经会编辑了。",
    results: { example: [2110, 1170, 32], export: [2670, 1570, 19], reminder: [2420, 1080, 105] },
  },
};
export const actions = {
  example: {name: "给一张可编辑的样稿", hint: "先改一句，保留从空白开始的入口。"},
  export: {name: "默认导出适配尺寸", hint: "预选适合当前用途的尺寸，仍可更改。"},
  reminder: {name: "当日提醒一次", hint: "只提醒同意接收且尚未导出的人。"},
};
export const decisions = ["小范围复验", "先查流失原因", "停止这个方案"];
const control = [2000, 1200, 20], n = 10000;
const policy = {
  primary: "首次创建作品的用户中，24 小时内成功导出至少一件作品的比例",
  denominator: "同一入口内预先随机分组。按分配人数去重，含未打开导出面板和未收到提醒者",
  threshold: "首导差值的 95% 区间下界须高于 1 个百分点",
  guard: "第 2–7 天复用率下降超过 1 个百分点，或 7 日投诉率上升超过 0.5 个百分点就暂停",
  mde: 0.02,
};
export function trial(cohort, action) {
  if (!Object.hasOwn(cohorts, cohort) || !Object.hasOwn(actions, action)) throw Error("请选择入口和改动");
  const segment = cohorts[cohort], branch = segment.results[action];
  const design = sampleSize({baseline: control[0]/n, mde: policy.mde, mdeType: "absolute"});
  const counts = {n1:n, x1:control[0], n2:n, x2:branch[0]};
  const verdict = interpret(counts);
  const changes = branch.map((v,i) => (v-control[i])/n);
  const guardrails = changes[1] < -.01 || changes[2] > .005 ? "fail" : "pass";
  const gates = {validity:"verified",guardrails,minAbsEffect:.01};
  const readiness = releaseReadiness({verdict,test:verdict.test,ci:verdict.ci},gates);
  return {
    kind:"activation-exercise", version:1, synthetic:true, segment:segment.name,
    change:actions[action].name, baselinePer100:segment.base, policy, design,
    metrics:["24 小时首导","第 2–7 天复用","7 日投诉"], perArm:n, control, treatment:branch,
    changes, interval:verdict.ci, p:verdict.test.pValue, gates, readiness,
    assumptions:"合成单次试验，假定随机分流、埋点、固定终点与七日观察窗已核对。护栏按观测值触发复查，各方案不能择优当成一场实验。",
  };
}
export function decisionRecord(result,decision,reason) {
  if (!decisions.includes(decision) || !result?.synthetic || !reason?.trim()) throw Error("请写一句选择理由");
  return {...result,decision,reason:reason.trim()};
}
