import React, { lazy, Suspense } from "react";
import { ActivityIndicator } from "react-native";
import { View } from "@/tw";

const HomeScreenBody = lazy(() =>
  import("@/screens/home").then((m) => ({ default: m.HomeScreenBody }))
);

export default function HomeRoute() {
  return (
    <Suspense
      fallback={
        <View className="flex-1 bg-charcoal items-center justify-center">
          <ActivityIndicator size="large" color="#C5A572" />
        </View>
      }
    >
      <HomeScreenBody />
    </Suspense>
  );
}
