const test = require("node:test"),
  assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const {
  collect,
  start,
  take,
  undo,
  revive,
  hint,
  mix,
  magnet,
  stars,
  initial,
  daily,
  settle,
} = require("./src/engine");
const { setup, save, load, recent, bestScore } = require("./src/store");
const fixed = () => 0.999;
function choose(game, indices) {
  return indices.reduce((g, i) => take(g, i), game);
}
function loss() {
  return choose(start(2, fixed), [0, 1, 3, 4, 6, 7, 9]);
}
test("Arada başka tür olsa da üçlü silinir", () => {
  assert.deepEqual(collect([0, 1, 0], 0), { matched: true, tray: [1] });
});
test("İki nesne silinmez", () =>
  assert.deepEqual(collect([2], 2).tray, [2, 2]));
test("Yedinci kutu üçlü yaparsa tur sürer", () => {
  const g = choose(start(2, fixed), [0, 1, 3, 4, 6, 7, 2]);
  assert.equal(g.status, "play");
  assert.deepEqual(g.tray, [2, 2, 3, 3]);
});
test("Yedinci kutuda eşleşme yoksa kayıp", () =>
  assert.equal(loss().status, "lost"));
test("Biten turda dokunma sonuç üretmez", () => {
  const g = loss();
  assert.equal(take(g, 2), g);
});
test("Üst kalkınca alt katman açılır", () => {
  const g = start(3, fixed);
  const n = take(g, 0);
  assert.deepEqual(n.stacks[0], [2]);
  assert.equal(n.tray[0], 5);
  assert.equal(g.stacks[0].length, 2);
});
test("Boş hücreye dokunmak hamle değildir", () => {
  const g = take(start(1), 0);
  assert.equal(take(g, 0), g);
});
test("Eşleşmeyi geri alma puanı da geri alır", () => {
  const g = undo(choose(start(1, fixed), [0, 1, 2]));
  assert.equal(g.score, 0);
  assert.deepEqual(g.tray, [0, 0]);
});
test("Seri puanı", () =>
  assert.equal(choose(start(1, fixed), [0, 1, 3, 4, 2, 5]).score, 225));
test("Ödül sadece bir kez", () => {
  const g = revive(loss());
  assert.equal(g.tray.length, 4);
  const n = choose(g, [6, 7, 9]);
  assert.equal(n.status, "lost");
  assert.equal(revive(n), n);
});
test("Son kutuda güvenli ipucu", () => {
  const g = choose(start(2, fixed), [0, 1, 3, 4, 6, 7]);
  assert.equal(hint(g), 2);
});
test("Karıştırma nesne kaybetmez", () => {
  const g = start(4);
  assert.deepEqual(mix(g).stacks.flat().sort(), g.stacks.flat().sort());
});
test("Mıknatısla son üçlü", () => {
  const g = magnet(choose(start(1, fixed), [0, 1, 2, 3, 4, 5, 6]));
  assert.equal(g.status, "won");
  assert.equal(stars(g), 1);
});
test("Günlük altın aynı gün tekrarlanmaz", () => {
  const p = daily(initial(), "Pazar");
  assert.equal(daily(p, "Pazar").coins, 45);
});
test("Yıldızlar sonraki bölümü açar", () => {
  const g = choose(start(1, fixed), [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  const p = settle(initial(), g);
  assert.equal(p.open, 2);
  assert.equal(p.coins, 60);
  assert.equal(p.active, null);
});
// Her katmanda önce aynı türleri topla. Rastgele dizilişte de bir çözüm bul.
test("Altı bölümün her birinde 50 farklı kurulum çözülür", () => {
  for (let n = 0; n < 50; n++)
    for (let level = 1; level <= 6; level++) {
      let g = start(level);
      while (g.status === "play") {
        const depth = Math.max(...g.stacks.map((s) => s.length));
        const id = g.stacks.find((s) => s.length === depth).at(-1);
        const indices = g.stacks.flatMap((s, i) =>
          s.length === depth && s.at(-1) === id ? [i] : [],
        );
        assert.equal(indices.length, 3);
        g = choose(g, indices);
      }
      assert.equal(g.status, "won");
    }
});
function memory() {
  const c = new DatabaseSync(":memory:");
  const db = {
    execSync: (s) => c.exec(s),
    runSync: (s, ...p) => c.prepare(s).run(...p),
    getFirstSync: (s, ...p) => c.prepare(s).get(...p),
    getAllSync: (s) => c.prepare(s).all(),
    withTransactionSync: (fn) => {
      c.exec("BEGIN");
      try {
        fn();
        c.exec("COMMIT");
      } catch (e) {
        c.exec("ROLLBACK");
        throw e;
      }
    },
  };
  setup(db);
  return db;
}
test("SQLite yarım kalmış oyunu geri yükler", () => {
  const db = memory(),
    p = { ...initial(), active: take(start(3), 0) };
  save(db, p);
  assert.deepEqual(load(db), p);
});
test("Kaybedilen turun puanı rekora yazılmaz", () => {
  const db = memory();
  save(db, initial(), { level: 1, score: 300, stars: 3 });
  save(db, initial(), { level: 1, score: 350, stars: 0 });
  assert.equal(recent(db).length, 2);
  assert.equal(bestScore(db, 1), 300);
});
