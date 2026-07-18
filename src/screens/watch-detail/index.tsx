import React, { useEffect, useState } from "react";
import { ActivityIndicator, Dimensions, ScrollView as RNScrollView } from "react-native";
import { useRouter } from "expo-router";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  TouchableHighlight,
} from "@/tw";
import { Image } from "@/tw/image";
import { Watch } from "@/types/watch";
import { getApiUrl } from "@/utils/api";
import { BottomSheet } from "@/components/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export const WatchDetailBody = ({ id }: { id: string }) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [watch, setWatch] = useState<Watch | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isPurchaseSheetVisible, setIsPurchaseSheetVisible] = useState(false);

  useEffect(() => {
    fetch(getApiUrl(`/api/watch/${id}`))
      .then((res) => res.json())
      .then((data) => {
        setWatch(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error loading watch details", err);
        setIsLoading(false);
      });
  }, [id]);

  if (isLoading) {
    return (
      <View className="flex-1 bg-charcoal items-center justify-center">
        <ActivityIndicator size="large" color="#C5A572" />
      </View>
    );
  }

  if (!watch) {
    return (
      <View className="flex-1 bg-charcoal items-center justify-center px-6">
        <Text className="text-cream text-lg font-serif mb-4">
          The selected timepiece could not be loaded.
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="border border-gold px-6 py-3 rounded-full"
        >
          <Text className="text-gold tracking-widest uppercase text-xs">
            Return to Collection
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-charcoal">
      <ScrollView
        className="flex-1"
        contentContainerStyle={{
          paddingBottom: insets.bottom + 120,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Interactive Image Container */}
        <View style={{ height: SCREEN_HEIGHT * 0.52 }} className="relative bg-charcoal-light border-b border-gold/15">
          <Image
            source={watch.imageUrl}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            sharedTransitionTag={`watch-image-${watch.id}`}
          />
          {/* Subtle vignette shade */}
          <View className="absolute inset-0 bg-gradient-to-t from-charcoal/40 to-transparent" />

          {/* Floating Back Button */}
          <Pressable
            onPress={() => router.back()}
            style={{ top: insets.top + 12 }}
            className="absolute left-6 w-10 h-10 rounded-full bg-charcoal/70 border border-gold/25 items-center justify-center active:bg-charcoal"
          >
            <Text className="text-gold text-lg font-bold">←</Text>
          </Pressable>
        </View>

        {/* Watch Information */}
        <View className="px-6 pt-8">
          <Text className="text-gold text-xs font-serif tracking-[0.3em] uppercase mb-2">
            {watch.brand}
          </Text>
          <Text className="text-cream text-3xl font-serif-bold tracking-wide mb-3 leading-tight">
            {watch.name}
          </Text>
          <Text className="text-gold-dark text-xl font-serif tracking-widest mb-6">
            ${watch.price.toLocaleString()}
          </Text>
          <Text className="text-cream/70 text-sm leading-relaxed mb-10 font-sans">
            {watch.description}
          </Text>

          {/* Luxury Specifications Grid */}
          <View className="border-t border-gold/15 pt-8">
            <Text className="text-gold text-xs font-serif tracking-[0.25em] uppercase mb-6">
              Specifications
            </Text>

            <SpecRow label="Case" value={watch.specs.case} />
            <SpecRow label="Movement" value={watch.specs.movement} />
            <SpecRow label="Dial" value={watch.specs.dial} />
            <SpecRow label="Water Resistance" value={watch.specs.waterResistance} />
          </View>
        </View>
      </ScrollView>

      {/* Floating Bottom Purchase Bar */}
      <View
        style={{ paddingBottom: insets.bottom + 16 }}
        className="absolute bottom-0 left-0 right-0 px-6 pt-4 bg-charcoal/95 border-t border-gold/15"
      >
        <TouchableHighlight
          onPress={() => setIsPurchaseSheetVisible(true)}
          className="w-full bg-gold rounded-full py-4 items-center justify-center shadow-lg"
          style={{ style: { underlayColor: "#A48453" } }}
        >
          <Text className="text-charcoal text-sm font-serif-bold tracking-[0.2em] uppercase">
            Acquire Timepiece
          </Text>
        </TouchableHighlight>
      </View>

      {/* Purchase Overlay Bottom Sheet */}
      <BottomSheet
        isVisible={isPurchaseSheetVisible}
        onClose={() => setIsPurchaseSheetVisible(false)}
        title="Acquisition Completed"
      >
        <View className="items-center justify-center flex-1 py-4">
          <Text className="text-gold text-3xl mb-4">✦</Text>
          <Text className="text-cream text-base font-serif tracking-wider text-center mb-6 px-4">
            An advisor from {watch.brand} will contact you shortly to coordinate your private viewing and collection delivery.
          </Text>
          <Text className="text-gold-dark text-xs tracking-[0.2em] uppercase border-t border-gold/10 pt-4 w-full text-center">
            Reference: #WX-{watch.id}{Math.floor(1000 + Math.random() * 9000)}
          </Text>
        </View>
      </BottomSheet>
    </View>
  );
};

// Specification row helper component
const SpecRow = ({ label, value }: { label: string; value: string }) => {
  return (
    <View className="flex-row justify-between py-4 border-b border-gold/5">
      <Text className="text-cream/50 text-xs font-serif tracking-wider w-[35%]">
        {label}
      </Text>
      <Text className="text-cream/95 text-xs text-right w-[60%] leading-relaxed">
        {value}
      </Text>
    </View>
  );
};
