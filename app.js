const BUILTIN = [
  { title: "文章润色", category: "写作", content: "请帮我润色下面这段文字，保持原意，让表达更清晰、自然、有感染力，并说明你改了哪些地方：\n\n{粘贴你的文字}" },
  { title: "小红书文案", category: "写作", content: "你是一位小红书博主。请围绕「{主题}」写一篇文案：开头要有钩子，中间分点分享真实体验，结尾引导互动，并给出 5 个话题标签。" },
  { title: "代码解释", category: "编程", content: "请逐段解释下面这段代码是做什么的，指出潜在的 bug 和可以优化的地方，并给出改进后的版本：\n\n{粘贴代码}" },
  { title: "报错排查", category: "编程", content: "我运行程序时遇到了这个报错：\n\n{粘贴报错信息}\n\n请分析最可能的原因，按可能性排序，并给出一步步的排查和修复方法。" },
  { title: "费曼学习法", category: "学习", content: "请用费曼学习法教我「{概念}」：先用小学生能懂的话解释，再举一个生活中的例子，最后出 3 道题考考我。" },
  { title: "英语口语陪练", category: "学习", content: "请扮演我的英语口语陪练，围绕「{场景}」和我对话。每轮先纠正我上一句的语法错误，再继续提问，难度适合中级水平。" },
  { title: "会议纪要", category: "办公", content: "请把下面的会议记录整理成纪要，包含：会议主题、关键结论、待办事项（负责人和截止时间）、遗留问题：\n\n{粘贴会议记录}" },
  { title: "邮件起草", category: "办公", content: "请帮我写一封邮件。收件人是{对方身份}，目的是{目的}，语气要{礼貌/正式/友好}，控制在 200 字以内。" },
  { title: "旅行规划", category: "生活", content: "我计划去{目的地}玩{天数}天，预算约{预算}，喜欢{兴趣}。请帮我规划每天的行程，包含交通、住宿区域和必吃美食。" },
  { title: "健身计划", category: "生活", content: "我是{年龄}岁，目标是{增肌/减脂/保持健康}，每周能练{次数}次，每次{时长}分钟，器械有{器械}。请帮我制定一周训练计划和饮食建议。" },
  { title: "头脑风暴", category: "创意", content: "请围绕「{主题}」帮我头脑风暴 10 个有创意的想法，从最常规到最疯狂排序，每个想法用一句话说明亮点。" },
  { title: "决策分析", category: "创意", content: "我正在纠结要不要{决策}。请帮我列出利弊、最好和最坏的情况、我可能忽略的因素，最后给出你的建议和理由。" },
];

const KEY = "ai-prompt-toolbox-custom";
let custom = JSON.parse(localStorage.getItem(KEY) || "[]");
let activeCategory = "全部";
let keyword = "";

const grid = document.getElementById("grid");
const empty = document.getElementById("empty");
const filters = document.getElementById("filters");
const toast = document.getElementById("toast");

function allTemplates() {
  return [...BUILTIN.map(t => ({ ...t, builtin: true })), ...custom];
}

function renderFilters() {
  const cats = ["全部", ...new Set(allTemplates().map(t => t.category))];
  filters.innerHTML = "";
  cats.forEach(cat => {
    const btn = document.createElement("button");
    btn.textContent = cat;
    btn.className = cat === activeCategory ? "active" : "";
    btn.onclick = () => { activeCategory = cat; render(); };
    filters.appendChild(btn);
  });
}

function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1800);
}

function render() {
  renderFilters();
  const list = allTemplates().filter(t =>
    (activeCategory === "全部" || t.category === activeCategory) &&
    (t.title + t.category + t.content).toLowerCase().includes(keyword.toLowerCase())
  );
  grid.innerHTML = "";
  empty.hidden = list.length > 0;
  list.forEach(t => {
    const card = document.createElement("article");
    card.className = "card";
    const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = t.category;
    const h = document.createElement("h3"); h.textContent = t.title;
    const p = document.createElement("p"); p.textContent = t.content;
    const row = document.createElement("div"); row.className = "row";
    const copy = document.createElement("button");
    copy.className = "primary"; copy.textContent = "复制提示词";
    copy.onclick = async () => {
      await navigator.clipboard.writeText(t.content);
      showToast("已复制，去粘贴给 AI 吧");
    };
    row.appendChild(copy);
    if (!t.builtin) {
      const del = document.createElement("button");
      del.className = "ghost"; del.textContent = "删除";
      del.onclick = () => {
        custom = custom.filter(c => c.id !== t.id);
        localStorage.setItem(KEY, JSON.stringify(custom));
        render();
      };
      row.appendChild(del);
    }
    card.append(tag, h, p, row);
    grid.appendChild(card);
  });
}

document.getElementById("search").addEventListener("input", e => {
  keyword = e.target.value.trim();
  render();
});

document.getElementById("add-form").addEventListener("submit", e => {
  e.preventDefault();
  const data = new FormData(e.target);
  custom.push({
    id: Date.now(),
    title: data.get("title").trim(),
    category: data.get("category").trim(),
    content: data.get("content").trim(),
  });
  localStorage.setItem(KEY, JSON.stringify(custom));
  e.target.reset();
  activeCategory = "全部";
  render();
  showToast("模板已保存");
});

render();
