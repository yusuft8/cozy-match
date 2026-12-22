import React, { useRef, useState, useEffect } from "react";
import {
  View,
  ScrollView,
  Alert,
  StatusBar,
  useWindowDimensions,
} from "react-native";
import { SQLiteProvider, useSQLiteContext } from "expo-sqlite";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useAudioPlayer } from "expo-audio";
import * as Haptics from "expo-haptics";
import { setup, load, save } from "./src/store";
import {
  start,
  take,
  undo,
  revive,
  hint,
  mix,
  magnet,
  daily,
  settle,
  stars,
} from "./src/engine";
import { reward } from "./src/reward";
import { Label, Button, Panel } from "./src/widgets";
import Home from "./src/Home";
import Play from "./src/Play";
import Scores from "./src/Scores";

export default function App() {
  return (
    <SQLiteProvider databaseName="cozy.db" onInit={async (db) => setup(db)}>
      <Game />
    </SQLiteProvider>
  );
}
function Game() {
  const db = useSQLiteContext();
  const [p, setP] = useState(() => load(db));
  const [page, go] = useState("home");
  const [ending, setEnding] = useState(null);
  const [mark, setMark] = useState(-1);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [prefs, setPrefs] = useState({ sound: true, vibrate: true });
  const tap = useAudioPlayer(require("./assets/tap.wav"));
  const match = useAudioPlayer(require("./assets/match.wav"));
  const win = useAudioPlayer(require("./assets/win.wav"));
  const width = Math.min(420, useWindowDimensions().width - 32);
  const today = new Date().toDateString();
  const g = p.active || ending;
  useEffect(() => {
    AsyncStorage.getItem("cozyOptions")
      .then((s) => {
        if (s) setPrefs(JSON.parse(s));
      })
      .catch(() => Alert.alert("Ayarlar okunamadı."));
  }, []);
  async function toggle(key) {
    const next = { ...prefs, [key]: !prefs[key] };
    try {
      await AsyncStorage.setItem("cozyOptions", JSON.stringify(next));
      setPrefs(next);
    } catch {
      Alert.alert("Ayarlar kaydedilemedi.");
    }
  }
  async function feedback(player) {
    if (prefs.vibrate) Haptics.selectionAsync().catch(() => {});
    if (prefs.sound)
      try {
        await player.seekTo(0);
        player.play();
      } catch {}
  }
  function commit(next, result = null) {
    try {
      save(db, next, result);
      setP(next);
      return true;
    } catch (e) {
      Alert.alert("Kayıt yapılamadı", e.message);
      return false;
    }
  }
  function play(level) {
    if (level > p.open) return;
    const begin = () => {
      const next = { ...p, active: start(level), lives: p.lives || 3 };
      if (commit(next)) {
        setEnding(null);
        setMark(-1);
        go("play");
      }
    };
    if (p.active)
      Alert.alert("Yeni tur", "Yarım kalan oyun silinecek.", [
        { text: "Vazgeç" },
        { text: "Başla", onPress: begin },
      ]);
    else if (!p.lives)
      Alert.alert(
        "Yeni seri",
        "Üç canla yeni bir seri başlat. Puanların korunur.",
        [{ text: "Vazgeç" }, { text: "Başla", onPress: begin }],
      );
    else begin();
  }
  function apply(next, cost = 0) {
    if (next === g) return;
    const base = { ...p, coins: p.coins - cost };
    const won = next.status === "won";
    const result = won
      ? { level: next.level, score: next.score, stars: stars(next) }
      : null;
    if (!commit(settle(base, next), result)) return;
    setMark(-1);
    if (won) setEnding(next);
    feedback(won ? win : next.score > g.score ? match : tap);
  }
  function power(i) {
    const price = [0, 2, 3, 5][i];
    if (p.coins < price) return Alert.alert("Altın yetersiz.");
    if (i === 1) {
      const index = hint(g);
      if (index === -1)
        return Alert.alert(
          "Güvenli hamle yok. Geri almayı veya mıknatısı dene.",
        );
      if (
        commit({
          ...p,
          coins: p.coins - price,
          active: { ...g, used: g.used + 1 },
        })
      )
        setMark(index);
      return;
    }
    if (i === 0) apply(undo(g));
    if (i === 2) apply(mix(g), price);
    if (i === 3) apply(magnet(g), price);
  }
  async function watch() {
    if (lock.current || g.continued || g.status !== "lost") return;
    lock.current = true;
    setBusy(true);
    try {
      if (await reward()) apply(revive(g));
    } catch (e) {
      Alert.alert("Ödül alınamadı", e.message);
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  function exit() {
    if (lock.current) return;
    if (
      g.status === "lost" &&
      !commit(
        { ...p, active: null, lives: p.lives - 1 },
        { level: g.level, score: g.score, stars: 0 },
      )
    )
      return;
    setEnding(null);
    setMark(-1);
    go("home");
  }
  return (
    <ScrollView
      key={page}
      style={{ backgroundColor: "#F4EEFF" }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        alignItems: "center",
        paddingTop: (StatusBar.currentHeight || 28) + 12,
        paddingBottom: 64,
      }}
    >
      <StatusBar barStyle="dark-content" />
      <View style={{ width, gap: 12 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            backgroundColor: "#372254",
            borderRadius: 18,
            padding: 14,
          }}
        >
          <Label color="#FFCBDB">♥ {p.lives} can</Label>
          <Label color="#FFE29A">● {p.coins} altın</Label>
        </View>
        {page === "home" && (
          <Home
            {...{ p, go, play, today }}
            claim={() => commit(daily(p, today))}
          />
        )}
        {page === "play" && g && (
          <Play
            {...{ g, width, mark, power, busy, watch, exit, play }}
            move={(i) => apply(take(g, i))}
          />
        )}
        {page === "scores" && (
          <Scores
            p={p}
            db={db}
            remember={(nickname) => commit({ ...p, nickname })}
          />
        )}
        {page === "settings" && (
          <Panel>
            <Label size={24}>Nasıl oynanır?</Label>
            <Label>
              Üstteki nesneye dokun. Köşedeki sayı o konumdaki katman sayısını
              gösterir.
            </Label>
            <Label>
              Tepside üç aynı nesne birleşir. Yedinci kutu dolduğunda üçlü yoksa
              turu kaybedersin.
            </Label>
            <Label>
              Güç düğmelerindeki sayılar altın bedelidir. Güç kullanmadan
              tepsiyi en fazla dört dolu kutuda tutarsan üç yıldız alırsın.
            </Label>
            <Button
              light
              title={"Ses · " + (prefs.sound ? "Açık" : "Kapalı")}
              action={() => toggle("sound")}
            />
            <Button
              light
              title={"Titreşim · " + (prefs.vibrate ? "Açık" : "Kapalı")}
              action={() => toggle("vibrate")}
            />
          </Panel>
        )}
        {["settings", "scores"].includes(page) && (
          <Button title="Menüye dön" action={() => go("home")} />
        )}
      </View>
    </ScrollView>
  );
}
