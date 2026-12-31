// Use the homepage spelling for full names heard in Mandarin. Never expand
// a given name alone or replace a free-standing verb like 会 in 杜康会酿酒吗.
const fullName = /[杜渡度读讀朵]\s*康\s*([辉輝晖暉灰徽晦回会會])/gu;
const subject = /^(?:是|的|在|有|哪|怎么|如何|什么时候|能|会|现在|最近|本科|毕业|畢業|研究|发表|發表|做|参与|主持|教授|博士|老师|先生|创办|創辦)/u;
const object = /(?:介绍|介紹|认识|認識|知道|了解|关于|關於|联系|聯繫|聯絡|联络|请问|請問|谁是|誰是|看看|告诉我|问问|问)(?:一下子?)?$/u;
const compact = (s) => s.replace(/[\s\p{P}]+/gu, '');

export function chineseTranscript(text) {
  const result = text.replace(fullName, (match, last, offset) => {
    const before = compact(text.slice(0, offset));
    const after = compact(text.slice(offset + match.length));
    if (before && !object.test(before) && !/[，。！？,!?：:]\s*$/u.test(text.slice(0, offset))) return match;
    // 会 can be part of the sentence. Only correct it with stronger cues.
    if (/[会會]/u.test(last)) {
      const likelyName = /^(?:在哪.+(?:工作|读书|上学)|在哪工作|做[过過]|有.+[吗嗎]|[发發]表|[创創][办辦]|[毕畢][业業])/.test(after);
      return likelyName ? '杜康晖' : match;
    }
    if (subject.test(after)) return '杜康晖';
    if (!after || (object.test(before) && /^[吗嗎呢呀啊马]$/u.test(after))) return '杜康晖';
    return match;
  });
  return result
    .replace(/((?:认识|認識|知道|了解)杜康晖)马(?=[?？。！!]?$)/u, '$1吗')
    .replace(/^((?:你好|嗨|哈喽)[，,。!！]?\s*)?米[雅亚呀](?=[，,。!！?？]|$)/u, '$1米娅');
}
