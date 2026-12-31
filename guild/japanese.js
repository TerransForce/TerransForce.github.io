// A language token guides Whisper but does not constrain its vocabulary.
// Use this check only for spoken Japanese. Never rewrite a transcript or
// switch the visitor's selected language based on the characters alone.
const kana = /[\p{Script=Hiragana}\p{Script=Katakana}]/u;
const chinese = /[你您们嗎吗呢么这说请问谁谢语话]|[我他她](?:是|在|的|有|想|要|会|們)|什麼|請問|謝謝|最近在|怎么样|怎麼樣|空[气氣]挖/u;
const boilerplate = /^(?:ご?視聴(?:いただき)?ありがとうございました|チャンネル登録お願いします|字幕提供|字幕由.*)$/u;
const commonNoun = /^(?:日本語|中国語|英語|東京|京都|大阪|日本|研究|論文|学歴|経歴|大学|連絡先|人工知能|了解|今日|明日|[\p{Script=Han}]{1,10}(?:大学|大学院|研究室|研究所|論文|教授|学会|先生))$/u;
const compact = (text) => text.normalize('NFKC').replace(/[\s\p{P}\p{Z}\p{Cf}]+/gu, '');

function assess(text) {
  const value = compact(text);
  if (!value || chinese.test(value) || boilerplate.test(value)) return 'reject';
  if (kana.test(value) || commonNoun.test(value) || /^(?:HRI|JST|CREST|Moonshot|FAIRPLUS|AI|\d{1,4}年?)$/i.test(value))
    return 'accept';
  return 'uncertain';
}

export async function japaneseTranscript(first, retry) {
  const verdict = assess(first);
  if (verdict === 'accept') return first;
  const second = await retry();
  if (assess(second) === 'accept') return second;
  // Short standalone names can legitimately consist of kanji alone.
  const name = compact(first);
  if (verdict === 'uncertain' && /^\p{Script=Han}{1,4}$/u.test(name) && name === compact(second)) return first;
  return '';
}
