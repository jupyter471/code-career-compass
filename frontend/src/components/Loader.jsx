import React from "react";
import { Center, VStack, Image, Text, Box } from "@chakra-ui/react";

/**
 * Loader - 로딩 상태에서 중앙에 GIF와 안내 문구를 보여주는 컴포넌트
 *
 * Props
 * - text?: string            // 이미지 아래에 표시할 문구 (기본: "로딩 중입니다...")
 * - gifSrc?: string          // 사용할 GIF 소스 경로 (기본: 프로젝트 자산 경로)
 * - fullscreen?: boolean     // 화면 전체 중앙 정렬 여부 (기본: true)
 * - height?: string | number // fullscreen=false일 때 컨테이너 세로 높이
 * - textProps?: object       // Text 컴포넌트에 전달할 추가 스타일 props
 */

import defaultGif from "../assets/compass-loader.gif";

export default function Loader({
  text = "로딩 중입니다...",
  gifSrc = defaultGif,
  fullscreen = true,
  height = "320px",
  textProps = {},
}) {
  return (
    <Center
      as={Box}
      w="100%"
      h={fullscreen ? "100vh" : height}
      px={4}
      role="status"
      aria-live="polite"
    >
      <VStack spacing={4}>
        <Image
          src={gifSrc}
          alt="로딩 중"
          boxSize={{ base: "130px", md: "160px" }}
          objectFit="contain"
          draggable={false}
        />
        <Text color="neutral.darkGray" fontSize={{ base: "xl", md: "xl" }} {...textProps}>
          {text}
        </Text>
      </VStack>
    </Center>
  );
}
