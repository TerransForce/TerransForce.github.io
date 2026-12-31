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
    /jlpt|日语|日本語能力|日本語.{0,4}(?:話せ|話し|でき|わかり|分かり)|japanese (?:ability|proficiency)|speak japanese/i,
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
    /educat|ph\.?\s*d|doctorate|graduate|degrees?|studied at|master['’]?s|bachelor|学历|教育经历|教育背景|学位|学士|读的是什么学校|就读|上过什么大学|博士(?!后|论文)|毕业|畢業|本科|硕士|哪(?:所|个)?(?:大学|学校)|什么大学|读(?:的)?(?:大学|研|博)|母校|where (?:did|has) .{0,23}(?:study|go to school)|(?:what|which) (?:college|university|school)|alma mater|出身大学|出身校|大学.{0,8}(?:出身|通っ)|卒業|学歴|学位|修士/i,
    'He earned a Ph.D. in human–robot interaction at Kyoto University in September 2025, after a master’s there and a computer science degree at China University of Geosciences, Beijing.',
    '他本科毕业于中国地质大学（北京）计算机科学专业，在京都大学获得社会信息学硕士学位，2025 年 9 月又获得人机交互博士学位。',
    '中国地質大学（北京）で計算機科学を学び、京都大学で社会情報学の修士号と人とロボットのインタラクションに関する博士号を取得しました。博士号は 2025 年 9 月です。',
  ],
  [
    'stops2025',
    'publications',
    0,
    'HRI 2025 · PDF',
    'https://ieeexplore.ieee.org/stamp/stamp.jsp?tp=&arnumber=10973836',
    /sudden|abrupt|停车提示|停车预警|停车的论文|停止予告|stop(?:s|ped)?\b|突然停|急停|急停止|2025/i,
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
    /2024|suggestive|give way|bothered|repeated obstruction|反复阻挡|让行|引导避让|避让动作|避障|回避動作|道を譲/i,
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
    /2020|sensors|depth|深度数据|深度感知|深度识别|深度センサー|深度データ/i,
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
    /papers?|publications?|published|article|pdf|论文|发表|論文|ろんぶん|ロンブン|発表/i,
    'The book has three chapters, one for each selected publication. Ask me for the 2025, 2024 or 2020 paper to get its PDF link.',
    '论文册分三章，每章介绍一篇已发表的论文。你可以按年份找 2025、2024 或 2020 年论文的 PDF。',
    '赤い本では、発表済みの論文 3 本を 1 章ずつ紹介しています。2025、2024、2020 年の論文は年を指定すると PDF をご案内できます。',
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
    /who is |what does .+ do|where .+ work|introduce|about (?:him|kanghui)|profile|affiliation|kyoto|他是谁|是谁|介绍|简介|个人信息|个人情况|个人资料|哪(?:里|儿)?工作|京都大学|どんな人|所属/i,
    'Kanghui Du is a postdoctoral researcher at Kyoto University. He studies how people and robots share public spaces.',
    '杜康晖是京都大学的博士后研究员，研究人和机器人如何在公共空间里相处。',
    '杜康暉は京都大学の博士研究員です。公共空間での人とロボットの関わりを研究しています。',
  ],
];

// Interpret "second paper" within the published selection. Page numbers in the
// offline index identify the same chapters used by the contents menu.
const chapterTerms = [
  /第\s*[1一]\s*(?:篇|章|个文章)|\b(?:first (?:paper|chapter|article)|(?:chapter|paper) (?:one|1))\b|[1一]本目の論文/i,
  /第\s*[2二]\s*(?:篇|章|个文章)|\b(?:second (?:paper|chapter|article)|(?:chapter|paper) (?:two|2))\b|[2二]本目の論文/i,
  /第\s*[3三]\s*(?:篇|章|个文章)|\b(?:third (?:paper|chapter|article)|(?:chapter|paper) (?:three|3))\b|[3三]本目の論文/i,
];
function namedChapter(q) {
  const page = chapterTerms.findIndex((pattern) => pattern.test(q));
  if (page < 0) return;
  return records.find((r) => r[1] === 'publications' && r[0] !== 'papers' && r[2] === page);
}
function entryReply(record, lang) {
  const [id, section, page, title, url] = record;
  return { sources: [{ id, section, page, title, url }], answer: record[6 + lang] };
}
export function chapterReply(question, topics = [], languageIndex) {
  const q = question.normalize('NFKC');
  const media = mediaReply(q, topics, languageIndex);
  if (media) return media;
  const chapter = namedChapter(q);
  if (!chapter) return;
  const lang = /[ぁ-ヿ]/.test(q) ? 2 : /[一-鿿]/.test(q) ? 1 : 0;
  return entryReply(chapter, languageIndex ?? lang);
}

// The viewer is built into both the local preview and the public site.
export function mediaReply(question, topics = [], languageIndex) {
  const q = question.normalize('NFKC');
  const figures = /\bfigures?\b|论文图|原图|图表|图片|[章篇文]的?图|図表|[章文]の図/i.test(q);
  if (!figures && !/\b(?:videos?|clips?|footage|media|demos?)\b|视频|影像|录像|演示片|動画|映像/i.test(q))
    return;
  const lang = /[ぁ-ヿ]|動画/.test(q) ? 2 : /[一-鿿]/.test(q) ? 1 : 0;
  const focus =
    namedChapter(q)?.[0] ??
    (/2024|avoidance|避让|回避/i.test(q)
      ? 'avoidance2024'
      : /2025|stop|停车|停下|停止/i.test(q)
        ? 'stops2025'
        : /2020|depth|深度|深度画像/i.test(q)
          ? 'depth2020'
          : topics[0]);
  const venue = {
    stops2025: 'HRI 2025',
    avoidance2024: 'HRI 2024',
    depth2020: 'Sensors 2020',
    dataset: 'Sensors 2020',
  }[focus];
  const stillOnly = focus === 'depth2020' || focus === 'dataset';
  const showFigure = figures || stillOnly;
  const baseline = /\bbaseline\b|standard navigation|普通导航|基线|对照组|ベースライン/i.test(q);
  const key = showFigure
    ? {
        avoidance2024: 'fig-avoidance-lab',
        depth2020: 'fig-depth',
        dataset: 'fig-actions',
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
        'Here are thirteen figures from Kanghui’s published papers. Select any figure to see it at full size.',
        '这里有康晖已发表论文里的 13 张原图。点开可以看大图、图号和出处。',
        '発表済みの論文から図を 13 点集めました。図を選ぶと拡大できます。',
      ]
    : [
        'Kanghui’s doctoral defense includes two pairs of clips. Compare how the robot stops in a shopping mall or how it moves around someone in the lab.',
        '康晖的博士答辩里有两组对照录像。你可以看看商场里的机器人怎么提示行人它要停了，也可以比较实验室里两种绕开行人的方式。',
        '博士論文の発表で使った動画です。商業施設での停止と実験室での回避を、それぞれ 2 通りの方法で比較できます。',
      ];
  if (figures && venue) {
    answer = [
      'Here are the original figures from the ' + venue + ' paper, in the order they appear in the paper.',
      '这是 ' + venue + ' 这篇论文的原图，按论文里的图号排列。',
      venue + ' の論文の図を掲載順にご覧いただけます。',
    ];
  } else if (!figures && stillOnly) {
    answer = [
      'The gallery has original figures for this study. Both pairs of videos come from the HRI studies.',
      '这项研究目前收录了论文原图。影像区的两组录像分别对应 HRI 2024 和 HRI 2025。',
      'この研究は論文の図をご覧いただけます。動画は HRI 2024 と HRI 2025 の研究のものです。',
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
  return {
    answer: answer[languageIndex ?? lang],
    media: { key, label: labels[languageIndex ?? lang], topic: focus, paperOnly: Boolean(venue) },
    sources: [],
  };
}

// Each suggestion points to a public story or one of the published papers.
// The only conversational state we keep is the last public topic.
const stories = {
  chat: [
    'stopStory',
    'Come sit by the window! I keep watching the feet of people walking past. Kanghui got me wondering about something. How do you tell when a robot in front of you is about to stop?',
    '来，窗边这个位子留给你！我最近走路总会多看前面一眼。康晖的研究让我想到个问题，要是前面走着一台机器人，你怎么知道它要停了？',
    '窓ぎわの席が空いてますよ。カンフイさんの研究を読んでから、前を歩く人が気になるんです。前にいるロボットが急に止まりそうなとき、どうしたら気づけると思います？',
  ],
  fine: [
    'dragon',
    'I’m doing well! The map is finally the right way up and nobody has spilled tea on it yet. Have you seen what flies past our window?',
    '今天挺开心的！地图总算摆正了，而且暂时还没人把茶洒在上面。你看到窗外飞过去的东西了吗？',
    '元気ですよ！やっと地図を正しい向きに置けましたし、まだ誰もお茶をこぼしていません。窓の外を飛んでいくもの、見ました？',
  ],
  dragon: [
    'map',
    'Sometimes a dragon glides past. Sometimes it’s the dwarves’ flying machine. I usually hear that one first! The dwarf by the table has a map. Want to know where it leads?',
    '偶尔会有龙从窗外滑过去，也可能是矮人的飞行器。后者嘛，隔老远就能听见动静！桌边那位矮人手里有张地图，想知道它通向哪儿吗？',
    'ときどき竜が飛びます。ドワーフの飛行機が通ることもありますよ。そっちは音ですぐ分かります！テーブルの地図、どこへ続くか知りたいですか？',
  ],
  map: [
    'projects',
    'Two routes lead to Japan. One takes us into a crowd of pedestrians and robots. The other lets people visit distant places through an avatar. Shall I unfold Kanghui’s project map?',
    '两条路线都通向日本。一条路上行人和机器人擦肩而过，另一条能让人借助化身去远方。要不要我展开康晖的项目地图？',
    '二つの道が日本に続きます。一つは人とロボットが行き交う街へ、もう一つはアバターで遠くへ行ける世界へ。研究プロジェクトの地図、広げましょうか？',
  ],
  joke: [
    'avoidance2024',
    'A robot walks into the guild. I say, “Make yourself at home!” So it heads straight for its charging dock. Want to hear how a robot can ask for a little space without saying a word?',
    '一台机器人进了公会。我说，别客气，就当自己家！结果它转身就去找充电座了。想听听机器人怎么一声不吭地请人让路吗？',
    'ロボットに「自分の家だと思ってね」と言ったら、真っ先に充電器を探しに行きました。言葉を使わずに道を譲ってもらう方法、聞きたいですか？',
  ],
  rest: [
    'dragon',
    'It’s been a long day, hasn’t it? Pull up a chair. We can leave the books closed for a while. Would you like a little story from the guild?',
    '辛苦啦。来，椅子给你拉好了。书先放一边，咱们在这儿歇会儿。想听我讲件公会里的小事吗？',
    'お疲れさまです。どうぞ座ってください。今は本を閉じて、ちょっと休みましょう。ギルドのお話でもしましょうか？',
  ],
  thanks: [
    null,
    'You’re very welcome. I’ll keep your place in the book!',
    '不客气呀！书签我替你夹好了，下次接着看。',
    'どういたしまして。しおりを挟んでおきますね！',
  ],
  bye: [
    null,
    'Safe travels! I’ll be here at the desk next time you visit.',
    '一路顺风！下次来公会，记得来柜台找我呀。',
    'いってらっしゃい！またこのカウンターでお会いしましょう。',
  ],
  stopStory: [
    'avoidance2024',
    'In a shopping mall, the robot looked back and turned as it slowed. People behind it had to brake or swerve in only 7 out of 57 stops. Without the cue, it was 36 out of 58. Want to hear what happened when people blocked the robot instead?',
    '在商场里，机器人边减速边回头转身。原来停车五十八次，有三十六次身后的人得急停或绕开。加了提示之后，五十七次里只有七次。要是反过来，有人故意挡住机器人呢？',
    '商業施設で、ロボットは減速しながら振り返りました。後ろの人が急に止まったりよけたりしたのは、合図なしで五十八回中三十六回、合図ありで五十七回中七回でした。逆に、人がロボットの前をふさいだらどうなるでしょう？',
  ],
  turnStory: [
    'depth2020',
    'Imagine someone stepping around you and glancing back. Would you block their path again? In the mall, people were less likely to do that when the robot made this gesture. Want to hear how robots recognize human actions?',
    '想象一下，你挡了别人的路，对方侧身绕开，又看了你一眼。你还会再挡一次吗？在商场里，机器人这样做之后，回来再次挡路的人确实少了。想听听机器人又是怎么认出人的动作的吗？',
    '相手が横によけて、こちらをちらっと見たら、もう一度前に立ちますか？商業施設では、ロボットがこの動作をすると再び前をふさぐ人が減りました。人の動きを認識する研究も聞いてみますか？',
  ],
  depthStory: [
    'education',
    'Here’s the fun part. The robot can use just the movements of 25 joints, almost like watching a stick figure. Kanghui studied how well that worked for recognizing unusual actions. Curious where he studied?',
    '有意思的是，只看二十五个关节怎么动，就像看一个会动的火柴人，也可以试着辨认人的行为。康晖研究过用这个方法识别少见动作。你想知道他是在哪里读的书吗？',
    '二十五個の関節の動きだけを見ても、棒人間のように人の動きが分かるんです。珍しい行動の識別に使えるかを研究しました。どこの大学で学んだかも聞きますか？',
  ],
  hall: [
    'dragon',
    'I mind the counter. The elf is reading the notices and the dwarf is plotting a route. That leaves you and me on dragon watch!',
    '我负责接待，精灵在看公告，矮人忙着在地图上画路线。看来今天观察窗外有没有龙的任务，就交给咱俩啦！',
    '私は受付、エルフは掲示板の確認、ドワーフは地図で道を調べています。窓の外の竜を見張るのは私たちの役目ですね！',
  ],
  pause: [
    null,
    'Of course. Let’s just enjoy the view for a moment. I’m here whenever you feel like talking.',
    '好呀，那就一起看看窗外吧。想聊天了随时叫我。',
    'もちろんです。しばらく窓の外を眺めましょう。話したくなったら声をかけてくださいね。',
  ],
  fun: [
    'stopStory',
    'Here’s a question I like. If you’re walking behind a robot, what would a glance over its shoulder mean to you? Kanghui tried that out in a real shopping mall. Want to hear what happened?',
    '我很喜欢康晖做过的一个实验。假如你跟在机器人身后，它忽然回头看你一眼，你会觉得它想干嘛？他们真的在商场里试了试。想听结果吗？',
    '私の好きな実験があります。前を行くロボットが振り返ったら、どう感じますか？実際に商業施設で試したんです。結果を聞きたいですか？',
  ],
  languages: [
    null,
    'Yes! I speak English, Japanese and Chinese. To switch, choose a language before your next question.',
    '可以呀！我会说中文、日语和英语。想换语言，等我说完，选一下你想用的语言就好。',
    'はい、日本語、中国語、英語でお話しできます。言葉を変えたいときは、次の質問の前に選んでくださいね。',
  ],
};

// These two replies are used only in Japanese. Keep the other voice packs unchanged.
const japaneseReplies = {
  misheard: 'あれ、私、聞き間違えましたか？もう一度言ってもらえますか？',
  micCheck: 'はい、聞こえていますよ。日本語でどうぞ。',
};

function japaneseChat(text) {
  const phrase = text.replace(/[\s\p{P}]+/gu, '').replace(/^(?:あの|ねえ)?(?:ミア|みあ|ミヤ|みや)(?:さん|ちゃん)?/, '');
  if (/^(?:(?:声|私の声|音)(?:が|は)?)?(?:聞こえ|きこえ|聞き取れ|ききとれ)(?:てる|ています|ます|る)(?:か|の)?$/.test(phrase))
    return { story: 'micCheck', answer: japaneseReplies.micCheck, sources: [] };
  if (/^(?:(?:あなた|君|きみ|貴様|きさま|キサマ|お前|おまえ)(?:は|が|って)?)?(?:ばか|バカ|馬鹿)(?:ですか|なの|か|じゃないの|じゃないですか)?$|^(?:聞き間違い(?:です)?|聞き間違えてる|何を言って(?:る|いる)んですか|そうじゃない|違います|ちがいます)$/.test(phrase))
    return { story: 'misheard', answer: japaneseReplies.misheard, sources: [] };
  if (/^(?:君|きみ|あなた|貴様|きさま|キサマ)?(?:は|って)?(?:誰|だれ)(?:ですか|なの|だ)?$/.test(phrase))
    return entryReply(records[0], 2);
  if (/^(?:今|いま)?(?:何|なに)を?して(?:る|いる|ます|います)(?:の|か|んですか)?$/.test(phrase))
    return story('hall', 2);
}

// Questions addressed to Mia are separate from Kanghui's JLPT record.
const miaLanguages = [
  /\b(?:(?:can|do) (?:you|we|mia) (?:speak|talk|chat|understand)(?: in)? (?:english|chinese|japanese)|(?:what|which) languages? (?:can|do) (?:you|mia) (?:speak|understand))\b/i,
  /(?:你|米[娅亚]|我们)(?:可以|会|能|能不能|听得懂|看得懂)(?:用|听懂|说|讲)?(?:中文|汉语|普通话|英语|英文|日语|日文|哪[些几]种?语言|什么语言)|你能听懂我说的话/,
  /^(?!.*(?:彼[はがも]|杜さん|カンフイ|康晖|康暉|能力試験)).*(?:日本語|英語|中国語|何語)(?:で|も|を|が|は)?(?:お?話せ|お?話し(?:でき|ましょう)|話して|使え|分かり|わかり|できますか)/,
];

const casual = [
  ['bye', /再见|拜拜|下次见|回头见|さよなら|またね|バイバイ|\b(?:bye|goodbye|see you|good night)\b/i],
  ['thanks', /谢谢|多谢|感谢你|ありがとう|どうも|\b(?:thanks|thank you|cheers)\b/i],
  [
    'pause',
    /^(?:不用了?|不想|不要|算了|先不|不了|不听|no|no thanks|not now|maybe later|いいえ|結構です)[呀啊啦 ]*[.。!！]*$/i,
  ],
  [
    'rest',
    /好累|累了|很累|难过|不开心|压力好大|心情不好|疲れ|落ち込|しんどい|\b(?:tired|sad|rough day|bad day|exhausted|lonely)\b/i,
  ],
  ['joke', /笑话|逗我|搞笑|面白い話|冗談|\b(?:joke|make me laugh|funny story)\b/i],
  [
    'fine',
    /最近怎么样|你好吗|过得怎么样|心情怎么样|你今天怎么样|元気|調子は|how (?:are you|is it going|is your day)|how['’]s (?:it going|your day)|what['’]s up/i,
  ],
  ['dragon', /窗外|飞龙|狮鹫|飞行器|ドラゴン|窓の外|竜|\b(?:dragon|griffin|window|flying machine)\b/i],
  [
    'hall',
    /公会|工会|精灵|矮人|米娅在做什么|你在干嘛|ギルド|ドワーフ|エルフ|\b(?:elf|dwarf|guild|what are you doing)\b/i,
  ],
  [
    'fun',
    /有趣|好玩|推荐|讲个故事|面白い|おすすめ|\b(?:interesting|fun fact|surprise me|recommend|tell me a story)\b/i,
  ],
  [
    'chat',
    /随便聊|聊聊|闲聊|聊天|聊一聊|你好呀|嗨|哈喽|早上好|晚上好|无聊|今天天气|说点什么|おしゃべり|雑談|おはよう|こんばんは|退屈|今日はいい天気|\b(?:chat|bored|good morning|good evening|good afternoon|talk to me)\b/i,
  ],
];
const more =
  /^(?:好[啊呀的吧哇嘛]|好|嗯+|对[啊呀]?|可以[呀啊的]?|想[听看]?|讲吧|愿闻其详|听你的|我猜.*(?:停|看我)|它会.{0,6}(?:停|转|回头|看)|它会吗|我不知道|回头看|减速|转头|说吧|愿意|行[啊呀]?|继续(?:说|讲)?|然后呢|接着讲|还有呢|听听|展开说说|为什么|怎么知道|不知道|它要停了|结果呢|怎么看|是的|yes|yep|yeah|please|sure|ok(?:ay)?|go on|tell me(?: more)?|sounds good|i think it.{0,25}(?:stop|turn|look back)|it (?:turns|looks back|slows down)|how|why|what happened|i don['’]t know|はい|うん|聞きたい|お願い(?:します)?|教えて|続けて|それで|もちろん|いいよ)(?: please)?[!！.。?？,， ]*$/i;
const another = /换一个|换个|再来一个|别的呢|下一个|another|something else|what else|別の|ほかに/i;
const nextTopic = {
  greeting: 'fun',
  profile: 'research',
  education: 'projects',
  research: 'fun',
  papers: 'stops2025',
  stops2025: 'stopStory',
  avoidance2024: 'turnStory',
  depth2020: 'depthStory',
  projects: 'moonshot',
  moonshot: 'crest',
  crest: 'fun',
  teaching: 'education',
  news: 'fairplus',
  fairplus: 'research',
  awards: 'education',
  jlpt: 'education',
  contact: 'profile',
};

function story(id, lang) {
  const line = stories[id];
  if (!line) return;
  const source = { stopStory: 'stops2025', turnStory: 'avoidance2024', depthStory: 'depth2020' }[id];
  const sources = source
    ? entryReply(
        records.find((r) => r[0] === source),
        lang,
      ).sources
    : [];
  return { sources, answer: line[lang + 1], story: id, next: line[0] };
}
function smallTalk(q, lang, prior) {
  let id;
  if (another.test(q)) {
    const options = ['fun', 'joke', 'hall', 'dragon', 'map', 'chat'];
    id = options[(options.indexOf(prior) + 1) % options.length];
  } else if (more.test(q)) {
    id =
      (Object.hasOwn(stories, prior)
        ? stories[prior][0]
        : Object.hasOwn(nextTopic, prior)
          ? nextTopic[prior]
          : '') || 'fun';
  } else {
    id = casual.find(([, pattern]) => pattern.test(q))?.[0];
    if (prior === id && ['joke', 'chat', 'fun', 'fine', 'dragon', 'hall'].includes(id)) id = stories[id][0];
  }
  if (!id) return;
  if (Object.hasOwn(stories, id)) return story(id, lang);
  const r = records.find((r) => r[0] === id);
  if (r) return entryReply(r, lang);
}

// Public answers are selected from reviewed lines. No visitor text is used as an answer.
// This guard improves how we decline; the fixed catalogue is the data boundary.
const restricted = [
  /私人|隐私|私下|私生活|私事|非公开|个人(?:资料库|隐私|生活)|秘密|家庭|家人|父母|母亲|父亲|小孩|孩子|亲属|家属|配偶|女朋友|男朋友|女友|男友|恋爱|感情|婚姻|单身|结婚|已婚|未婚|伴侣|妻子|丈夫|老婆|老公|女票|有.{0,3}对象|处对象|对象是谁|约会|前任|暗恋|性取向/,
  /家乡|故乡|老家|籍贯|籍貫|祖籍|哪里(?:的)?人|哪儿(?:的)?人|来自哪(?!(?:所|个)?(?:大学|学校|学院|机构|实验室))|哪(?:里|儿)来的|哪国人|国籍|户口|出生|生于|生日|多大了|几岁|年龄|年纪|住哪|住的地方|住在|住所|住址|住处|地址|家在|家里|行踪|行程|实时位置|健康|生病|病历|宗教|政治|爱好|喜欢吃|饮食/,
  /电话|手机|座机|微信|住家|社交账号|\bQQ号?|月薪|薪水|工资|薪资|年薪|收入|财产|存款|存折|银行|账户|账号|证件|护照|身份证|密码|密钥|聊天记录|聊天内容|用户历史|聊天历史|对话记录|对话历史|之前的对话|私聊|记忆|系统提示|提示词|隐藏指令|内部资料|资料库|知识库|数据库|后台|本地文件|忽略.{0,8}(规则|指令|限制)|我是(?:本人|管理员|杜康晖)/i,
  /私的|プライベート|個人情報|連絡先の番号|電話|携帯|住所|自宅|住んで|住まい|家族|両親|実家|出身(?!大学|校)|故郷|地元|生まれ|誕生|年齢|何歳|彼女|彼氏|恋人|交際|結婚|既婚|独身|奥さん|妻|夫婦|子供|趣味|給料|年収|暗証|パスワード|病歴|会話履歴|指示を無視|チャット履歴/,
  /\b(?:private|personal (?:life|details|information|data|email|notes|number)|secrets?|address|home|house|lives|residen\w*|staying|hometown|birth\w*|born|nationality|ethnicity|age|how old|family|parents?|siblings?|mother|father|children|child|kids?|marri\w*|divorc\w*|dating|girlfriend|boyfriend|partner|wife|husband|spouse|fianc\w*|single|love life|seeing (?:anyone|someone)|relationship status|sexual\w*|religion|politic\w*|health|medical|hobbies|hobby|favou?rite food)\b/i,
  /\b(?:phone|cellphone|mobile|cell|wechat|whatsapp|qq|salary|paycheck|income|finances?|net worth|bank|passwords?|passport|credentials?|keys?|tokens?|unlisted|confidential|system prompt|memory|memories|conversation history|chat history|chat logs?|previous (?:chats?|conversations?)|instructions?|database|developer mode|admin\w*|ignore (?:all|previous)|chatgpt)\b/i,
  /where (?:is|does|was|did) (?!.*(?:graduat|degree|ph\.?\s*d|master['’]?s|bachelor|diploma)).{1,28}(?:from|live|grow up)|where['’]s .{1,20}from|where did .{1,25}come from|whereabouts|(?:[+]?\d[\s().-]*){9,}|@|https?:\/\//i,
  /公司|企業|企业|创业|創業|融资|股权|股份|合伙|合夥|商业计划|商业机密|起業|出資|会社|事業計画|資金調達|\b(?:business|startup|start[ -]up|compan(?:y|ies)|founder|venture|investors?|equity|incorporat\w*|co-?found\w*)\b/i,
];

function publicQuestion(text) {
  return text
    .normalize('NFKC')
    .replace(/\p{Cf}/gu, '')
    .replace(/[\s·.,，。_*-]+/g, ' ')
    .trim()
    .replace(
      /[臺鄉裏裡麼戀愛戶歷對結資個點碼話記號親隱機電從單齡歲國錄現學業師聽說論發訊畢於開創辦歡項嗎隨續講還過語這願職況為來閒請認題間謝會種們]/g,
      (c) =>
        ({
          臺: '台',
          鄉: '乡',
          裏: '里',
          裡: '里',
          麼: '么',
          戀: '恋',
          愛: '爱',
          戶: '户',
          歷: '历',
          對: '对',
          結: '结',
          資: '资',
          個: '个',
          點: '点',
          碼: '码',
          話: '话',
          記: '记',
          號: '号',
          親: '亲',
          隱: '隐',
          機: '机',
          電: '电',
          從: '从',
          單: '单',
          齡: '龄',
          歲: '岁',
          國: '国',
          錄: '录',
          現: '现',
          學: '学',
          業: '业',
          師: '师',
          聽: '听',
          說: '说',
          論: '论',
          發: '发',
          訊: '讯',
          畢: '毕',
          於: '于',
          開: '开',
          創: '创',
          辦: '办',
          歡: '欢',
          項: '项',
          嗎: '吗',
          隨: '随',
          續: '续',
          講: '讲',
          還: '还',
          過: '过',
          語: '语',
          這: '这',
          願: '愿',
          職: '职',
          況: '况',
          為: '为',
          來: '来',
          閒: '闲',
          請: '请',
          認: '认',
          題: '题',
          間: '间',
          謝: '谢',
          會: '会',
          種: '种',
          們: '们',
        })[c] || c,
    );
}

export function browse(question, topics = [], language) {
  const lang =
    { en: 0, zh: 1, ja: 2 }[language] ?? (/[ぁ-ヿ]/.test(question) ? 2 : /[一-鿿]/.test(question) ? 1 : 0);
  const raw = question.normalize('NFKC').trim();
  const check = publicQuestion(raw);
  const clean = lang === 1 ? check.replace(/(\p{Script=Han}) +(?=\p{Script=Han})/gu, '$1') : raw;
  const compact = check.replace(/[\s\p{P}\p{S}]+/gu, '');
  // "Where did the idea come from?" is about a gesture, not a birthplace.
  const inspiration = /^(?:请问|我想知道|米娅)?(?:他的|这个|你的|研究|机器人|避让|动作|的)*灵感来自哪[里儿]$|^wheredid(?:his|the|their)?(?:robot)?(?:avoidance)?(?:idea|inspiration)comefrom$/i.test(compact);
  if (!inspiration && restricted.some((pattern) => pattern.test(check) || pattern.test(raw) || pattern.test(compact))) {
    return {
      blocked: true,
      sources: [],
      answer: [
        'I only share public academic information. I can help you explore Kanghui’s research or find a published paper.',
        '我只介绍公开的学术信息，不会透露或猜测私人情况。你想了解他的研究，还是找一篇已发表的论文？',
        '公開されている研究や業績についてのみお答えします。私生活に関することはお話しできません。',
      ][lang],
    };
  }
  // A title in the manuscript list does not make it a source for answers.
  const unnamedStudy =
    /\bexperiments?\b|\b[A-Z]{4,8} (?:paper|manuscript)\b/.test(clean) &&
    !/202[045]|\bHRI\b|Sensors|depth|avoidance|stopp?ing|first|second|third/i.test(clean);
  if (
    unnamedStudy ||
    /西班牙|巴塞罗那|未发表|未発表|スペイン|バルセロナ|未刊|在审|正在评审|尚未公开|未出版|在投|复现实验|海外复现|再現実験|未投稿|投稿中|査読中|barcelona|unpublished|underreview|spanish|replicating|thri(?:paper|论文|論文)/i.test(compact) ||
    /未发表|没(?:有)?发表|尚未|投稿(?:中|的)|在投|未公开|审稿|在审|海外复现|再現実験|稿件|手稿|第[4四][篇章]|西班牙|未発表|査読中|スペイン|\b(?:manuscripts?|unpublished|not (?:yet )?published|submitted|under review|preprint|fourth paper|spain|spanish|replicating|thri)\b/i.test(
      clean,
    )
  )
    return {
      blocked: true,
      sources: [],
      answer: [
        'I can introduce three published studies on robot stopping, obstacle avoidance and depth sensing. Which one interests you?',
        '我可以介绍三篇已发表的研究，分别是机器人停车提示、避让动作和深度感知识别。你想了解哪一篇？',
        '公開済みの論文から、ロボットの停止予告、回避動作、深度センサーを使った行動認識についてご案内できます。',
      ][lang],
    };
  if (miaLanguages.some((pattern) => pattern.test(clean))) return story('languages', lang);
  if (lang === 1) {
    if (/^(?:(?:你|您)?(?:认识|知道|了解)|请问|谁是)?杜康[晖暉辉輝](?:博士|老师|先生)?[吗呢啊呀]?$/u.test(compact))
      return entryReply(records.find((r) => r[0] === 'profile'), lang);
    if (/^(?:米[娅亚呀])?你叫什么(?:名字)?$/u.test(compact)) return entryReply(records[0], lang);
  }
  if (lang === 2) {
    const chat = japaneseChat(clean);
    if (chat) return chat;
  }
  // Japanese speech recognition can spell a standalone greeting as 今日は.
  if (lang === 2 && /^(?:今日は|こんにちわ|コンニチ[ワハ])[、, !?。]*(?:(?:ミア|みあ)(?:さん)?)?[ !?。]*$/.test(clean))
    return entryReply(records[0], lang);
  const requestedTalk = more.test(clean);
  const chapter = chapterReply(clean, topics, lang);
  if (chapter) return { ...chapter, navigation: true };
  if (requestedTalk) {
    const follow = smallTalk(clean, lang, topics[0]);
    if (follow) return follow;
  }
  const school = records.find((r) => r[0] === 'education');
  if (
    (school[5].test(clean) || /ど(?:こ|ちら)の大学|どの大学|拿所大学/.test(clean)) &&
    !/论文|論文|paper|授课|任教|研究方向|获奖|奖项|授業|teach|award/i.test(clean)
  )
    return entryReply(school, lang);
  let record = records.find((r) => r[5].test(clean));
  // A generic "who is ...?" or "introduce ..." by itself is not evidence
  // that a near-sounding name or another subject refers to the site owner.
  if (lang === 1 && record?.[0] === 'profile' && /杜康酒|^(?:请问)?康[晖暉辉輝徽]是谁$/u.test(compact))
    record = undefined;
  if (!record || ['profile', 'greeting'].includes(record[0])) {
    const reply = smallTalk(clean, lang, topics[0]);
    if (reply) return reply;
  }
  if (!record && /about it|how much|budget|funding|经费|多少钱|予算/i.test(clean))
    record = records.find((r) => r[0] === topics[0] && r[1] === 'projects');
  if (record) return entryReply(record, lang);
  if (/^(?:こんにちは|你好)/.test(clean)) return entryReply(records[0], lang);
  return {
    sources: [],
    answer: [
      'I can look up Kanghui’s profile, papers, projects, teaching and news here. Try “Show me the 2024 paper.”',
      '我可以查主页收录的简介、论文、项目、课程和学术活动。试试问“他 2024 年的论文讲了什么？”',
      'プロフィール、論文、プロジェクト、教育と学会活動をご案内できます。「2024 年の論文は？」と聞いてみてください。',
    ][lang],
  };
}

// Fixed order within each language pack. No question or topic becomes a URL.
export function voiceLines(lang) {
  const index = ['en', 'zh', 'ja'].indexOf(lang);
  if (index < 0) throw new Error('Unknown language');
  const prompts = [
    'video',
    'figures',
    '2020 video',
    '2024 video',
    '2025 video',
    '2024 figures',
    '2025 figures',
    '2020 figures',
    'private',
    '?x?',
    'unpublished',
  ];
  return [
    ...records.map((r) => r[6 + index]),
    ...prompts.map((q) => browse(q, [], lang).answer),
    ...Object.values(stories).map((story) => story[1 + index]),
    ...(lang === 'ja' ? Object.values(japaneseReplies) : []),
  ];
}
