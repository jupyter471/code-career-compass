// src/pages/Home.jsx
import React from "react";
import { Box, Container, Heading, Text, VStack, Button } from "@chakra-ui/react";

export default function Home() {
  return (
    <Box>
      {/* Hero 영역: 화면 꽉 채우기 */}
      <Box as="section" minH="100vh" display="flex" alignItems="center">
        <Container maxW="container.lg">
          <Heading size="2xl" mb={4}>홈 화면</Heading>
          <Text fontSize="lg" color="gray.600">
            아래로 스크롤해보세요. NavBar 배경이 투명 → 하얀색으로 바뀝니다.
          </Text>
          <Button mt={6} colorPalette="primary">CTA 예시</Button>
        </Container>
      </Box>

      {/* 더미 콘텐츠: 스크롤 길게 */}
      <Box as="section" py={16} bg="whiteAlpha.700">
        <Container maxW="container.lg">
          <VStack spacing={8} align="stretch">
            {Array.from({ length: 8 }).map((_, i) => (
              <Box key={i} p={6} borderWidth="1px" borderRadius="lg" bg="white">
                <Heading size="md" mb={2}>섹션 {i + 1}</Heading>
                <Text color="gray.600">
                  Lorem ipsum dolor sit amet, consectetur adipisicing elit. Deleniti, minima.
                  스크롤용 더미 텍스트입니다.
                </Text>
              </Box>
            ))}
          </VStack>
        </Container>
      </Box>

      {/* 바닥 영역 */}
      <Box as="footer" py={20} bg="white">
        <Container maxW="container.lg">
          <Text color="gray.500">푸터 영역</Text>
        </Container>
      </Box>
    </Box>
  );
}
