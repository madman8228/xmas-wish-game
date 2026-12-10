"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../lib/supabase";
import { Sparkles, ArrowRight, TreePine } from "lucide-react";

export default function HomePage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [skin, setSkin] = useState("classic");
  const [loading, setLoading] = useState(false);

  const handleCreateTree = async (e) => {
    e.preventDefault();
    if (!name.trim() || !pin.trim()) return;
    setLoading(true);

    // 生成全网唯一的随机房间号（例如：k8x2p9）
    const randomId = Math.random().toString(36).substring(2, 8);

    const { error } = await supabase.from("trees").insert([
      {
        id: randomId,
        name: name.trim(),
        pin: pin.trim(),
        skin: skin,
      },
    ]);

    if (error) {
      alert("创建失败，请检查数据库配置：" + error.message);
      setLoading(false);
      return;
    }

    // 创建成功后，直接跳转到专属圣诞树网址
    router.push(`/tree/${randomId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-emerald-950/40 to-slate-950 flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-slate-900/90 border border-emerald-800/60 rounded-3xl p-7 shadow-2xl">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/20 text-emerald-400 mb-3">
            <TreePine className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-amber-300 flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5" /> 创建你的魔法圣诞树
          </h1>
          <p className="text-xs text-slate-400 mt-2">
            生成专属链接发给好友，收集秘密祝福，12月25日一起拆盲盒！
          </p>
        </div>

        <form onSubmit={handleCreateTree} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">你的名字 / 树名</label>
            <input
              required
              placeholder="例如：Alex 的圣诞树"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">选择树皮肤（2026 潮流款）</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSkin("classic")}
                className={`p-3 rounded-xl border text-center transition ${
                  skin === "classic"
                    ? "bg-emerald-900/60 border-emerald-400 text-white"
                    : "bg-slate-800/60 border-slate-700 text-slate-400"
                }`}
              >
                <div className="text-2xl mb-1">🎄</div>
                <div className="text-xs font-medium">经典森林绿</div>
              </button>
              <button
                type="button"
                onClick={() => setSkin("pink")}
                className={`p-3 rounded-xl border text-center transition ${
                  skin === "pink"
                    ? "bg-pink-900/60 border-pink-400 text-white"
                    : "bg-slate-800/60 border-slate-700 text-slate-400"
                }`}
              >
                <div className="text-2xl mb-1">🎀</div>
                <div className="text-xs font-medium">网红芭比粉</div>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">设置 4 位管理密码（用于未来拆封/管理）</label>
            <input
              required
              maxLength={4}
              placeholder="例如：1225"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:border-emerald-500 outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold py-3.5 rounded-xl flex items-center justify-center gap-2 transition shadow-lg mt-2"
          >
            {loading ? "正在生成专属圣诞树..." : "立即生成我的专属链接"}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
