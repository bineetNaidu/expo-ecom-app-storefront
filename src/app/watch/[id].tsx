import React, { lazy, Suspense } from "react";
import { ActivityIndicator } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { View } from "@/tw";

const WatchDetailBody = lazy(() =>
  import("@/screens/watch-detail").then((m) => ({
    default: m.WatchDetailBody,
  }))
);

export default function WatchRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <Suspense
      fallback={
        <View className="flex-1 bg-charcoal items-center justify-center">
          <ActivityIndicator size="large" color="#C5A572" />
        </View>
      }
    >
      <WatchDetailBody id={id || ""} />
    </Suspense>
  );
}
