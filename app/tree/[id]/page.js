"use client";
import React, { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "../../../lib/supabase";
import { Sparkles, Lock, Unlock, Share2, Plus, X, Crown, EyeOff, TreePine } from "lucide-react";

const ORNAMENT_TYPES = [
  { id: "matcha", emoji: "🍵", name: "抹茶拿铁", isPremium: false },
  { id: "bow", emoji: "🎀", name: "丝绒蝴蝶结", isPremium: false },
  { id: "croissant", emoji: "🥐", name: "可颂面包", isPremium: false },
  { id: "bell", emoji: "🔔", name: "金色铃铛", isPremium: false },
  { id: "unicorn", emoji: "🦄", name: "发光独角兽", isPremium: true },
  { id: "crown", emoji: "👑", name: "皇冠礼盒", isPremium: true },
];

export default function UserTreePage() {
  const params = useParams();
  const router = useRouter();
  const treeId = params.id;

  const [tree, setTree] = useState(null);
  const [ornaments, setOrnaments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedTool, setSelectedTool] = useState(ORNAMENT_TYPES[0]);
  const [pendingPos, setPendingPos] = useState(null);
  const [senderName, setSenderName] = useState("");
  const [wishText, setWishText] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [activeWish, setActiveWish] = useState(null);
  const [isXmasDay, setIsXmasDay] = useState(false);

  const treeRef = useRef(null);

  // 从云端数据库加载这棵树的数据和所有挂件
  useEffect(() => {
    async function fetchData() {
      const { data: treeData } = await supabase
        .from("trees")
        .select("*")
        .eq("id", treeId)
        .single();

      if (treeData) {
        setTree(treeData);
        const { data: ornData } = await supabase
          .from("ornaments")
          .select("*")
          .eq("tree_id", treeId)
          .order("created_at", { ascending: true });
        if (ornData) setOrnaments(ornData);
      }
      setLoading(false);
    }
    if (treeId) fetchData();
  }, [treeId]);

  const handleTreeClick = (e) => {
    if (!treeRef.current) return;
    const rect = treeRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

    if (yPercent < 15 || yPercent > 88) {
      alert("请点击圣诞树的树枝区域挂上装饰哦！");
      return;
    }

    if (selectedTool.isPremium) {
      const ok = window.confirm(
        `【变现演示】"${selectedTool.name}" 为稀有挂件。\n点击确定模拟"观看15秒广告 / 支付$0.99"解锁！`
      );
      if (!ok) return;
    }

    setPendingPos({ x: xPercent, y: yPercent });
  };

  const handleAddWish = async (e) => {
    e.preventDefault();
    if (!wishText.trim() || (!isAnonymous && !senderName.trim())) return;
    setSubmitting(true);

    const newRecord = {
      tree_id: treeId,
      x: Number(pendingPos.x.toFixed(1)),
      y: Number(pendingPos.y.toFixed(1)),
      emoji: selectedTool.emoji,
      sender: isAnonymous ? "神秘圣诞老人" : senderName.trim(),
      message: wishText.trim(),
      is_premium: selectedTool.isPremium,
      is_anonymous: isAnonymous,
    };

    const { data, error } = await supabase
      .from("ornaments")
      .insert([newRecord])
      .select()
      .single();

    if (error) {
      alert("保存失败：" + error.message);
    } else if (data) {
      setOrnaments([...ornaments, data]);
      setPendingPos(null);
      setSenderName("");
      setWishText("");
      setIsAnonymous(false);
    }
    setSubmitting(false);
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("专属链接已复制！快发到朋友圈或发给好友，让他们来挂祝福吧！");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-amber-300">
        正在从云端加载魔法圣诞树...
      </div>
    );
  }

  if (!tree) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-slate-300">找不到这棵圣诞树，可能链接有误。</p>
        <button
          onClick={() => router.push("/")}
          className="bg-emerald-600 px-5 py-2.5 rounded-xl text-sm font-bold"
        >
          去创建一棵属于我的树
        </button>
      </div>
    );
  }

  const isPink = tree.skin === "pink";

  return (
    <div
      className={`min-h-screen bg-gradient-to-b ${
        isPink
          ? "from-slate-950 via-pink-950/40 to-slate-950"
          : "from-slate-950 via-emerald-950/40 to-slate-950"
      } flex flex-col items-center px-4 py-6 relative`}
    >
      {/* 飘雪 */}
      {[...Array(16)].map((_, i) => (
        <div
          key={i}
          className="snowflake text-sm opacity-70"
          style={{
            left: `${(i * 6.2) % 100}%`,
            animationDuration: `${6 + (i % 5)}s`,
            animationDelay: `${i * 0.4}s`,
          }}
        >
          ❄
        </div>
      ))}

      {/* 顶部栏 */}
      <div className="w-full max-w-md flex justify-between items-center mb-4 z-10">
        <button
          onClick={() => setIsXmasDay(!isXmasDay)}
          className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium ${
            isXmasDay ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-300 border border-slate-700"
          }`}
        >
          {isXmasDay ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          {isXmasDay ? "已拆封(演示)" : "封存中(点此模拟拆封)"}
        </button>

        <button
          onClick={handleShare}
          className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-medium shadow-lg"
        >
          <Share2 className="w-3.5 h-3.5" /> 复制专属链接
        </button>
      </div>

      {/* 树标题 */}
      <div className="text-center mb-2 z-10">
        <h1 className="text-2xl font-bold text-amber-300 flex items-center justify-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400" />
          {tree.name}
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          已永久收录 <span className="text-amber-400 font-bold">{ornaments.length}</span> 份云端祝福 · 点击树枝挂上装饰
        </p>
      </div>

      {/* 圣诞树舞台 */}
      <div
        ref={treeRef}
        onClick={handleTreeClick}
        className="relative w-full max-w-sm h-[420px] my-2 select-none cursor-crosshair flex items-center justify-center"
      >
        <svg viewBox="0 0 300 380" className="w-full h-full drop-shadow-2xl">
          <rect x="132" y="315" width="36" height="45" rx="4" fill="#5c3a21" />
          <polygon points="150,140 40,320 260,320" fill={isPink ? "#9d174d" : "#065f46"} />
          <polygon points="150,85 60,240 240,240" fill={isPink ? "#be185d" : "#047857"} />
          <polygon points="150,35 85,160 215,160" fill={isPink ? "#db2777" : "#059669"} />
          <polygon
            points="150,8 157,26 176,26 161,37 166,55 150,44 134,55 139,37 124,26 143,26"
            fill="#fbbf24"
            className="animate-pulse"
          />
        </svg>

        {ornaments.map((item) => (
          <button
            key={item.id}
            onClick={(e) => {
              e.stopPropagation();
              setActiveWish(item);
            }}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform hover:scale-125 ${
              item.is_premium ? "animate-bounce" : ""
            }`}
          >
            <div
              className={`text-2xl sm:text-3xl drop-shadow-md ${
                item.is_premium ? "ring-2 ring-amber-400 rounded-full bg-amber-500/20 p-0.5" : ""
              }`}
            >
              {item.emoji}
            </div>
            <span className="block text-[10px] bg-slate-900/90 text-amber-200 px-1.5 py-0.5 rounded-full -mt-1 border border-slate-700 whitespace-nowrap">
              {item.sender}
            </span>
          </button>
        ))}
      </div>

      {/* 挂件工具栏 */}
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-3 z-10 shadow-xl">
        <div className="text-xs text-slate-400 mb-2 flex justify-between">
          <span>选一个 2026 潮流挂件，再点树枝放置：</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ORNAMENT_TYPES.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setSelectedTool(tool)}
              className={`flex items-center gap-2 p-2 rounded-xl border text-left transition ${
                selectedTool.id === tool.id
                  ? "bg-emerald-900/60 border-emerald-400 text-white"
                  : "bg-slate-800/60 border-slate-700/60 text-slate-300"
              }`}
            >
              <span className="text-xl">{tool.emoji}</span>
              <div className="overflow-hidden">
                <div className="text-xs font-medium truncate">{tool.name}</div>
                {tool.isPremium && (
                  <div className="text-[10px] text-amber-400 flex items-center gap-0.5">
                    <Crown className="w-2.5 h-2.5" /> 稀有
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 裂变钩子：我也要建一棵 */}
      <button
        onClick={() => router.push("/")}
        className="mt-5 text-xs text-amber-300 hover:text-amber-200 flex items-center gap-1.5 bg-slate-900/80 border border-amber-500/30 px-4 py-2 rounded-full z-10"
      >
        <TreePine className="w-4 h-4" /> 我也要建一棵属于自己的圣诞树 →
      </button>

      {/* 弹窗 1：写祝福 */}
      {pendingPos && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddWish}
            className="bg-slate-900 border border-emerald-700 rounded-2xl p-5 w-full max-w-sm shadow-2xl"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-amber-300 flex items-center gap-2">
                <span className="text-2xl">{selectedTool.emoji}</span> 挂上你的祝福
              </h3>
              <button type="button" onClick={() => setPendingPos(null)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <label className="flex items-center gap-2 text-xs text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="rounded"
                />
                <EyeOff className="w-3.5 h-3.5" /> 开启匿名模式（让树主猜猜我是谁）
              </label>

              {!isAnonymous && (
                <div>
                  <label className="block text-xs text-slate-400 mb-1">你的昵称</label>
                  <input
                    required
                    placeholder="例如：你的好朋友"
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs text-slate-400 mb-1">秘密祝福内容</label>
                <textarea
                  required
                  rows={3}
                  placeholder="写下想对树主说的话..."
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> {submitting ? "正在存入云端..." : "挂上圣诞树"}
            </button>
          </form>
        </div>
      )}

      {/* 弹窗 2：查看祝福 */}
      {activeWish && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-amber-500/50 rounded-2xl p-6 w-full max-w-sm text-center relative shadow-2xl">
            <button
              onClick={() => setActiveWish(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="text-5xl mb-3">{activeWish.emoji}</div>
            <h4 className="text-lg font-bold text-amber-300 mb-1">来自 {activeWish.sender}</h4>

            {isXmasDay ? (
              <div className="mt-4 bg-slate-800/80 border border-amber-500/30 rounded-xl p-4 text-sm text-slate-200 leading-relaxed">
                “{activeWish.message}”
              </div>
            ) : (
              <div className="mt-4 bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-xs text-slate-400 space-y-2">
                <Lock className="w-6 h-6 text-amber-400 mx-auto" />
                <p className="font-medium text-slate-200">祝福已封存至 12 月 25 日</p>
                {activeWish.is_anonymous && (
                  <button
                    onClick={() => alert("【变现钩子】支付 $0.99 即可提前解锁发送者所在城市与首字母线索！")}
                    className="w-full mt-2 bg-amber-500/20 border border-amber-500/50 text-amber-300 py-2 rounded-lg font-medium"
                  >
                    🔍 偷看匿名发送者线索 ($0.99)
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
