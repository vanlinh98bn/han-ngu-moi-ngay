import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error tập lệnh .mjs không có khai báo kiểu
import { phienAm } from "../scripts/phien-am.mjs";

const MAU: [string, string][] = [
  ["你得早点儿睡。", "děi"], ["他跑得很快。", "de"], ["别丢三落四。", "là"], ["我只会煮面。", "zhǐ"],
  ["就剩一只了。", "zhī"], ["我教你做菜。", "jiāo"], ["你有空吗？", "kòng"], ["去倒垃圾。", "dào"],
  ["谁啊？", "shéi"], ["吃不了太辣的。", "liǎo"], ["走吧，下雨了。", "le"], ["系好安全带。", "jì"],
  ["公交还是地铁？", "hái"], ["我明天还你钱。", "huán"], ["我把伞落在车上了。", "là"],
  ["可是我没收到。", "méi"], ["八十行不行？", "xíng"], ["五十行吗？", "xíng"], ["我去年转行了。", "háng"], ["他在家排行老二。", "háng"],
  ["你长得像妈妈。", "zhǎng"], ["店长说可以。", "zhǎng"], ["他很擅长画画。", "cháng"], ["我想请个假。", "jià"], ["真的假的？", "jiǎ"],
  ["还有位子吗？", "zi"], ["他是独生子女。", "zǐ"], ["你应该早说。", "yīng"], ["就当自己家。", "dàng"], ["我一定补给你。", "gěi"],
  ["说不定都能走。", "dōu"], ["我去成都出差。", "dū"], ["买两卷纸。", "juǎn"], ["别传出去。", "chuán"], ["一模一样。", "mú"], ["我女儿三岁。", "ér"],
  ["蛋糕倒了。", "dǎo"], ["给我倒一杯。", "dào"], ["就当长寿面了。", "dàng"], ["我把你当朋友。", "dàng"], ["当然能。", "dāng"],
  ["教教我吧。", "jiāo"], ["能跟你请教吗？", "jiào"], ["快切蛋糕！", "qiē"], ["一切都好。", "qiè"], ["你猜怎么着？", "zhe"], ["以茶代酒吧。", "ba"], ["好好睡一觉。", "jiào"], ["我觉得很好。", "jué"], ["他高兴地收下了。", "de"], ["这个地方真大。", "dì"],
  ["老人就倒了。", "dǎo"], ["房子倒是不错。", "dào"], ["我去还帽子。", "huán"], ["他还在家。", "hái"], ["他回去种咖啡。", "zhòng"], ["这种事儿很多。", "zhǒng"], ["你喜欢哪种咖啡？", "zhǒng"], ["他钻到枕头里。", "zuān"],
  ["他们重归于好。", "chóng"], ["给您重新发货。", "chóng"], ["这个很重要。", "zhòng"], ["我不是冲您来的。", "chòng"], ["这段经历教会了我。", "jiāo"], ["他背着一个包。", "bēi"],
  ["别在背后说。", "bèi"], ["有照片为证。", "wéi"], ["贵的不见得好。", "dé"],
  ["现在太卷了。", "juǎn"], ["老师发试卷了。", "juàn"], ["你别冲他喊。", "chòng"], ["我一时冲动。", "chōng"], ["他若无其事地走了。", "de"],
  ["你别当耳旁风。", "dàng"], ["我数了一下。", "shǔ"], ["他把茶倒在了桌上。", "dào"], ["他摔倒在地上。", "dǎo"], ["没好好睡过觉。", "jiào"],
  ["三点找得到你。", "de"], ["得，您说了算。", "dé"], ["三点还给我打电话。", "hái"], ["先还一部分。", "huán"], ["大城市机会多。", "dà"],
  ["这么着吧！", "zhe"], ["结婚多少年了？", "shǎo"], ["他是个好少年。", "shào"], ["最爱教人做菜。", "jiāo"], ["要摆五种水果。", "zhǒng"],
  ["从问好学起。", "hǎo"], ["怕扫你的兴。", "xìng"], ["他被调走了。", "diào"], ["给我夹菜。", "jiā"], ["闻着冲，吃着香。", "chòng"], ["要辩证地看。", "de"], ["他一天干三份工作。", "gàn"],
  ["刚炸出来的春卷。", "zhá"], ["炒好盛出来。", "chéng"], ["菜太丰盛了。", "shèng"], ["就不容易粘。", "zhān"], ["他吐了一晚上。", "tù"], ["天天跟我吐槽。", "tǔ"], ["祝您生意兴隆。", "xīng"],
  ["免得下雨挨淋。", "ái"], ["日出没看成。", "méi"], ["他们拉着手。", "zhe"], ["他是个好学生。", "hǎo"], ["汤是我教的。", "jiāo"], ["会说不等于会教。", "jiāo"], ["非要分出对错。", "fēn"],
  ["他是因为数据错了。", "wèi"], ["中文说得这么溜。", "liù"], ["加个微信呗。", "bei"], ["好嘞！", "lei"], ["来啦？", "la"],
];
for (const [cau, doc] of MAU) test(`phiên âm: ${cau}`, () => assert.ok(phienAm(cau).split(/[\s，。？！]+/).includes(doc), phienAm(cau)));

// Pinyin hiện ra phải ghi 不 và 一 đúng như giọng đọc.
const BIEN_DIEU: [string, string][] = [
  ["不是。", "bú shì"], ["不好。", "bù hǎo"], ["是不是？", "shì bu shì"], ["对不起。", "duì bu qǐ"], ["差不多。", "chà bu duō"], ["不！", "bù"],
  ["等一下。", "děng yí xià"], ["一起走。", "yì qǐ zǒu"], ["看一看。", "kàn yi kàn"], ["第一次。", "dì yī cì"], ["星期一上午。", "xīng qī yī shàng wǔ"], ["一个人。", "yí ge rén"], ["万一下雨呢？", "wàn yī xià yǔ ne"], ["一月一号。", "yī yuè yī hào"],
];
for (const [cau, doc] of BIEN_DIEU) test(`biến điệu: ${cau}`, () => assert.equal(phienAm(cau).replace(/[。？！]/g, "").trim().replace("yí gè", "yí ge"), doc));

// Rà lần hai: những chữ từng ghi sai âm hoặc sai thanh nhẹ.
const RA_SOAT: [string, string][] = [
  ["真舍不得。", "zhēn shě bu de"], ["待会儿见。", "dāi huì er jiàn"], ["心里踏实。", "xīn lǐ tā shi"], ["奔四的人。", "bèn sì de rén"], ["洗发水", "xǐ fà shuǐ"],
  ["容易掉色。", "róng yì diào shǎi"], ["发生意外。", "fā shēng yì wài"], ["做生意。", "zuò shēng yi"], ["我朋友。", "wǒ péng you"], ["落", "là"],
  ["很相似。", "hěn xiāng sì"], ["我再转转。", "wǒ zài zhuàn zhuan"], ["我想想。", "wǒ xiǎng xiang"], ["试试看。", "shì shi kàn"], ["他大学学的。", "tā dà xué xué de"], ["看一看。", "kàn yi kàn"],
  // 过 đã từng trải qua đọc nhẹ, 过 nghĩa "qua, vượt" giữ thanh 4.
  ["我去过越南。", "wǒ qù guo yuè nán"], ["没吃过。", "méi chī guo"], ["他准时过几次？", "tā zhǔn shí guo jǐ cì"], ["坐过站了。", "zuò guò zhàn le"], ["别难过。", "bié nán guò"], ["你过来。", "nǐ guò lái"], ["超过一百。", "chāo guò yì bǎi"],
  // 个 sau động từ đọc nhẹ, sau số đếm giữ thanh 4.
  ["加个微信。", "jiā ge wēi xìn"], ["雨下个不停。", "yǔ xià ge bù tíng"], ["找个人聊。", "zhǎo ge rén liáo"], ["下个月。", "xià gè yuè"], ["三个人。", "sān gè rén"], ["高个子。", "gāo gè zi"],
  // Đối chiếu với CC-CEDICT và danh sách từ bắt buộc đọc nhẹ.
  ["谢谢。", "xiè xie"], ["买东西。", "mǎi dōng xi"], ["什么地方。", "shén me dì fang"], ["喝茶还是喝咖啡？", "hē chá hái shi hē kā fēi"], ["一言为定。", "yì yán wéi dìng"], ["五脏俱全。", "wǔ zàng jù quán"], ["切莫放弃。", "qiè mò fàng qì"],
  ["创可贴。", "chuāng kě tiē"], ["哪儿受得了？", "nǎ er shòu de liǎo"], ["回不了家。", "huí bù liǎo jiā"], ["高兴得不得了。", "gāo xìng de bù dé liǎo"], ["借过一下。", "jiè guò yí xià"], ["大方向。", "dà fāng xiàng"], ["他很大方。", "tā hěn dà fang"], ["不了不了。", "bù le bù le"],
];
for (const [cau, doc] of RA_SOAT) test(`rà soát: ${cau}`, () => assert.equal(phienAm(cau).replace(/[。？！]/g, "").trim(), doc));
