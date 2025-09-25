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

// ✅ 모션만 추가
import { motion, useReducedMotion } from "framer-motion";
const MotionVStack = motion(VStack);
const MotionBox = motion(Box);
const MotionHeading = motion(Heading);
const MotionText = motion(Text);

export default function Home() {
  const reduceMotion = useReducedMotion();

  // ✅ 모션 설정 (그대로 사용)
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { when: "beforeChildren", staggerChildren: 0.12 },
    },
  };
  const item = {
    hidden: { opacity: 0, y: -16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    },
  };

  return (
    <>
      {/* === 배경 레이어 (그대로 유지) === */}
      <Box
        aria-hidden
        position="absolute"
        inset={0}
        bgImage={`url(${homeBg})`}
        bgSize="cover"
        bgPosition="center"
        bgRepeat="no-repeat"
        zIndex={0}
      />
      <Box
        aria-hidden
        position="fixed"
        inset={0}
        bgGradient="linear(to-b, rgba(0,0,0,0.35), rgba(0,0,0,0.55))"
        zIndex={0}
      />

      {/* === 콘텐츠 (모션만 추가) === */}
      <Box
        as="section"
        position="relative"
        zIndex={1}
        minH={{ base: "calc(100vh - 120px)", md: "calc(100vh - 140px)" }}
        display="flex"
        alignItems="center"
        justifyContent="center"
        textAlign="center"
        px={4}
        color="white"
        overflow="hidden"
      >
        <MotionVStack
          spacing={10}
          maxW="980px"
          variants={container}
          initial={reduceMotion ? undefined : "hidden"}
          animate={reduceMotion ? undefined : "show"}
        >
          <MotionHeading
            variants={item}
            as="h2"
            size="6xl"
            fontWeight="bold"
            lineHeight="1.1"
          >
            Find your own
          </MotionHeading>

          <MotionHeading
            variants={item}
            as="h1"
            fontSize={{ base: "12vw", md: "8vw", lg: "6vw" }}
            fontWeight="extrabold"
            lineHeight="1.05"
            mb={10}
          >
            Code Career Compass
          </MotionHeading>

          <MotionText variants={item} fontSize={{ base: "md", md: "xl" }} opacity={0.95} mb={4}>
            요즘 가장 핫한 IT 트렌드를 확인하고<br />
            취업을 위한 기술 스택을 학습하세요
          </MotionText>

          <MotionBox variants={item}>
            <HStack spacing={4} pt={2} justify="center">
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
          </MotionBox>
        </MotionVStack>
      </Box>
    </>
  );
}
