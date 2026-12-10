"use client";
import React, { useState, useRef } from "react";
import { Sparkles, Gift, Lock, Unlock, Share2, Plus, X, Crown } from "lucide-react";

const ORNAMENT_TYPES = [
  { id: "ball-red", emoji: "🔴", name: "经典红球", isPremium: false },
  { id: "bell", emoji: "🔔", name: "金色铃铛", isPremium: false },
  { id: "candy", emoji: "🍬", name: "拐杖糖", isPremium: false },
  { id: "ginger", emoji: "🍪", name: "姜饼人", isPremium: false },
  { id: "unicorn", emoji: "🦄", name: "发光独角兽(广告解锁)", isPremium: true },
  { id: "crown", emoji: "👑", name: "皇冠礼盒(VIP付费)", isPremium: true },
];

export default function XmasTreeGame() {
  const [treeName, setTreeName] = useState("Evergreen 的魔法圣诞树");
  const [isEditingName, setIsEditingName] = useState(false);

  // 初始自带的示例挂件
  const [ornaments, setOrnaments] = useState([
    { id: 1, x: 48, y: 35, emoji: "🔔", sender: "Ivy", message: "愿我们今年冬天有喝不完的热可可，和数不清的快乐！", isPremium: false },
    { id: 2, x: 38, y: 55, emoji: "🍪", sender: "Nico", message: "圣诞快乐！新的一年继续一起发光发热吧～", isPremium: false },
    { id: 3, x: 60, y: 68, emoji: "🦄", sender: "Avery", message: "很高兴今年认识了你，期待明年的每一次见面！", isPremium: true },
  ]);

  // 选中的待挂饰品与弹窗状态
  const [selectedTool, setSelectedTool] = useState(ORNAMENT_TYPES[0]);
  const [pendingPos, setPendingPos] = useState(null);
  const [senderName, setSenderName] = useState("");
  const [wishText, setWishText] = useState("");

  // 查看祝福弹窗
  const [activeWish, setActiveWish] = useState(null);
  // 模拟时间开关（方便你测试圣诞节前封存 vs 圣诞节当天解锁）
  const [isXmasDay, setIsXmasDay] = useState(false);

  const treeRef = useRef(null);

  // 点击树身放置挂件
  const handleTreeClick = (e) => {
    if (!treeRef.current) return;
    const rect = treeRef.current.getBoundingClientRect();
    const xPercent = ((e.clientX - rect.left) / rect.width) * 100;
    const yPercent = ((e.clientY - rect.top) / rect.height) * 100;

    // 简单的树形区域判定（防止挂到太偏的空气里）
    if (yPercent < 15 || yPercent > 88) {
      alert("请把挂件挂在圣诞树的树枝上哦！");
      return;
    }

    if (selectedTool.isPremium) {
      const confirmUnlock = window.confirm(
        `【变现演示】"${selectedTool.name}" 属于稀有挂件。\n点击确定模拟"观看15秒激励广告/支付$0.99"立即解锁使用！`
      );
      if (!confirmUnlock) return;
    }

    setPendingPos({ x: xPercent, y: yPercent });
  };

  // 提交新祝福
  const handleAddWish = (e) => {
    e.preventDefault();
    if (!senderName.trim() || !wishText.trim()) return;

    const newOrnament = {
      id: Date.now(),
      x: pendingPos.x,
      y: pendingPos.y,
      emoji: selectedTool.emoji,
      sender: senderName.trim(),
      message: wishText.trim(),
      isPremium: selectedTool.isPremium,
    };

    setOrnaments([...ornaments, newOrnament]);
    setPendingPos(null);
    setSenderName("");
    setWishText("");
  };

  // 复制分享链接
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert("专属圣诞树链接已复制！快发给好友来挂祝福吧！");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-emerald-950/40 to-slate-950 flex flex-col items-center px-4 py-6 relative">
      {/* 飘雪背景 */}
      {[...Array(18)].map((_, i) => (
        <div
          key={i}
          className="snowflake text-sm opacity-70"
          style={{
            left: `${(i * 5.5) % 100}%`,
            animationDuration: `${6 + (i % 6)}s`,
            animationDelay: `${i * 0.4}s`,
          }}
        >
          ❄
        </div>
      ))}

      {/* 顶部控制栏：演示模式切换 & 分享 */}
      <div className="w-full max-w-md flex justify-between items-center mb-4 z-10">
        <button
          onClick={() => setIsXmasDay(!isXmasDay)}
          className={`text-xs px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium transition ${
            isXmasDay ? "bg-amber-500 text-slate-950" : "bg-slate-800 text-slate-300 border border-slate-700"
          }`}
        >
          {isXmasDay ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          {isXmasDay ? "当前：12月25日(已拆封)" : "当前：封存期(点击模拟拆封)"}
        </button>

        <button
          onClick={handleShare}
          className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 rounded-full flex items-center gap-1.5 font-medium shadow-lg"
        >
          <Share2 className="w-3.5 h-3.5" /> 邀请好友挂饰
        </button>
      </div>

      {/* 树名标题 */}
      <div className="text-center mb-2 z-10">
        {isEditingName ? (
          <div className="flex gap-2 justify-center">
            <input
              value={treeName}
              onChange={(e) => setTreeName(e.target.value)}
              className="bg-slate-800 border border-emerald-500 rounded px-3 py-1 text-center text-lg font-bold"
            />
            <button
              onClick={() => setIsEditingName(false)}
              className="bg-emerald-600 px-3 py-1 rounded text-sm"
            >
              保存
            </button>
          </div>
        ) : (
          <h1
            onClick={() => setIsEditingName(true)}
            className="text-2xl font-bold text-amber-300 flex items-center justify-center gap-2 cursor-pointer hover:opacity-80"
          >
            <Sparkles className="w-5 h-5 text-amber-400" />
            {treeName}
          </h1>
        )}
        <p className="text-xs text-slate-400 mt-1">
          已收到 <span className="text-amber-400 font-bold">{ornaments.length}</span> 份秘密祝福 · 点击树枝挂上你的装饰
        </p>
      </div>

      {/* 圣诞树互动游戏主舞台 */}
      <div
        ref={treeRef}
        onClick={handleTreeClick}
        className="relative w-full max-w-sm h-[430px] my-2 select-none cursor-crosshair flex items-center justify-center"
      >
        {/* SVG 矢量分层圣诞树 */}
        <svg viewBox="0 0 300 380" className="w-full h-full drop-shadow-[0_0_25px_rgba(16,185,129,0.25)]">
          {/* 树干 */}
          <rect x="132" y="315" width="36" height="45" rx="4" fill="#5c3a21" />
          {/* 树冠底层 */}
          <polygon points="150,140 40,320 260,320" fill="#065f46" />
          {/* 树冠中层 */}
          <polygon points="150,85 60,240 240,240" fill="#047857" />
          {/* 树冠顶层 */}
          <polygon points="150,35 85,160 215,160" fill="#059669" />
          {/* 树顶大星星 */}
          <polygon
            points="150,8 157,26 176,26 161,37 166,55 150,44 134,55 139,37 124,26 143,26"
            fill="#fbbf24"
            className="animate-pulse"
          />
        </svg>

        {/* 已挂上的装饰品列表 */}
        {ornaments.map((item) => (
          <button
            key={item.id}
            onClick={(e) => {
              e.stopPropagation();
              setActiveWish(item);
            }}
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 group transition-transform hover:scale-125 focus:outline-none ${
              item.isPremium ? "animate-bounce" : ""
            }`}
          >
            <div
              className={`text-2xl sm:text-3xl drop-shadow-md ${
                item.isPremium ? "ring-2 ring-amber-400 rounded-full bg-amber-500/20 p-0.5" : ""
              }`}
            >
              {item.emoji}
            </div>
            <span className="block text-[10px] bg-slate-900/85 text-amber-200 px-1.5 py-0.5 rounded-full -mt-1 border border-slate-700 whitespace-nowrap">
              {item.sender}
            </span>
          </button>
        ))}
      </div>

      {/* 底部挂件选择工具栏 */}
      <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl p-3 z-10 shadow-xl">
        <div className="text-xs text-slate-400 mb-2 flex justify-between">
          <span>1. 选择挂件，然后点击上方圣诞树放置：</span>
          <span className="text-amber-400">支持付费/广告道具</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {ORNAMENT_TYPES.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setSelectedTool(tool)}
              className={`flex items-center gap-2 p-2 rounded-xl border text-left transition ${
                selectedTool.id === tool.id
                  ? "bg-emerald-900/60 border-emerald-400 text-white"
                  : "bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <span className="text-xl">{tool.emoji}</span>
              <div className="overflow-hidden">
                <div className="text-xs font-medium truncate">{tool.name.split("(")[0]}</div>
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

      {/* 弹窗 1：填写祝福语 */}
      {pendingPos && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddWish}
            className="bg-slate-900 border border-emerald-700 rounded-2xl p-5 w-full max-w-sm shadow-2xl"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-amber-300 flex items-center gap-2">
                <span className="text-2xl">{selectedTool.emoji}</span> 写下你的秘密祝福
              </h3>
              <button type="button" onClick={() => setPendingPos(null)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">你的昵称</label>
                <input
                  required
                  placeholder="例如：圣诞小精灵"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-emerald-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">祝福内容（将封存至12月25日）</label>
                <textarea
                  required
                  rows={3}
                  placeholder="写下想对树主人说的话..."
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm focus:border-emerald-500 outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full mt-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> 挂上圣诞树并封存
            </button>
          </form>
        </div>
      )}

      {/* 弹窗 2：查看挂件祝福 */}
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
            <h4 className="text-lg font-bold text-amber-300 mb-1">来自 {activeWish.sender} 的信件</h4>

            {isXmasDay ? (
              <div className="mt-4 bg-slate-800/80 border border-amber-500/30 rounded-xl p-4 text-sm text-slate-200 leading-relaxed">
                “{activeWish.message}”
              </div>
            ) : (
              <div className="mt-4 bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-xs text-slate-400 space-y-2">
                <Lock className="w-6 h-6 text-amber-400 mx-auto" />
                <p className="font-medium text-slate-200">信件已施展圣诞封存魔法！</p>
                <p>12 月 25 日圣诞节当天自动解锁开启。</p>
                <button
                  onClick={() => setIsXmasDay(true)}
                  className="text-amber-400 underline pt-1 block mx-auto"
                >
                  (点此模拟查看拆封后的效果)
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
