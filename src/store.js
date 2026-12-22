const { initial } = require("./engine");
function setup(db) {
  db.execSync(`
 CREATE TABLE IF NOT EXISTS profile(id INTEGER PRIMARY KEY CHECK(id=1), body TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS history(id INTEGER PRIMARY KEY, level INTEGER,score INTEGER,stars INTEGER,played TEXT DEFAULT CURRENT_TIMESTAMP);`);
}
function load(db) {
  const row = db.getFirstSync("SELECT body FROM profile WHERE id=1");
  return row ? JSON.parse(row.body) : initial();
}
function save(db, profile, result = null) {
  db.withTransactionSync(() => {
    db.runSync(
      "INSERT OR REPLACE INTO profile(id,body) VALUES(1,?)",
      JSON.stringify(profile),
    );
    if (result)
      db.runSync(
        "INSERT INTO history(level,score,stars) VALUES(?,?,?)",
        result.level,
        result.score,
        result.stars,
      );
  });
}
function recent(db) {
  return db.getAllSync("SELECT * FROM history ORDER BY id DESC LIMIT 10");
}
function bestScore(db, level) {
  return (
    db.getFirstSync(
      "SELECT MAX(score) AS score FROM history WHERE level=? AND stars>0",
      level,
    ).score || 0
  );
}
module.exports = { setup, load, save, recent, bestScore };
