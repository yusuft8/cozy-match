// Ana sürümde reklam yok. Ders simülasyonu onay ve vazgeçmeyi ayrı döndürür.
import { Alert } from "react-native";
export const offer = "Deneme • Son 3 hamleyi geri al";
export function reward() {
  return new Promise((resolve) =>
    Alert.alert(
      "Ödül deneyi",
      "Bu bir test penceresidir. Gerçek reklam gösterilmez.",
      [
        { text: "Vazgeç", onPress: () => resolve(false) },
        { text: "Ödülü onayla", onPress: () => resolve(true) },
      ],
    ),
  );
}
