import "./globals.css";

export const metadata = {
  title: "我的魔法圣诞树 - 挂上你的秘密祝福",
  description: "邀请好友一起装扮圣诞树，所有祝福将封存至圣诞节当天开启！",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh">
      <body className="bg-slate-950 text-white antialiased overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
