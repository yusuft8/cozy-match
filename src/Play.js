import React from "react";
import { View } from "react-native";
import Board from "./Board";
import { Label, Panel, Button, Pop, violet } from "./widgets";
import { levels, stars } from "./engine";
import { offer } from "./reward";
export default function Play({
  g,
  width,
  mark,
  move,
  power,
  busy,
  watch,
  exit,
  play,
}) {
  const left = g.stacks.reduce((n, s) => n + s.length, 0);
  return (
    <>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Label size={19}>Bölüm {g.level}</Label>
        <Pop value={g.score}>
          <Label size={21} color={violet}>
            {g.score} puan
          </Label>
        </Pop>
        <Label size={14}>{left} kaldı</Label>
      </View>
      {g.status === "won" ? (
        <Panel>
          <Label size={27}>Bölüm tamam!</Label>
          <Pop value={g.score}>
            <Label size={36} color="#995700">
              {"★".repeat(stars(g))}
            </Label>
          </Pop>
          <Label>+{10 * stars(g)} altın</Label>
          {g.level < levels.length ? (
            <Button title="Sonraki bölüm" action={() => play(g.level + 1)} />
          ) : (
            <Label>Altı bölümü de tamamladın!</Label>
          )}
        </Panel>
      ) : (
        <>
          <Board game={g} width={width} mark={mark} onTile={move} />
          {g.status === "lost" ? (
            <Panel>
              <Label size={22}>Tepsi doldu</Label>
              {!g.continued && (
                <Button
                  disabled={busy}
                  title={busy ? "Bekleniyor…" : offer}
                  action={watch}
                />
              )}
              <Button
                disabled={busy}
                title="Turu bitir ve menüye dön"
                light
                action={exit}
              />
            </Panel>
          ) : (
            <>
              <Label size={14}>
                {g.chain > 1
                  ? "Seri × " + g.chain
                  : g.tray.length === 6
                    ? "Son kutu! Bir üçlü tamamla."
                    : "Aynı üç nesne yan yana olmak zorunda değil."}
              </Label>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {["Geri al", "İpucu", "Karıştır", "Mıknatıs"].map((name, i) => (
                  <View key={name} style={{ flexBasis: "47%", flexGrow: 1 }}>
                    <Button
                      light
                      title={name + " · " + [0, 2, 3, 5][i]}
                      action={() => power(i)}
                      disabled={
                        i === 0 ? !g.past.length : i === 3 && !g.tray.length
                      }
                    />
                  </View>
                ))}
              </View>
            </>
          )}
        </>
      )}
      {g.status !== "lost" && (
        <Button
          title={g.status === "won" ? "Menüye dön" : "Kaydet ve menüye dön"}
          action={exit}
        />
      )}
    </>
  );
}
