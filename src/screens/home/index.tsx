import React, { useEffect, useState, useRef } from "react";
import {
  Dimensions,
  ActivityIndicator,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Link,
  useCSSVariable,
} from "@/tw";
import { Animated } from "@/tw/animated";
import { Image } from "@/tw/image";
import { Watch } from "@/types/watch";
import { getApiUrl } from "@/utils/api";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const HERO_WIDTH = SCREEN_WIDTH * 0.82;
const HERO_SPACING = (SCREEN_WIDTH - HERO_WIDTH) / 2;

export const HomeScreenBody = () => {
  const insets = useSafeAreaInsets();
  const [watches, setWatches] = useState<Watch[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Parallax Scroll Offset
  const scrollX = useSharedValue(0);

  // Fetch watch data
  useEffect(() => {
    fetch(getApiUrl("/api/watches"))
      .then((res) => res.json())
      .then((data) => {
        setWatches(data);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Error loading watch products", err);
        setIsLoading(false);
      });
  }, []);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollX.value = event.nativeEvent.contentOffset.x;
  };

  if (isLoading) {
    return (
      <View className="flex-1 bg-charcoal items-center justify-center">
        <ActivityIndicator size="large" color="#C5A572" />
        <Text className="text-gold font-serif mt-4 tracking-widest uppercase">
          Loading Collection
        </Text>
      </View>
    );
  }

  // Hero feature watches (first 3)
  const heroWatches = watches.slice(0, 3);
  // Catalog catalog watches (remaining)
  const catalogWatches = watches.slice(3);

  return (
    <ScrollView
      className="flex-1 bg-charcoal"
      contentContainerStyle={{
        paddingTop: insets.top + 20,
        paddingBottom: insets.bottom + 40,
      }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header Brand Block */}
      <View className="px-6 mb-8 items-center">
        <Text className="text-cream text-3xl font-serif-bold tracking-[0.25em] uppercase">
          WatchX
        </Text>
        <Text className="text-gold text-xs font-serif tracking-[0.4em] uppercase mt-2">
          Haute Horlogerie
        </Text>
        <View className="w-12 h-[1px] bg-gold/30 mt-4" />
      </View>

      {/* Parallax Hero Slider */}
      <View className="mb-10">
        <Text className="text-gold/60 text-xs font-serif tracking-[0.25em] uppercase px-6 mb-4">
          Featured Pieces
        </Text>

        <FlatList
          data={heroWatches}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={HERO_WIDTH + 16}
          decelerationRate="fast"
          contentContainerStyle={{
            paddingHorizontal: HERO_SPACING,
          }}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          renderItem={({ item, index }) => {
            return (
              <HeroCard
                watch={item}
                index={index}
                scrollX={scrollX}
              />
            );
          }}
        />
      </View>

      {/* Catalog Grid */}
      <View className="px-6">
        <View className="flex-row justify-between items-end mb-6 border-b border-gold/10 pb-3">
          <Text className="text-gold/60 text-xs font-serif tracking-[0.25em] uppercase">
            Curated Catalog
          </Text>
          <Text className="text-cream/50 text-xs tracking-wider">
            {watches.length} Models
          </Text>
        </View>

        <View className="flex-row flex-wrap justify-between">
          {catalogWatches.map((item) => (
            <CatalogCard key={item.id} watch={item} />
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

// Hero Card with Parallax styling
interface HeroCardProps {
  watch: Watch;
  index: number;
  scrollX: Animated.SharedValue<number>;
}

const HeroCard = ({ watch, index, scrollX }: HeroCardProps) => {
  const rCardStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * (HERO_WIDTH + 16),
      index * (HERO_WIDTH + 16),
      (index + 1) * (HERO_WIDTH + 16),
    ];

    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.93, 1.0, 0.93],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ scale }],
    };
  });

  const rImageStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * (HERO_WIDTH + 16),
      index * (HERO_WIDTH + 16),
      (index + 1) * (HERO_WIDTH + 16),
    ];

    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [-40, 0, 40],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateX }],
    };
  });

  return (
    <Link href={`/watch/${watch.id}`} asChild>
      <Pressable className="mr-4 overflow-hidden rounded-2xl bg-charcoal-light border border-gold/15">
        <Animated.View
          style={[{ width: HERO_WIDTH, height: 380 }, rCardStyle]}
          className="relative overflow-hidden"
        >
          {/* Parallax Image */}
          <Animated.View style={[{ width: "120%", height: "100%", left: "-10%" }, rImageStyle]}>
            <Image
              source={watch.imageUrl}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
              sharedTransitionTag={`watch-image-${watch.id}`}
            />
          </Animated.View>

          {/* Shadow Overlay */}
          <View className="absolute inset-0 bg-gradient-to-t from-charcoal/95 via-charcoal/20 to-transparent" />

          {/* Watch Info Card Overlay */}
          <View className="absolute bottom-0 left-0 right-0 p-6">
            <Text className="text-gold text-xs font-serif tracking-[0.2em] uppercase mb-1">
              {watch.brand}
            </Text>
            <Text className="text-cream text-2xl font-serif-bold tracking-wide mb-2 leading-tight">
              {watch.name}
            </Text>
            <Text className="text-gold-dark text-base tracking-widest">
              ${watch.price.toLocaleString()}
            </Text>
          </View>
        </Animated.View>
      </Pressable>
    </Link>
  );
};

// Catalog Grid Card
const CatalogCard = ({ watch }: { watch: Watch }) => {
  return (
    <Link href={`/watch/${watch.id}`} asChild>
      <Pressable className="w-[47%] mb-6">
        <View className="aspect-[4/5] rounded-xl overflow-hidden bg-charcoal-light border border-gold/10 relative mb-3">
          <Image
            source={watch.imageUrl}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            sharedTransitionTag={`watch-image-${watch.id}`}
          />
          {/* Premium subtle tint overlay */}
          <View className="absolute inset-0 bg-black/5" />
        </View>

        <View className="px-1">
          <Text className="text-gold/70 text-[9px] font-serif tracking-widest uppercase mb-1">
            {watch.brand}
          </Text>
          <Text className="text-cream text-sm font-serif tracking-wide truncate mb-1">
            {watch.name}
          </Text>
          <Text className="text-gold-dark text-xs tracking-widest">
            ${watch.price.toLocaleString()}
          </Text>
        </View>
      </Pressable>
    </Link>
  );
};
