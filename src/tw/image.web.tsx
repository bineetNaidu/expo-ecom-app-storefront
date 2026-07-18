import { useCssElement } from "react-native-css";
import { Image as RNImage, StyleSheet } from "react-native";
import React from "react";

function WebImage(props: React.ComponentProps<typeof RNImage> & { source: any }) {
  const { source, ...rest } = props;
  const resolvedSource = typeof source === "string" ? { uri: source } : source;
  
  // Clean custom properties that are native-only to avoid warnings on web/SSR
  // @ts-expect-error: Remove native-only transition tags
  const { sharedTransitionTag, ...cleanProps } = rest;

  return <RNImage source={resolvedSource} {...cleanProps} />;
}

export const Image = (
  props: React.ComponentProps<typeof WebImage> & { className?: string }
) => {
  return useCssElement(WebImage, props, { className: "style" });
};

Image.displayName = "CSS(WebImage)";
