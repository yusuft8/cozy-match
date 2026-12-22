import React from "react";
import { Image, View } from "react-native";
export default function Item({ id, size = 60 }) {
  const col = id % 3,
    row = Math.floor(id / 3);
  return (
    <View style={{ width: size, height: size, overflow: "hidden" }}>
      <Image
        fadeDuration={0}
        source={require("../assets/items.png")}
        resizeMode="stretch"
        style={{
          position: "absolute",
          width: 3 * size,
          height: 3 * size,
          left: -col * size,
          top: -row * size,
        }}
      />
    </View>
  );
}
