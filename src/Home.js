import React from "react";
import { View, Image, Pressable } from "react-native";
import { Button, Panel, Label, violet } from "./widgets";
import { levels } from "./engine";
export default function Home({ p, go, play, claim, today }) {
  return (
    <>
      <Image
        source={require("../assets/icon.png")}
        style={{
          width: 110,
          height: 110,
          borderRadius: 32,
          alignSelf: "center",
        }}
      />
      <Label color={violet} size={35}>
        Cozy Match
      </Label>
      <Label>Üçünü bul, tepsiyi boşalt!</Label>
      {p.active && (
        <Button
          title={"Devam et  ·  Bölüm " + p.active.level}
          action={() => go("play")}
        />
      )}
      <Panel>
        <Label size={20}>Bölümler</Label>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {levels.map(([k, z], i) => {
            const locked = i + 1 > p.open;
            return (
              <Pressable
                key={i}
                disabled={locked}
                accessibilityRole="button"
                onPress={() => play(i + 1)}
                style={{
                  width: "30%",
                  flexGrow: 1,
                  borderRadius: 16,
                  backgroundColor: locked ? "#F3EFF8" : "#D6F6E8",
                  padding: 10,
                  gap: 4,
                }}
              >
                <Label size={21}>{i + 1}</Label>
                <Label size={13}>
                  {locked ? "Kilitli" : k * z * 3 + " nesne"}
                </Label>
                <Label color="#8D5100">
                  {"★".repeat(p.best[i + 1] || 0) +
                    "☆".repeat(3 - (p.best[i + 1] || 0))}
                </Label>
              </Pressable>
            );
          })}
        </View>
        <Button
          title={
            p.lastDay === today
              ? "Günlük ödül alındı"
              : "Günlük ödül  ·  +15 altın ve 3 cana tamamla"
          }
          disabled={p.lastDay === today}
          light
          action={claim}
        />
      </Panel>
      <Button title="Skorlar ve sıralama" light action={() => go("scores")} />
      <Button
        title="Nasıl oynanır?  ·  Ayarlar"
        light
        action={() => go("settings")}
      />
    </>
  );
}
