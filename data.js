// 保証人のきまりの問題を作る（ブラウザと node の両方で使う）。
// 中身は、民法の保証債務の条文（第446〜465条の10。下の SRC。e-Gov 法令検索で 2026-11-17 に読んだ）に書いてあることだけ。
// 1問は、友だちや家族の借金の保証人になる場面を見て、民法どおりの答え（責任・まず本人に・何人か・根保証・事業の借金）を選ぶ。正解したら2段目「これは、どの決まり？」を選ぶ。
// 2020年3月より前の古い決まり・一人ずつの事情の判断は答えにしない。
// 人の名前・金額は作り話。乱数 R は呼ぶ回数が毎回同じになるように使う（sort の比較の中では引かない）。
// KINDS・言い回しの並びは最後に足すだけにする（並べ替え・削除をすると過去の日の問題が変わる）。
(function (root) {
  "use strict";
  const LV = ["やさしい", "ふつう", "むずかしい"];
  const LAW = "https://laws.e-gov.go.jp/law/129AC0000000089";

  // 出典（画面の「なぜ」に出す）
  const SRC = {
    m446: ["民法 第446条（保証人の責任等）", LAW],
    m447: ["民法 第447条（保証債務の範囲）", LAW],
    m448: ["民法 第448条（保証人の負担と主たる債務の目的又は態様）", LAW],
    m452: ["民法 第452条（催告の抗弁）", LAW],
    m453: ["民法 第453条（検索の抗弁）", LAW],
    m454: ["民法 第454条（連帯保証の場合の特則）", LAW],
    m456: ["民法 第456条（数人の保証人がある場合）", LAW],
    m457: ["民法 第457条（主たる債務者について生じた事由の効力）", LAW],
    m458b: ["民法 第458条の2（主たる債務の履行状況に関する情報の提供義務）", LAW],
    m458c: ["民法 第458条の3（主たる債務者が期限の利益を喪失した場合における情報の提供義務）", LAW],
    m459: ["民法 第459条（委託を受けた保証人の求償権）", LAW],
    m465b: ["民法 第465条の2（個人根保証契約の保証人の責任等）", LAW],
    m465c: ["民法 第465条の3（個人貸金等根保証契約の元本確定期日）", LAW],
    m465d: ["民法 第465条の4（個人根保証契約の元本の確定事由）", LAW],
    m465f: ["民法 第465条の6（公正証書の作成と保証の効力）", LAW],
    m465i: ["民法 第465条の9（公正証書の作成と保証の効力に関する規定の適用除外）", LAW],
    m465j: ["民法 第465条の10（契約締結時の情報の提供義務）", LAW],
  };

  // 2段目「これは、どの決まり？」の5つ
  const GROUPS = {
    keiyaku: { name: "保証の契約と範囲", sub: "書面・利息もふくむ・増えない" },
    kouben: { name: "まず本人に", sub: "催告・検索・連帯保証" },
    nannin: { name: "保証人が何人・立て替え", sub: "人数で割る・本人に請求" },
    ne: { name: "根保証", sub: "極度額・5年と3年・死亡" },
    jigyo: { name: "事業の借金と知らせ", sub: "公正証書・2か月・情報" },
  };
  const GRP_WHY = {
    keiyaku: "保証人は、本人が払わないときに払う責任を負います。保証の契約は書面でします（第446条）。利息や損害金もふくみます（第447条）。",
    kouben: "ふつうの保証人は「まず本人に請求して」「まず本人の財産から」と言えます（第452条・第453条）。連帯保証人は言えません（第454条）。",
    nannin: "保証人が何人かいるときは、人数で分けた分を負います（第456条）。立て替えて払った保証人は、本人に請求できます（第459条）。",
    ne: "個人の根保証は極度額を決めないと効力がありません（第465条の2）。借金の根保証の元本確定期日は5年まで、決めなければ3年です（第465条の3）。",
    jigyo: "事業の借金を個人が保証するには、1か月以内に作った公正証書が要ります（第465条の6）。本人が期限の利益を失ったら、債権者は2か月以内に保証人に知らせます（第458条の3）。",
  };

  // part:ri:begin（shared-workflows の template/parts/data/ri.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  const ri = (R, a, b) => a + Math.floor(R() * (b - a + 1));
  // part:ri:end
  // part:shuffle:begin（shared-workflows の template/parts/data/shuffle.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function shuffle(R, a) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = ri(R, 0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // part:shuffle:end
  // part:pickN:begin（shared-workflows の template/parts/data/pickN.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function pickN(R, a, n) { return shuffle(R, a).slice(0, n); }
  // part:pickN:end
  const MEDIA = { keiyaku: "契約は？", kouben: "まず本人？", nannin: "何人？", ne: "根保証", jigyo: "事業の借金" };
  const WHO = ["Aさん", "Bさん", "Cさん", "Dさん"];
  const DEB = ["友人", "弟", "いとこ", "先輩"];
  const nOpt = (lv) => (lv === 0 ? 3 : 4);
  function choose(R, lv, ans, pool) {
    const wrong = pickN(R, [...new Set(pool)].filter((x) => x !== ans), nOpt(lv) - 1);
    return shuffle(R, [ans, ...wrong]);
  }
  // 数の選び肢：正解より小さい選び肢の数を同じ割合で決める（正解がいつも大きさの真ん中にならない。cands は [字, 大きさ, 必ず入れるなら true]）
  function chooseBal(R, lv, ans, cands) {
    const n = nOpt(lv) - 1, seen = new Set([ans[1]]), c = [];
    for (const x of cands) if (!seen.has(x[1])) { seen.add(x[1]); c.push(x); }
    const lo = c.filter((x) => x[1] < ans[1]), hi = c.filter((x) => x[1] > ans[1]), mlo = lo.filter((x) => x[2]), mhi = hi.filter((x) => x[2]);
    const a = Math.max(mlo.length, n - hi.length), b = Math.min(n - mhi.length, lo.length), s = a + ri(R, 0, Math.max(0, b - a));
    const take = (arr, must, k) => [...must, ...pickN(R, arr.filter((x) => !x[2]), k - must.length)];
    return shuffle(R, [ans[0], ...take(lo, mlo, s).map((x) => x[0]), ...take(hi, mhi, n - s).map((x) => x[0])]);
  }
  const man = (n) => (n >= 10000 ? `${Math.floor(n / 10000)}万${n % 10000 ? n % 10000 : ""}円` : `${n}円`);
  const pick = (R, a) => a[ri(R, 0, a.length - 1)];
  const AMT = [300000, 500000, 600000, 1000000, 1200000, 2000000, 3000000];
  const KINDS = [];
  const K = (id, lv, grp, media, name, look, key, why, src, make) => KINDS.push({ id, lv, grp, media, name, look, key, why, src, make });
  const S = (w, d) => `${WHO[w]}は${DEB[d]}`;

  // ---- やさしい ----
  const FORM = [["口約束だけで", 0], ["電話で「いいよ」と言っただけで", 0], ["保証の契約書に名前を書いて", 1], ["内容を記録した電子の契約（電磁的記録）で", 1]];
  K("shomen", 0, "keiyaku", "keiyaku", "保証は書面で", "口約束だけの保証は、効力がありません。", "保証の契約は書面（または電子の記録）でしないと効力がありません。口約束だけでは保証人になりません。",
    "保証契約は、書面でしなければ、その効力を生じません。電磁的記録でしたときは書面でしたものとみなします（民法 第446条第2項・第3項）。", ["m446"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), f = ri(R, 0, FORM.length - 1), x = pick(R, AMT), ans = FORM[f][1] ? "効力がある" : "効力がない",
        o = choose(R, lv, ans, ["効力がある", "効力がない", "半分だけ効力がある", "貸した人が決める"]);
      return { q: `${S(w, d)}の借金${man(x)}の保証人になることを、${FORM[f][0]}約束した。この保証の約束は？`, opts: o, ans, v: `${x}.${f}.${d}.${w}:${o.join(".")}`, a: { f } }; });
  K("sekinin", 0, "keiyaku", "keiyaku", "本人が払わないと保証人が払う", "保証人は、本人の代わりに払う人です。", "保証人は、お金を借りた本人が返さないときに、代わりに払う責任を負います。",
    "保証人は、主たる債務者がその債務を履行しないときに、その履行をする責任を負います（民法 第446条第1項）。", ["m446"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), x = pick(R, AMT), ans = `保証人の${WHO[w]}に払うよう求められる`,
        o = choose(R, lv, ans, ["だれにも求められない", `${WHO[w]}の家族に求める`, "あきらめるしかない"]);
      return { q: `${S(w, d)}の借金${man(x)}の保証人（書面で契約）。${DEB[d]}が返さない。お金を貸した人は？`, opts: o, ans, v: `${x}.${d}.${w}:${o.join(".")}`, a: {} }; });
  K("saikoku", 0, "kouben", "kouben", "まず本人に請求して", "ふつうの保証人か、連帯保証人かを見ます。", "ふつうの保証人は「まず本人に請求して」と言えます。連帯保証人は言えず、すぐ払う責任があります。",
    "保証人は、まず主たる債務者に催告をすべき旨を請求できます（第452条）。主たる債務者と連帯して債務を負担したときは、この権利がありません（民法 第454条）。", ["m452", "m454"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), x = pick(R, AMT), r = R() < 0.5, ans = r ? "言えない" : "言える",
        o = choose(R, lv, ans, ["言える", "言えない", "貸した人が決める"]);
      return { q: `${S(w, d)}の借金${man(x)}の${r ? "連帯保証人" : "保証人（連帯ではない）"}。貸した人が、いきなり${WHO[w]}に請求した。「まず${DEB[d]}に請求して」と言える？`, opts: o, ans, v: `${x}.${r ? 1 : 0}.${d}.${w}:${o.join(".")}`, a: { r } }; });
  const EXTRA = ["利息", "返済が遅れたときの損害金（遅延損害金）", "違約金"];
  K("hani", 0, "keiyaku", "keiyaku", "利息や損害金もふくむ", "元本だけではありません。", "保証人が払う範囲には、元本だけでなく、利息・違約金・遅れた分の損害金もふくみます。",
    "保証債務は、主たる債務に関する利息、違約金、損害賠償その他その債務に従たるすべてのものを包含します（民法 第447条第1項）。", ["m447"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), e = ri(R, 0, 2), x = pick(R, AMT), ans = "ふくむ",
        o = choose(R, lv, ans, ["ふくまない（元本だけ）", "半分だけふくむ", "本人が決める"]);
      return { q: `${S(w, d)}の借金${man(x)}の保証人。${DEB[d]}の${EXTRA[e]}も、保証人が払う範囲にふくむ？`, opts: o, ans, v: `${x}.${e}.${d}.${w}:${o.join(".")}`, a: {} }; });
  K("kyokudo", 0, "ne", "ne", "根保証は極度額を決める", "上限の額（極度額）がないと効力がありません。", "これから何度も生まれる借金をまとめて保証する根保証は、個人がするときは上限の額（極度額）を決めないと効力がありません。",
    "個人根保証契約は、極度額を定めなければ、その効力を生じません（民法 第465条の2第2項）。", ["m465b"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), k = R() < 0.5, lim = pick(R, AMT), ans = k ? "効力がある" : "効力がない",
        o = choose(R, lv, ans, ["効力がある", "効力がない", "貸した人が決める"]);
      return { q: `${WHO[w]}は、${DEB[d]}がこれから借りる分をまとめて保証する根保証を、書面で結んだ。${k ? `上限の額（極度額）は${man(lim)}と決めた` : "上限の額（極度額）は決めなかった"}。この根保証は？`, opts: o, ans, v: `${k ? lim : 0}.${d}.${w}:${o.join(".")}`, a: { k } }; });
  K("futari", 0, "nannin", "nannin", "保証人が2人なら半分ずつ", "連帯ではない保証人が2人なら、半分ずつです。", "連帯ではない保証人が2人いるときは、それぞれ半分ずつを負います。",
    "数人の保証人がある場合には、各別の行為により債務を負担したときであっても、第427条（等しい割合）を適用します（民法 第456条）。", ["m456"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), x = pick(R, AMT), ans = man(x / 2),
        o = choose(R, lv, ans, [man(x), man(x / 4), man(x * 2)]);
      return { q: `${DEB[d]}の借金${man(x)}に、${WHO[w]}ともう1人が保証人（どちらも連帯ではない）になった。${WHO[w]}が負うのはいくら？`, opts: o, ans, v: `${x}.${d}.${w}:${o.join(".")}`, a: { x } }; });

  // ---- ふつう ----
  K("kensaku", 1, "kouben", "kouben", "まず本人の財産から", "本人にお金があり、取り立てやすいと示せたら。", "ふつうの保証人は、本人に払えるお金があり取り立てやすいと示せば「まず本人の財産から」と言えます。連帯保証人は言えません。",
    "保証人が主たる債務者に弁済をする資力があり、執行が容易であることを証明したときは、債権者はまず主たる債務者の財産について執行しなければなりません（第453条・第454条）。", ["m453", "m454"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), x = pick(R, AMT), r = R() < 0.5, ans = r ? "保証人から先に取り立ててよい" : "まず本人の財産から取り立てなければならない",
        o = choose(R, lv, ans, ["まず本人の財産から取り立てなければならない", "保証人から先に取り立ててよい", "保証人と本人で半分ずつ", "取り立てはできない"]);
      return { q: `${S(w, d)}の借金${man(x)}の${r ? "連帯保証人" : "保証人（連帯ではない）"}。${DEB[d]}に預金があり取り立てやすいと${WHO[w]}が示した。貸した人は？`, opts: o, ans, v: `${x}.${r ? 1 : 0}.${d}.${w}:${o.join(".")}`, a: { r } }; });
  K("ninzu", 1, "nannin", "nannin", "保証人の人数で割る", "連帯ではない保証人は、人数で等しく分けます。", "連帯ではない保証人が何人かいるときは、借金を人数で等しく分けた額を、それぞれ負います。",
    "数人の保証人がある場合には、第427条を適用し、各保証人は等しい割合で義務を負います（民法 第456条）。", ["m456"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), n = pick(R, [2, 3, 4]), x = pick(R, [1200000, 2400000, 3600000, 6000000]), ans = man(x / n),
        o = chooseBal(R, lv, [ans, x / n], [x, x * 3 / 4, x * 2 / 3, x / 2, x / 3, x / 4, x / 5, x / 6, x / 8, x / 10, x / 12].map((y) => [man(y), y]));
      return { q: `${DEB[d]}の借金${man(x)}に、${WHO[w]}をふくめて${n}人が保証人（みな連帯ではない）になった。${WHO[w]}が負うのはいくら？`, opts: o, ans, v: `${x}.${n}.${d}.${w}:${o.join(".")}`, a: { x, n } }; });
  K("kyusho", 1, "nannin", "nannin", "立て替えた分を本人に請求", "出した額と、消えた借金の少ないほうです。", "頼まれて保証人になった人が代わりに払ったら、本人に請求できます。出した財産が借金より多いときは、消えた借金の額までです。",
    "委託を受けた保証人が債務の消滅行為をしたときは、支出した財産の額（消滅した債務の額を超えるときはその額）の求償権を有します（民法 第459条第1項）。", ["m459"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), debt = pick(R, [300000, 500000, 800000]), give = debt + pick(R, [-100000, 0, 100000, 200000]), cash = give === debt || R() < 0.5,
        how = give < debt ? `${man(give)}を払い、借金のうち${man(give)}分が消えた` : `${man(give)}の値打ちの車をわたし、借金${man(debt)}が全部消えた`, ans = man(Math.min(give, debt)),
        o = chooseBal(R, lv, [ans, Math.min(give, debt)], [0, Math.min(give, debt) / 2, Math.min(give, debt) - 100000, Math.min(give, debt) - 50000, give, debt, Math.max(give, debt) + 100000, Math.min(give, debt) + 50000, Math.min(give, debt) + 200000].filter((y) => y >= 0).map((y) => [y ? man(y) : "0円", y]));
      return { q: `${WHO[w]}は${DEB[d]}に頼まれて保証人になった。${DEB[d]}の代わりに${how}。${DEB[d]}に請求できるのは？`, opts: o, ans, v: `${debt}.${give}.${cash ? 1 : 0}.${d}.${w}:${o.join(".")}`, a: { debt, give } }; });
  K("kazou", 1, "keiyaku", "keiyaku", "あとで重くしても保証は増えない", "保証人の知らない約束で、負担は増えません。", "保証の契約のあとで、本人と貸した人が借金の条件を重くしても、保証人の負担は重くなりません。",
    "主たる債務の目的又は態様が保証契約の締結後に加重されたときであっても、保証人の負担は加重されません（民法 第448条第2項）。", ["m448"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), x = pick(R, AMT), a = pick(R, [3, 4, 5]), b = a + pick(R, [3, 5, 7]), ans = `年${a}%のまま`,
        o = choose(R, lv, ans, [`年${b}%になる`, `年${a + b}%になる`, "保証がなくなる", "保証人が選ぶ"]);
      return { q: `${S(w, d)}の借金${man(x)}（利息は年${a}%）の保証人。そのあと${DEB[d]}と貸した人が、利息を年${b}%に上げた。${WHO[w]}が負う利息は？`, opts: o, ans, v: `${x}.${a}.${b}.${d}.${w}:${o.join(".")}`, a: { a, b } }; });
  K("kakutei5", 1, "ne", "ne", "元本確定期日は5年まで", "5年をこえて決めると、その決めは効力がありません。", "借金の根保証で、元本確定期日を契約から5年より後に決めても効力がなく、そのときは3年になります。",
    "個人貸金等根保証契約の元本確定期日が締結の日から5年を経過する日より後と定められているときは効力を生じず、その場合は締結の日から3年を経過する日とします（民法 第465条の3）。", ["m465c"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), n = pick(R, [2, 3, 4, 6, 7, 10]), ans = n <= 5 ? `${n}年後` : "3年後",
        o = chooseBal(R, lv, [ans, n <= 5 ? n : 3], [["半年後", 0.5], ["2年半後", 2.5], ...[1, 2, 3, 4, 5, 6, 7, 8, 10, 15].map((y) => [`${y}年後`, y])]);
      return { q: `${WHO[w]}は${DEB[d]}の借金をまとめて保証する根保証（極度額あり）を結び、元本確定期日を契約の${n}年後と決めた。元本確定期日はいつ？`, opts: o, ans, v: `${n}.${d}.${w}:${o.join(".")}`, a: { n } }; });
  K("nashi3", 1, "ne", "ne", "決めなければ3年", "元本確定期日を決めなかったら、3年です。", "借金の根保証で元本確定期日を決めなかったときは、契約から3年が元本確定期日です。",
    "個人貸金等根保証契約において元本確定期日の定めがない場合には、その元本確定期日は、締結の日から3年を経過する日とします（民法 第465条の3第2項）。", ["m465c"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), lim = pick(R, AMT), ans = "3年後",
        o = chooseBal(R, lv, [ans, 3], [["半年後", 0.5], ["2年半後", 2.5], ["ずっと続く", 1e9], ...[1, 2, 4, 5, 6, 7, 8, 10].map((y) => [`${y}年後`, y])]);
      return { q: `${WHO[w]}は${DEB[d]}の借金をまとめて保証する根保証（極度額${man(lim)}）を結び、元本確定期日は決めなかった。元本確定期日はいつ？`, opts: o, ans, v: `${lim}.${d}.${w}:${o.join(".")}`, a: {} }; });
  K("shibo", 1, "ne", "ne", "亡くなると元本が決まる", "本人か保証人が亡くなると、元本が確定します。", "根保証では、本人か保証人が亡くなると元本が確定し、そのあとの新しい借金は保証にふくみません。",
    "主たる債務者又は保証人が死亡したときは、個人根保証契約における主たる債務の元本は確定します（民法 第465条の4第1項第3号）。", ["m465d"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), who = R() < 0.5, ans = "ふくまない（元本は確定した）",
        o = choose(R, lv, ans, ["ふくむ", "極度額の半分までふくむ", "3年後まではふくむ", "家族が決める"]);
      return { q: `${WHO[w]}は${DEB[d]}の借金の根保証人（極度額あり）。${who ? DEB[d] : WHO[w]}が亡くなった。そのあと新しくできた借金は、保証にふくむ？`, opts: o, ans, v: `${who ? 1 : 0}.${d}.${w}:${o.join(".")}`, a: {} }; });
  K("kitai", 1, "jigyo", "jigyo", "期限の利益を失ったら2か月以内に知らせる", "一度に返す義務になったら、保証人に知らせます。", "本人が分割で返す権利（期限の利益）を失ったら、貸した人は、それを知ってから2か月以内に個人の保証人に知らせます。",
    "主たる債務者が期限の利益を喪失したときは、債権者は、保証人に対し、その利益の喪失を知った時から2か月以内に、その旨を通知しなければなりません（民法 第458条の3）。", ["m458c"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), x = pick(R, AMT), ans = "2か月以内",
        o = choose(R, lv, ans, ["1週間以内", "1か月以内", "6か月以内", "知らせなくてよい"]);
      return { q: `${S(w, d)}の借金${man(x)}の保証人。${DEB[d]}が返済をとどこおらせ、分割で返す権利（期限の利益）を失った。貸した人は、知ってからいつまでに${WHO[w]}に知らせる？`, opts: o, ans, v: `${x}.${d}.${w}:${o.join(".")}`, a: {} }; });
  K("joho", 1, "keiyaku", "keiyaku", "頼まれた保証人は様子を聞ける", "頼まれて保証人になった人は、返済の様子を聞けます。", "本人に頼まれて保証人になった人が求めると、貸した人は、元本・利息の残りや遅れがないかを、すぐに知らせます。",
    "委託を受けた保証人の請求があったときは、債権者は、遅滞なく、主たる債務の元本・利息などの不履行の有無、残額などの情報を提供しなければなりません（民法 第458条の2）。", ["m458b"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), x = pick(R, AMT), ans = "すぐに教えなければならない",
        o = choose(R, lv, ans, ["教えなくてよい", "本人の許しがあれば教える", "1年に1回だけ教える", "保証人には教えられない"]);
      return { q: `${WHO[w]}は${DEB[d]}に頼まれて、借金${man(x)}の保証人になった。${WHO[w]}が貸した人に「返済の様子を教えて」と頼んだ。貸した人は？`, opts: o, ans, v: `${x}.${d}.${w}:${o.join(".")}`, a: {} }; });

  // ---- むずかしい ----
  const DAYS = [3, 10, 20, 25, 40, 50, 60, 90];
  K("kousei", 2, "jigyo", "jigyo", "事業の借金は公正証書で", "契約の前1か月以内に作った公正証書が要ります。", "事業のための借金を個人が保証するときは、契約の前1か月以内に、公証人の前で保証する意思を示した公正証書が要ります。",
    "事業のために負担した貸金等債務の保証契約は、締結の日前1か月以内に作成された公正証書で保証債務を履行する意思を表示していなければ、効力を生じません（民法 第465条の6）。", ["m465f"],
    (R, lv) => { const w = ri(R, 0, 3), x = pick(R, AMT), n = pick(R, DAYS.concat([0])), ans = n && n <= 25 ? "効力がある" : "効力がない",
        o = choose(R, lv, ans, ["効力がある", "効力がない", "半分だけ効力がある", "貸した人が決める"]);
      return { q: `${WHO[w]}は、知人の店（${WHO[w]}は店の仕事をしていない）が事業のために借りる${man(x)}の保証人になった。${n ? `公正証書は契約の${n}日前に作った` : "公正証書は作らなかった"}。この保証は？`, opts: o, ans, v: `${x}.${n}.${w}:${o.join(".")}`, a: { n } }; });
  const ROLE = [["借りる会社の取締役", 0], ["借りる会社とは関係のない友人", 1], ["店主といっしょに店をやっている共同経営者", 0], ["店の仕事をしている店主の配偶者", 0], ["店の仕事をしていない店主の配偶者", 1], ["保証会社（法人）", 0]];
  K("reigai", 2, "jigyo", "jigyo", "公正証書が要らない人", "取締役・共同経営者・仕事をしている配偶者・法人は別です。", "会社の取締役、いっしょに事業をする人、事業に従事している配偶者、法人の保証会社は、公正証書がなくても保証人になれます。",
    "公正証書の規定は、主たる債務者が法人のときの取締役等、共同して事業を行う者、事業に現に従事している配偶者には適用しません（第465条の9）。法人の保証人にも適用しません（第465条の6第3項）。", ["m465i", "m465f"],
    (R, lv) => { const r = ri(R, 0, ROLE.length - 1), x = pick(R, AMT), ans = ROLE[r][1] ? "公正証書が要る" : "公正証書は要らない",
        o = choose(R, lv, ans, ["公正証書が要る", "公正証書は要らない", "保証人になれない", "家庭裁判所の許しが要る"]);
      return { q: `会社や店の事業のための借金${man(x)}の保証人に、${ROLE[r][0]}がなる。保証する意思を示す公正証書は要る？`, opts: o, ans, v: `${x}.${r}:${o.join(".")}`, a: { r } }; });
  const HOW = [["破産手続開始の決定を受けた", 0], ["行方が分からない", 0], ["家にいて連絡もとれる", 1]];
  K("hasan", 2, "kouben", "kouben", "本人が破産・行方不明なら", "本人が破産したり行方が分からないときは、言えません。", "ふつうの保証人でも、本人が破産手続開始の決定を受けたり、行方が分からないときは「まず本人に請求して」と言えません。",
    "保証人は、まず主たる債務者に催告をすべき旨を請求できますが、主たる債務者が破産手続開始の決定を受けたとき、又はその行方が知れないときは、この限りでありません（民法 第452条）。", ["m452"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), h = ri(R, 0, 2), x = pick(R, AMT), ans = HOW[h][1] ? "言える" : "言えない",
        o = choose(R, lv, ans, ["言える", "言えない", "半分だけ払えばよい", "保証がなくなる"]);
      return { q: `${S(w, d)}の借金${man(x)}の保証人（連帯ではない）。${DEB[d]}は${HOW[h][0]}。貸した人の請求に「まず${DEB[d]}に請求して」と言える？`, opts: o, ans, v: `${x}.${h}.${d}.${w}:${o.join(".")}`, a: { h } }; });
  K("torikeshi", 2, "kouben", "kouben", "本人が取り消せるなら断れる", "本人が取り消せる分は、保証人も払うのを断れます。", "本人がその借金の契約を取り消せる（だまされたなど）ときは、本人が借金をまぬがれる分だけ、保証人は払うのを断れます。",
    "主たる債務者が債権者に対して相殺権、取消権又は解除権を有するときは、その権利の行使により債務を免れるべき限度において、保証人は履行を拒めます（民法 第457条第3項）。", ["m457"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), x = pick(R, AMT), why = pick(R, ["だまされて結んだ", "おどされて結んだ"]), ans = "取り消せる分だけ払うのを断れる",
        o = choose(R, lv, ans, ["かならず全部払う", "保証の契約が初めから無効", "本人が取り消すまで何もできない", "2倍払う"]);
      return { q: `${S(w, d)}の借金${man(x)}の保証人。${DEB[d]}はその契約を${why}ので、取り消せる。貸した人が${WHO[w]}に請求した。${WHO[w]}は？`, opts: o, ans, v: `${x}.${why}.${d}.${w}:${o.join(".")}`, a: {} }; });
  K("jiko", 2, "keiyaku", "keiyaku", "本人への請求は保証人にも効く", "本人に請求して時効が止まると、保証人も同じです。", "貸した人が本人に請求して時効の完成猶予や更新が起きると、保証人にも同じ効力があります。",
    "主たる債務者に対する履行の請求その他の事由による時効の完成猶予及び更新は、保証人に対しても、その効力を生じます（民法 第457条第1項）。", ["m457"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), x = pick(R, AMT), ans = "保証人にも効力がある",
        o = choose(R, lv, ans, ["保証人には効力がない", "保証人の時効だけ早まる", "保証の契約がなくなる", "保証人が選べる"]);
      return { q: `${S(w, d)}の借金${man(x)}の保証人。貸した人が${DEB[d]}に裁判で請求し、時効の完成猶予が起きた。${WHO[w]}の保証については？`, opts: o, ans, v: `${x}.${d}.${w}:${o.join(".")}`, a: {} }; });
  K("kyokugaku", 2, "ne", "ne", "根保証は極度額まで", "元本・利息・損害金を合わせて、極度額までです。", "根保証人は、元本・利息・損害金などを合わせた額を、極度額を上限として払う責任があります。",
    "個人根保証契約の保証人は、主たる債務の元本、利息、違約金、損害賠償などの全部について、極度額を限度として履行する責任を負います（民法 第465条の2第1項）。", ["m465b"],
    (R, lv) => { const w = ri(R, 0, 3), d = ri(R, 0, 3), lim = pick(R, [500000, 1000000, 2000000]), p = pick(R, [300000, 400000, 800000, 1500000, 1800000]), it = pick(R, [50000, 100000, 200000]),
        ans = man(Math.min(lim, p + it)), o = chooseBal(R, lv, [ans, Math.min(lim, p + it)], [p, lim, p + it, p + it + lim, Math.max(lim - p, 50000), Math.min(lim, p + it) - 100000, Math.min(lim, p + it) - 50000, Math.min(lim, p + it) / 2, Math.min(lim, p + it) + 50000, Math.min(lim, p + it) + 100000, Math.min(lim, p + it) + 200000].map((y) => [man(y), y]));
      return { q: `${WHO[w]}は${DEB[d]}の借金の根保証人（極度額${man(lim)}）。元本が確定し、元本${man(p)}と利息・損害金${man(it)}が残った。${WHO[w]}が払う責任はいくらまで？`, opts: o, ans, v: `${lim}.${p}.${it}.${d}.${w}:${o.join(".")}`, a: { lim, p, it } }; });
  const KNOW = [["貸した人は、そのうそを知っていた", 1], ["貸した人は、うそに気づくことができた", 1], ["貸した人は、うそを知らず、気づくこともできなかった", 0]];
  K("uso", 2, "jigyo", "jigyo", "本人が財産のことでうそを言ったら", "貸した人が、うそを知っていたかを見ます。", "本人が財産や借金のことでうそを言って保証を頼み、貸した人がうそを知っていたか知ることができたなら、保証を取り消せます。",
    "主たる債務者が財産・収支などの情報を提供せず又は事実と異なる情報を提供し、委託を受けた者が誤認して保証したときは、債権者がそれを知り又は知ることができたときは、保証契約を取り消せます（第465条の10）。", ["m465j"],
    (R, lv) => { const w = ri(R, 0, 3), k = ri(R, 0, 2), x = pick(R, AMT), ans = KNOW[k][1] ? "保証を取り消せる" : "保証を取り消せない",
        o = choose(R, lv, ans, ["保証を取り消せる", "保証を取り消せない", "保証が半分になる", "貸した人が決める"]);
      return { q: `知人に「ほかに借金はない」とうそを言われて頼まれ、${WHO[w]}は知人の事業の借金${man(x)}の保証人になった。${KNOW[k][0]}。${WHO[w]}は？`, opts: o, ans, v: `${x}.${k}.${w}:${o.join(".")}`, a: { k } }; });

  const BY = Object.fromEntries(KINDS.map((k) => [k.id, k]));
  const kindsOf = (lv) => KINDS.filter((k) => k.lv === lv).map((k) => k.id);
  // part:seedOf:begin（shared-workflows の template/parts/data/seedOf.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function seedOf(str) { let h = 2166136261; for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  // part:seedOf:end
  // part:rng:begin（shared-workflows の template/parts/data/rng.js の写し。ここでは直さない。node scripts/sync-template.mjs で写す）
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // part:rng:end
  function make(tag) {
    const [kind] = String(tag).split("|"), k = Object.prototype.hasOwnProperty.call(BY, kind) ? BY[kind] : null;
    if (!k) return null;
    const p = k.make(rng(seedOf(tag)), k.lv);
    return { tag, kind, lv: k.lv, name: k.name, look: k.look, key: k.key, why: k.why, grp: k.grp, gwhy: GRP_WHY[k.grp], media: MEDIA[k.media], type: "act", rev: false, src: k.src.map((s) => SRC[s]), ...p };
  }
  const keyOf = (P) => `${P.kind}:${P.q}:${P.opts.slice().sort().join("/")}`;
  function dailyTags(date) {
    const R = rng(seedOf("day:" + date)), e = pickN(R, kindsOf(0), 2), n = pickN(R, kindsOf(1), 2), h = pickN(R, kindsOf(2), 1);
    return [...e, ...n, ...h].map((id, i) => `${id}|${date}:d${i}`);
  }
  // 上級は前の日の上級と同じ種類を避ける。種類を毎週決める順でならべ、半分ずつ1日おきに交代する（前の日と同じ半分は使わない）。
  // 前のやり方（日付だけで3つ引く）では上級の約半分が前の日と同じ種類だった（2026-12-22 おもしろさの見直し）。2026-12-24 より前の日は前のやり方のまま（過去の日は変えない）。
  const NEW_HARD = "2026-12-24";
  function hardOld(date) {
    const dh = dailyTags(date)[4].split("|")[0], R = rng(seedOf("hard:" + date)), h = pickN(R, kindsOf(2).filter((x) => x !== dh), 3);
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }
  function hardTags(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date)) || isNaN(Date.parse(date)) || date < NEW_HARD) return hardOld(date);
    const dh = dailyTags(date)[4].split("|")[0], n = Math.floor(Date.parse(date + "T00:00:00Z") / 864e5);
    const all = pickN(rng(seedOf("hardhalf:" + Math.floor(n / 14))), kindsOf(2).slice(), 99), cut = Math.ceil(all.length / 2);
    const mine = (n % 2 ? all.slice(cut) : all.slice(0, cut)).filter((x) => x !== dh), other = all.filter((x) => x !== dh && !mine.includes(x));
    const R = rng(seedOf("hard:" + date)), h = pickN(R, mine, 3);
    if (h.length < 3) h.push(...pickN(R, other, 3 - h.length));
    return h.map((id, i) => `${id}|${date}:h${i}`);
  }
  const HSK = { KINDS, BY, GROUPS, GRP_WHY, LV, SRC, MEDIA, kindsOf, seedOf, rng, make, keyOf, dailyTags, hardTags, pickN };
  if (typeof module !== "undefined" && module.exports) module.exports = HSK; else root.HSK = HSK;
})(typeof self !== "undefined" ? self : this);
