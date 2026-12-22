import React, { useState } from "react";
import { TextInput, Alert } from "react-native";
import { Button, Panel, Label } from "./widgets";
import { recent, bestScore } from "./store";
import { online, rank } from "./rank";
import { levels } from "./engine";
export default function Scores({ p, db, remember }) {
  const [nick, setNick] = useState(p.nickname);
  const [level, setLevel] = useState(1);
  const [rows, setRows] = useState(null);
  const [busy, setBusy] = useState(false);
  const score = bestScore(db, level);
  async function list(send) {
    if (busy) return;
    setBusy(true);
    try {
      if (send) {
        if (nick.trim().length < 2)
          throw Error("En az iki karakterlik bir takma ad yaz.");
        remember(nick.trim());
      }
      setRows(await rank(level, nick.trim(), send ? score : 0));
    } catch (e) {
      Alert.alert("Sıralama açılamadı", e.message);
    } finally {
      setBusy(false);
    }
  }
  const history = recent(db);
  return (
    <>
      <Panel>
        <Label size={22}>Sınıf sıralaması</Label>
        {online ? (
          <>
            <Button
              disabled={busy}
              light
              title={"Bölüm " + level + "  ·  Değiştir"}
              action={() => {
                setLevel((level % levels.length) + 1);
                setRows(null);
              }}
            />
            <Label>En iyi puanın · {score}</Label>
            <TextInput
              accessibilityLabel="Takma ad"
              placeholder="Takma ad"
              placeholderTextColor="#68547B"
              value={nick}
              maxLength={16}
              onChangeText={setNick}
              style={{
                padding: 14,
                borderRadius: 12,
                backgroundColor: "#F3EFF8",
                color: "#34234C",
              }}
            />
            <Label size={13}>
              Gönderirsen takma adın ve puanın sınıf listesinde görünür.
            </Label>
            <Button
              title="En iyi puanımı gönder"
              disabled={!score || busy}
              action={() => list(true)}
            />
            <Button
              title="Listeyi göster"
              light
              disabled={busy}
              action={() => list(false)}
            />
            {rows?.length === 0 && <Label>Henüz puan yok.</Label>}
            {rows?.map((r, i) => (
              <Label key={i}>
                {i + 1}. {r.nickname} · {r.score}
              </Label>
            ))}
          </>
        ) : (
          <Label>Çevrimdışı sürüm. Sınıf listesi için 10. föyü tamamla.</Label>
        )}
      </Panel>
      <Panel>
        <Label size={20}>Son 10 tur</Label>
        {!history.length && (
          <Label>İlk turunu bitirdiğinde burada göreceksin.</Label>
        )}
        {history.map((r) => (
          <Label key={r.id}>
            Bölüm {r.level} · {r.score} puan ·{" "}
            {r.stars ? "★".repeat(r.stars) : "Kaybettin"}
          </Label>
        ))}
      </Panel>
    </>
  );
}
