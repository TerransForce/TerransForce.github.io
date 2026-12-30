// A small, offline index of the public pages. No model or network request here.
// Each match opens a particular page in the illustrated portfolio.
const home = 'https://terransforce.github.io/';
const records = [
  [
    'greeting',
    'about',
    0,
    'Kanghui Du',
    home,
    /^(?:(?:hi|hey|hello|你好|こんにちは)[,，!！ ]*)?(?:mia|米娅|ミア)?[ ,，]*(?:who are you|what can you do|你是谁|你能做什么|あなたは誰)?[!！?？。. ]*$/i,
    'Welcome to Kanghui Du’s homepage! I’m Mia. You can ask me where he studied, watch videos from his research or send him a letter.',
    '欢迎来到杜康晖的个人主页！我是米娅。你可以问我他在哪里读书、看他的研究视频，或者给他写封信。',
    'Kanghui Du のホームページへようこそ。ご案内役のミアです。経歴や研究の動画をご紹介できます。ご本人にお手紙も書けますよ。',
  ],
  [
    'contact',
    'contact',
    0,
    'Contact',
    home + '#contact',
    /contact|e-?mail|write to|write a letter|collaborat|联系|邮箱|邮件|合作|写信|連絡|メール|共同研究/i,
    'You can write to Kanghui here. Leave your name, email and a short note on the stationery so he can reply.',
    '可以在这里给他写信。留下姓名、邮箱和正文，方便他回信。',
    'こちらからメッセージを送れます。お名前、返信用のメールアドレスと本文をお書きください。',
  ],
  [
    'fairplus',
    'news',
    1,
    'FAIR plus',
    'https://fairplus.cn/en/activity/1-7/',
    /fair\s*(?:plus|\+)|shenzhen|深圳|深セン|分论坛|(?:他|康晖).*主持.*(?:会议|论坛)|co-?chair/i,
    'In April 2026, Kanghui and Ruojing Wang co-organized and co-chaired the Human–Robot Interaction Technology session at FAIR plus in Shenzhen.',
    '2026 年 4 月，他和 Ruojing Wang 在深圳 FAIR plus 共同组织并主持了人机交互技术分论坛。',
    '2026 年 4 月、深圳の FAIR plus で Ruojing Wang 氏とヒューマンロボットインタラクション技術の分科会を共同で企画し、司会を務めました。',
  ],
  [
    'news',
    'news',
    0,
    'News',
    home + '#news',
    /news|conference|service|committee|editor|2026|mleil|新闻|动态|学术活动|会议|学会|委員/i,
    'In 2026 he served on the MLEIL program committee and joined the editorial team for a Robot Learning special issue. The next page covers conferences.',
    '2026 年，他担任 MLEIL 技术程序委员会委员，并加入 Robot Learning 专刊编辑团队。下一页还有会议活动。',
    '2026 年は MLEIL のプログラム委員を務め、Robot Learning の特集号の編集に参加しました。次のページには学会活動をまとめています。',
  ],
  [
    'projects',
    'projects',
    0,
    'Projects',
    home + '#about',
    /^(?=.*moon\s*shot)(?=.*crest)|^(?!.*(?:moon\s*shot|crest|avatar|アバター|石黑浩|石黒浩|神田崇行|登月计划)).*(?:project|项目|プロジェクト)/i,
    'The map covers two JST projects he contributed to in Japan. Moonshot explores living with avatars. CREST studies how people interact with robots in public spaces.',
    '地图里有他参与的两个日本 JST 项目。Moonshot 关注人与化身共生，CREST 研究公共空间里的人机交互。',
    '日本の JST の二つのプロジェクトに参加しました。Moonshot はアバター共生社会、CREST は公共空間での人とロボットの関わりがテーマです。',
  ],
  [
    'moonshot',
    'projects',
    0,
    'JST · Moonshot',
    'https://www.jst.go.jp/moonshot/program/pdf/ms1_r7_gaibu_pg.pdf#page=45',
    /moon\s*shot|avatar|アバター|石黑浩|石黒浩|登月计划/i,
    'Kanghui contributed through the HRI Lab’s work on moral computing. The first five years of Hiroshi Ishiguro’s avatar project had ¥9.08 billion in commissioned funding across the whole project.',
    '他通过京都大学 HRI 实验室的道德计算研究参与石黑浩主持的化身共生社会项目。最初五年的委托研究经费合计 90.8 亿日元，金额涵盖整个项目。',
    '石黒浩氏が率いるアバター共生社会の研究に、HRI 研究室の道徳計算の研究を通じて参加しました。プロジェクト全体の当初 5 年間の委託研究費は 90.8 億円です。',
  ],
  [
    'crest',
    'projects',
    1,
    'JST · CREST',
    'https://www.jst.go.jp/kisoken/crest/evaluation/research_area/r06/CREST_r06_08_SY.pdf#page=5',
    /crest|神田崇行/i,
    'He studied how people and robots share public spaces in Takayuki Kanda’s CREST project. The project ran from 2017 to 2023 and received ¥289 million in total research funding.',
    '2017 至 2023 年，神田崇行主持的 CREST 项目研究公共空间中人与机器人的交互。杜康晖参与了这项研究，整个项目的研究经费为 2.89 亿日元。',
    '神田崇行氏が率いた CREST で、公共空間における人とロボットの関わりを研究しました。2017 年から 2023 年にかけてのプロジェクト全体の研究費は 2.89 億円です。',
  ],
  [
    'teaching',
    'teaching',
    1,
    'Teaching',
    home + '#teaching',
    /teach|taught|course|\bTA\b|class(?:es)?\b|教学|助教|教过|课程|授業|講義/i,
    'He assisted with five courses at Kyoto University, including Introduction to Artificial Intelligence and Human-Robot Interaction. The owl carries the course list.',
    '他在京都大学做过五门课的助教，包括人工智能导论和人机交互。点猫头鹰可以看到完整课程表。',
    '京都大学で人工知能入門やヒューマンロボットインタラクションなど、5 科目のティーチングアシスタントを務めました。',
  ],
  [
    'awards',
    'about',
    3,
    'Awards',
    home + '#teaching',
    /awards?|grants?|fellow|icpc|jsps|奖项|获奖|得过什么奖|资助|竞赛|奨励|受賞/i,
    'His profile lists a JSPS DC1 fellowship, a ¥220,000 JSPS grant as principal investigator, and a bronze medal at the ACM-ICPC Asia Beijing Regional.',
    '他的个人主页列出了 JSPS DC1 研究员经历、以项目负责人身份获得的 22 万日元 JSPS 经费，以及 ACM-ICPC 亚洲区北京区域赛铜奖。',
    'プロフィールには JSPS 特別研究員 DC1、研究代表者としての JSPS 研究費 22 万円、ACM-ICPC アジア北京地区大会の銅メダルが掲載されています。',
  ],
  [
    'jlpt',
    'about',
    3,
    'JLPT N1',
    home + '#news',
    /jlpt|日语|日本語能力|japanese (?:ability|proficiency)|speak japanese/i,
    'He passed level N1 of the Japanese-Language Proficiency Test in December 2022.',
    '他在 2022 年 12 月通过了日语能力考试 N1。',
    '2022 年 12 月に日本語能力試験 N1 に合格しました。',
  ],
  [
    'education',
    'about',
    2,
    'Education',
    home + '#about',
    /educat|ph\.?\s*d|doctorate|graduate|degrees?|studied at|master['’]?s|bachelor|学历|教育经历|博士(?!后|论文)|毕业|畢業|本科|硕士|哪(?:所|个)?(?:大学|学校)|什么大学|读(?:的)?(?:大学|研|博)|母校|where (?:did|has) .{0,23}(?:study|go to school)|alma mater|出身大学|出身校|卒業|学歴|学位|修士/i,
    'He earned a Ph.D. in human–robot interaction at Kyoto University in September 2025, after a master’s there and a computer science degree at China University of Geosciences, Beijing.',
    '他本科毕业于中国地质大学（北京）计算机科学专业，在京都大学获得社会信息学硕士学位，2025 年 9 月又获得人机交互博士学位。',
    '中国地質大学（北京）で計算機科学を学び、京都大学で社会情報学の修士号と人とロボットのインタラクションに関する博士号を取得しました。博士号は 2025 年 9 月です。',
  ],
  [
    'submitted',
    'publications',
    3,
    'Manuscript',
    home + '#publications',
    /spanish|spain|submitted|obstruction|西班牙|投稿|反复阻挡|スペイン/i,
    'The portfolio lists a 2025 manuscript submitted to ACM THRI on repeated obstruction of robots at a Spanish university. It does not confirm acceptance.',
    '他在西班牙大学环境中研究如何通过引导避让减少机器人被反复阻挡的情况。主页标注这篇手稿于 2025 年投给 ACM THRI，尚未注明录用情况。',
    'スペインの大学でロボットの通行が繰り返し妨げられる問題を扱った原稿です。ホームページでは 2025 年に ACM THRI へ投稿とあり、採否は記載されていません。',
  ],
  [
    'stops2025',
    'publications',
    0,
    'HRI 2025 · PDF',
    'https://ieeexplore.ieee.org/stamp/stamp.jsp?tp=&arnumber=10973836',
    /sudden|abrupt|stop(?:s|ped)?\b|突然停|急停|急停止|2025/i,
    'His HRI 2025 paper studies how to warn people before a robot stops. Looking back and turning as it slows helps the people behind it keep walking.',
    '他的 HRI 2025 论文研究机器人如何在停下前给身后的人一个提示。机器人回头看一眼，减速并转身，行人就有机会提前绕开。',
    'HRI 2025 の論文では、ロボットが振り返り、減速しながら体を回すことで、後ろの歩行者に停止を予告する方法を調べました。',
  ],
  [
    'avoidance2024',
    'publications',
    1,
    'HRI 2024 · PDF',
    'https://dl.acm.org/doi/pdf/10.1145/3610977.3634954',
    /2024|suggestive|give way|bothered|让行|引导避让|道を譲/i,
    'His HRI 2024 paper explores how a robot can use its own motion to signal that it needs room to pass.',
    '他的 HRI 2024 论文研究机器人怎样用自己的动作表达通行意图，提示行人自然让行。',
    'HRI 2024 の論文では、ロボットが動きで通行の意図を示し、人に自然に道を譲ってもらう方法を研究しました。',
  ],
  [
    'depth2020',
    'publications',
    2,
    'Sensors 2020 · PDF',
    'https://www.mdpi.com/1424-8220/20/10/2758/pdf',
    /2020|sensors|depth|深度数据|深度データ/i,
    'His 2020 Sensors paper uses depth data to recognize rare low-moral actions.',
    '他在 2020 年发表于 Sensors 的论文介绍了如何利用深度数据识别少见的低道德行为。',
    '2020 年の Sensors 論文では、深度データを使って発生頻度の低い反道徳的行動を認識する方法を研究しました。',
  ],
  [
    'papers',
    'publications',
    0,
    'Publications',
    home + '#publications',
    /papers?|publications?|published|article|pdf|论文|发表|論文|発表/i,
    'The red book has three published papers with PDF links and one manuscript listed as submitted. Ask me about the 2025, 2024 or 2020 paper for the link.',
    '红色论文册收录了三篇已发表的论文和一篇标为已投稿的手稿。你可以按年份找 2025、2024 或 2020 年论文的 PDF。',
    '赤い本には発表済みの論文 3 本と投稿中の原稿 1 本があります。2025、2024、2020 年の論文は年を指定すると PDF をご案内できます。',
  ],
  [
    'research',
    'about',
    1,
    'Research',
    home + '#about',
    /research|stud(?:y|ies)|robot|social navigation|\b[vl]lm|\bhri|研究|方向|机器人|人工智能|ロボット/i,
    'He studies how robots communicate through movement in public spaces. His current work also uses vision-language and large language models for robot interaction.',
    '他研究公共空间里机器人如何通过动作与人交流，也在用视觉语言模型和大语言模型设计机器人交互系统。',
    '公共空間でロボットが動きを通じて人に意図を伝える方法を研究しています。視覚言語モデルや大規模言語モデルも活用しています。',
  ],
  [
    'profile',
    'about',
    0,
    'Profile',
    home + '#about',
    /who is |what does .+ do|where .+ work|introduce|about (?:him|kanghui)|profile|affiliation|kyoto|他是谁|是谁|介绍|简介|哪里工作|京都大学|どんな人|所属/i,
    'Kanghui Du is a postdoctoral researcher at Kyoto University. He studies how people and robots share public spaces.',
    '杜康晖是京都大学的博士后研究员，研究人和机器人如何在公共空间里相处。',
    '杜康暉は京都大学の博士研究員です。公共空間での人とロボットの関わりを研究しています。',
  ],
];

// The viewer is built into both the local preview and the public site.
export function mediaReply(question, topics = []) {
  const q = question.normalize('NFKC');
  const figures = /\bfigures?\b|论文图|原图|图表|图片|図表|論文の図/i.test(q);
  if (!figures && !/\b(?:videos?|clips?|footage|media|demos?)\b|视频|影像|录像|演示片|動画|映像/i.test(q))
    return;
  const lang = /[ぁ-ヿ]|動画/.test(q) ? 2 : /[一-鿿]/.test(q) ? 1 : 0;
  const focus = /spain|barcelona|submitted|巴塞罗那|西班牙|スペイン/i.test(q)
    ? 'submitted'
    : /2024|avoidance|避让|回避/i.test(q)
      ? 'avoidance2024'
      : /2025|stop|停车|停下|停止/i.test(q)
        ? 'stops2025'
        : /2020|depth|深度|深度画像/i.test(q)
          ? 'depth2020'
          : topics[0];
  const stillOnly = focus === 'depth2020' || focus === 'dataset' || focus === 'submitted';
  const showFigure = figures || stillOnly;
  const baseline = /\bbaseline\b|standard navigation|普通导航|基线|对照组|ベースライン/i.test(q);
  const key = showFigure
    ? {
        avoidance2024: 'fig-avoidance-lab',
        depth2020: 'fig-depth',
        dataset: 'fig-actions',
        submitted: 'fig-barcelona',
      }[focus] || 'fig-stops-motion'
    : focus === 'avoidance2024'
      ? baseline
        ? 'avoidance-standard'
        : 'avoidance-turn'
      : baseline
        ? 'stops-direct'
        : 'stops-alert';
  let answer = figures
    ? [
        'Here are fourteen figures from Kanghui’s papers and submitted manuscript. Select any figure to see it at full size.',
        '这里有康晖的论文和投稿手稿里的 14 张原图。点开可以看大图、图号和出处。',
        '論文と投稿原稿から図を 14 点集めました。図を選ぶと拡大できます。',
      ]
    : [
        'Kanghui’s doctoral defense includes two pairs of clips. Compare how the robot stops in a shopping mall or how it moves around someone in the lab.',
        '康晖的博士答辩里有两组对照录像。你可以看看商场里的机器人怎么提示行人它要停了，也可以比较实验室里两种绕开行人的方式。',
        '博士論文の発表で使った動画です。商業施設での停止と実験室での回避を、それぞれ 2 通りの方法で比較できます。',
      ];
  if (!figures && stillOnly) {
    answer = [
      'The gallery has original figures for this study. Both pairs of videos come from the HRI studies.',
      '这项研究目前收录了论文原图。影像区的两组录像分别对应 HRI 2024 和 HRI 2025。',
      'この研究は原稿の図をご覧いただけます。動画は HRI 2024 と HRI 2025 の研究のものです。',
    ];
  } else if (!figures && focus === 'avoidance2024') {
    answer = [
      'In the HRI 2024 lab study, watch which way the robot looks as it moves past the person. You can switch between standard navigation and suggestive avoidance.',
      '这是康晖 HRI 2024 研究里的实验室录像。两段里机器人都绕开了行人，注意看它经过时有没有转头看对方。',
      'HRI 2024 の実験映像です。人をよけるときにロボットの顔がどちらを向くか、二つの動きを比べてみてください。',
    ];
  } else if (!figures && focus === 'stops2025') {
    answer = [
      'In these HRI 2025 clips, look at the person walking behind the robot. Can they keep walking when it stops?',
      '这是康晖 HRI 2025 的商场实验。看看机器人停车前有没有回头，再留意后面的人能不能继续往前走。',
      'HRI 2025 の商業施設での実験です。ロボットが止まるとき、後ろの人が歩き続けられるかに注目してください。',
    ];
  }
  const labels = showFigure
    ? ['Paper figures', '查看论文原图', '図を見る']
    : ['Research videos', '查看影像资料', '動画を見る'];
  return { answer: answer[lang], media: { key, label: labels[lang], topic: focus }, sources: [] };
}

export function browse(question, topics = []) {
  const lang = /[ぁ-ヿ]/.test(question) ? 2 : /[一-鿿]/.test(question) ? 1 : 0;
  const clean = question.normalize('NFKC');
  const unknown = {
    sources: [],
    answer: [
      'I can look up Kanghui’s profile, papers, projects, teaching and news here. Try “Show me the 2024 paper.”',
      '我可以查主页收录的简介、论文、项目、课程和学术活动。试试问“他 2024 年的论文讲了什么？”',
      'プロフィール、論文、プロジェクト、教育と学会活動をご案内できます。「2024 年の論文は？」と聞いてみてください。',
    ][lang],
  };
  if (/private|home address|phone|salary|password|私人|住址|电话|收入|密码|住所|電話|年齢/i.test(clean))
    return unknown;
  if (
    /女朋友|女友|恋爱|感情状态|单身|结婚|妻子|女票|有.{0,3}对象|恋人|彼女|girlfriend|boyfriend|\bsingle\b|dating|seeing anyone|relationship status|married/i.test(
      clean,
    )
  )
    return {
      sources: [],
      answer: [
        'Kanghui hasn’t included his relationship status in his public profile.',
        '康晖没有在公开资料里说明目前的感情状况。',
        '交際状況は公開プロフィールに記載されていません。',
      ][lang],
    };
  if (
    /家乡|故乡|老家|籍贯|哪里的人|哪里人|哪儿的?人|来自哪|出生地|哪.{0,5}出生|hometown|where (?:is|does|was) .{1,20}from|where .{1,20}born|出身(?!大学|校)|故郷/i.test(
      clean,
    )
  )
    return {
      sources: [],
      answer: [
        'His public profile doesn’t list a hometown. He studied in Beijing and Kyoto.',
        '公开履历里没有写他的家乡。能确定的是，他在北京和京都读过书。',
        '出身地は非公開です。北京と京都で学びました。',
      ][lang],
    };
  const gallery = mediaReply(question, topics);
  if (gallery) return gallery;
  let record = records.find((r) => r[5].test(clean));
  if (!record && /about it|how much|budget|funding|经费|多少钱|予算/i.test(clean))
    record = records.find((r) => r[0] === topics[0] && r[1] === 'projects');
  if (!record) return unknown;
  const [id, section, page, title, url] = record;
  return { sources: [{ id, section, page, title, url }], answer: record[6 + lang] };
}
