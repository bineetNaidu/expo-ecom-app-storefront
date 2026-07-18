import React, { useEffect } from "react";
import { Dimensions, StyleSheet, BackHandler } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { View, Text, Pressable } from "@/tw";
import { Animated } from "@/tw/animated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const SHEET_HEIGHT = SCREEN_HEIGHT * 0.55; // 55% of screen height

interface BottomSheetProps {
  isVisible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const BottomSheet = ({
  isVisible,
  onClose,
  title,
  children,
}: BottomSheetProps) => {
  const insets = useSafeAreaInsets();
  const translationY = useSharedValue(SHEET_HEIGHT);
  const backdropOpacity = useSharedValue(0);

  // Animates sheet position and backdrop opacity
  const animateSheet = (open: boolean) => {
    "worklet";
    translationY.value = withSpring(open ? 0 : SHEET_HEIGHT, {
      damping: 18,
      stiffness: 120,
      mass: 0.8,
    });
    backdropOpacity.value = withTiming(open ? 0.6 : 0, {
      duration: 300,
    });
  };

  useEffect(() => {
    animateSheet(isVisible);
  }, [isVisible]);

  // Handle hardware back button on Android to dismiss sheet
  useEffect(() => {
    const onBackPress = () => {
      if (isVisible) {
        onClose();
        return true;
      }
      return false;
    };
    BackHandler.addEventListener("hardwareBackPress", onBackPress);
    return () => BackHandler.removeEventListener("hardwareBackPress", onBackPress);
  }, [isVisible, onClose]);

  // Dismiss helper
  const dismiss = () => {
    "worklet";
    animateSheet(false);
    runOnJS(onClose)();
  };

  // Pan gesture definition
  const panGesture = Gesture.Pan()
    .onChange((event) => {
      // Only allow dragging downwards (positive translationY)
      if (event.translationY > 0) {
        translationY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      // If dragged more than 120px or swiped fast, dismiss sheet
      if (event.translationY > 120 || event.velocityY > 600) {
        dismiss();
      } else {
        // Otherwise snap back to open position
        translationY.value = withSpring(0, {
          damping: 18,
          stiffness: 120,
        });
      }
    });

  // Animated styles
  const rSheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translationY.value }],
  }));

  const rBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  if (!isVisible && translationY.value === SHEET_HEIGHT) {
    return null;
  }

  return (
    <View style={StyleSheet.absoluteFillObject} className="z-50">
      {/* Backdrop overlay */}
      <Pressable
        style={StyleSheet.absoluteFillObject}
        onPress={() => dismiss()}
      >
        <Animated.View
          style={[StyleSheet.absoluteFillObject, rBackdropStyle]}
          className="bg-black"
        />
      </Pressable>

      {/* Bottom Sheet Modal Container */}
      <GestureDetector gesture={panGesture}>
        <Animated.View
          style={[
            styles.sheet,
            rSheetStyle,
            { paddingBottom: insets.bottom + 16 },
          ]}
          className="absolute bottom-0 w-full rounded-t-3xl bg-charcoal-light border-t border-gold/15"
        >
          {/* Drag Handle & Header */}
          <View className="items-center py-4">
            <View className="w-12 h-1 rounded-full bg-gold/30 mb-4" />
            {title && (
              <Text className="text-cream text-lg font-serif-bold tracking-widest uppercase mb-2">
                {title}
              </Text>
            )}
            <View className="w-16 h-[1px] bg-gold/20" />
          </View>

          {/* Modal Content */}
          <View className="px-6 flex-1">{children}</View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    height: SHEET_HEIGHT,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -6,
    },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 24,
  },
});
