"use client";
import { useEffect, useState } from "react";
import { decodeDraft } from "./workflow";
export function useDraft(scope, defaults, preview) {
  const [values, setValues] = useState(preview ?? defaults),
    [ready, setReady] = useState(false),
    [status, setStatus] = useState("输入仅保存在当前浏览器，不上传。");
  const ephemeral=Boolean(preview);
  const key = "growth-lab:" + scope + ":v1";
  useEffect(() => {
    if (ephemeral) return;
    try {
      const raw = localStorage.getItem(key),
        v = decodeDraft(raw, defaults);
      if (v) {
        setValues(v);
        setStatus("已恢复本机输入；上线核对需重新确认。");
      } else if (raw) {
        localStorage.removeItem(key);
        setStatus("旧草稿无法恢复，已使用示例输入。");
      }
    } catch {
      setStatus("本地存储不可用，仍可计算和导出。");
    }
    setReady(true);
  }, [key,ephemeral]);
  useEffect(() => {
    if (ephemeral || !ready) return;
    try {
      localStorage.setItem(key, JSON.stringify({ version: 1, values }));
    } catch {
      setStatus("草稿保存失败，当前输入仍可使用。");
    }
  }, [key, ready, values, ephemeral]);
  return {
    values,
    set: (k, v) => setValues((p) => ({ ...p, [k]: v })),
    reset: () => {
      setValues({ ...(preview ?? defaults) });
      setStatus("已恢复合成示例输入。");
    },
    status: ephemeral?"激活案例副本，不写入你的草稿。":status,
  };
}
