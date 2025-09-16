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
import NavBar from "../components/NavBar"; // 경로 맞게 수정

export default function Home() {
  return (
    <>
      {/* 홈에서는 화이트 네비 고정 */}
      <NavBar forceInverted />

      <Box
        as="section"
        h={{ base: "calc(100vh - 72px)", md: "calc(100vh - 72px)" }}
        bgImage="url('/assets/background.png')"   // 배경 이미지 경로
        bgSize="cover"
        bgPosition="center"
        position="relative"
        display="flex"
        alignItems="center"
        justifyContent="center"
        textAlign="center"
        px={4}
        color="white"
      >
        {/* 가독성 위해 살짝 그라디언트 오버레이 */}
        <Box
          position="absolute"
          inset={0}
          bgGradient="linear(to-b, rgba(0,0,0,0.35), rgba(0,0,0,0.55))"
        />

        <VStack spacing={6} maxW="980px" position="relative">
          <Heading
            as="h2"
            size="2xl"
            fontWeight="bold"
            lineHeight="1.1"
          >
            Find your own
          </Heading>

          <Heading
            as="h1"
            size="3xl"
            fontWeight="extrabold"
            lineHeight="1.05"
          >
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
