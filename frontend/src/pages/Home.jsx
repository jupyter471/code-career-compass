// Home.jsx
import React from "react";
import {
  Box,
  Button,
  Heading,
  Text,
  HStack,
  VStack,
} from "@chakra-ui/react";
import { Link as RouterLink } from "react-router-dom";
import homeBg from "../assets/background.png";

export default function Home() {
  return (
    <>
      {/* === 배경 레이어: 네비바 뒤까지 전체 화면 덮기 === */}
      <Box
        aria-hidden
        position="fixed"
        inset={0}
        bgImage={`url(${homeBg})`}
        bgSize="cover"
        bgPosition="center"
        bgRepeat="no-repeat"
        zIndex={0}
      />
      {/* 가독성을 위한 어두운 오버레이 */}
      <Box
        aria-hidden
        position="fixed"
        inset={0}
        bgGradient="linear(to-b, rgba(0,0,0,0.35), rgba(0,0,0,0.55))"
        zIndex={0}
      />

      {/* === 콘텐츠: 항상 화면 정중앙 === */}
      <Box
        as="section"
        position="relative"
        zIndex={1}                 // 배경 위에
        minH="100vh"               // 세로 공백 없이 한 화면 꽉 채움
        display="flex"
        alignItems="center"        // 세로 중앙
        justifyContent="center"    // 가로 중앙
        textAlign="center"
        px={4}
        color="white"
      >
        <VStack spacing={6} maxW="980px">
          <Heading as="h2" size="2xl" fontWeight="bold" lineHeight="1.1">
            Find your own
          </Heading>
          <Heading as="h1" size="3xl" fontWeight="extrabold" lineHeight="1.05">
            Code Career Compass
          </Heading>
          <Text fontSize={{ base: "md", md: "xl" }} opacity={0.95}>
            요즘 가장 IT 트렌드를 확인하고<br />
            취업을 위한 기술 스택을 학습하세요
          </Text>

          <HStack spacing={4} pt={2}>
            <Button
              as={RouterLink}
              to="/trend"
              size="lg"
              bg="accent.9"
              _hover={{ bg: "accent.10" }}
            >
              트렌드 확인하기
            </Button>
            <Button
              as={RouterLink}
              to="/board"
              size="lg"
              bg="primary.9"
              _hover={{ bg: "primary.10" }}
            >
              내 기술 보드 형성하기
            </Button>
          </HStack>
        </VStack>
      </Box>
    </>
  );
}
