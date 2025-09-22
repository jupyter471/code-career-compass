import React, { useState, useEffect } from 'react';
import { Box, VStack, HStack, Text, Heading, SimpleGrid, Button } from '@chakra-ui/react';
import { useParams } from 'react-router-dom';
import Card from '../components/Card';

export default function TechDetail() {
  const { id } = useParams();
  const [techData, setTechData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // 임시 데이터 (API 연동 후 제거)
  useEffect(() => {
    const fetchTechData = async () => {
      setIsLoading(true);
      // TODO: 실제 API 호출로 대체
      // const response = await api.getTechDetail(id);
      // setTechData(response.data);

      // 임시 데이터
      setTimeout(() => {
        setTechData({
          id: id,
          name: id.charAt(0).toUpperCase() + id.slice(1),
          description: `${id.charAt(0).toUpperCase() + id.slice(1)}`,
          interestTrend: [
            { year: 2018, questions: 45000 },
            { year: 2019, questions: 52000 },
            { year: 2020, questions: 48000 },
            { year: 2021, questions: 55000 },
            { year: 2022, questions: 60000 },
            { year: 2023, questions: 58000 },
          ],
          popularContent: {
            title: 'How do I read / convert an InputStream into a String in Java?',
            body: 'If you have a java.io.InputStream object, how should you process that object and produce a String? Suppose I have an InputStream that contains text data, and I want to convert it to a String, so for example I can write that to a log file. What is the easiest way to take the InputStream and convert it to a String?',
            code: 'public String convertStreamToString(InputStream is) {\n  //???\n}',
            upvotes: 4768,
            comments: 67,
            author: 'Johnny Maelstrom',
            date: 'Nov 21. 2008',
            acceptedAnswer: {
              body: 'Using Apache Commons IOUtils to copy the InputStream into a StringWriter...',
              code: [
                'StringWriter writer = new StringWriter();\nIOUtils.copy(inputStream, writer, encoding);\nString theString = writer.toString();',
                "// NB: does not close inputStream, you'll have to use try-with-resources for that\nString theString = IOUtils.toString(inputStream, encoding);",
              ],
              upvotes: 2762,
              author: 'Harry Lime',
              date: 'Nov 21. 2008',
            },
          },
          relatedTechs: [
            {
              name: 'Spring Boot',
              description: 'Java 애플리케이션 프레임워크',
              category: 'Framework',
            },
            {
              name: 'JPA',
              description: '객체와 DB를 매칭해주는 ORM 프레임워크',
              category: 'Framework',
            },
            { name: 'Docker', description: '빌드 & 의존성 관리 도구', category: 'Build Tool' },
          ],
        });
        setIsLoading(false);
      }, 1000);
    };

    fetchTechData();
  }, [id]);

  if (isLoading) {
    return (
      <Box p={8} maxW="1200px" mx="auto" minH="100vh">
        <Text>로딩 중...</Text>
      </Box>
    );
  }

  if (!techData) {
    return (
      <Box p={8} maxW="1200px" mx="auto" minH="100vh">
        <Text>기술 스택을 찾을 수 없습니다.</Text>
      </Box>
    );
  }

  return (
    <Box p={8} maxW="1200px" mx="auto" minH="100vh">
      <VStack spacing={8} align="stretch">
        {/* 헤더 섹션 */}
        <Box textAlign="center">
          <Heading
            size="3xl"
            fontWeight="700"
            color="gray.800"
            borderBottom="1px solid"
            borderColor="gray.200"
            pb={4}
            mb={8}
          >
            {techData.name}
          </Heading>
        </Box>

        {/* 메인 컨텐츠 영역 */}
        <VStack spacing={8} align="stretch">
          {/* 상단: 관심도 추이와 선배들의 발자취 */}
          <HStack spacing={8} align="stretch" minH="400px">
            {/* 좌측: 관심도 추이 */}
            <Card
              bg="#FEFEFE"
              size="lg"
              height="100%"
              flex="2"
              shadow="0 4px 16px rgba(0, 0, 0, 0.15)"
            >
              <VStack spacing={4} align="stretch" height="100%">
                <HStack spacing={2} align="center">
                  <Text fontSize="2xl" fontWeight="600" color="red.500">
                    ↗
                  </Text>
                  <Heading size="2xl" fontWeight="600" color="gray.800">
                    관심도 추이
                  </Heading>
                </HStack>
                <Text fontSize="lg" color="gray.600" textAlign="start">
                  {techData.name} 관련 스택오버플로우 게시글 수(연도별)
                </Text>
                <Text fontSize="lg" color="gray.800" fontWeight="600" textAlign="end">
                  2025년 상반기 게시글 수: 3,256
                </Text>
                {/* TODO: 실제 차트 컴포넌트로 대체 */}
                <Box
                  bg="#FEFEFE"
                  p={6}
                  borderRadius="md"
                  flex="1"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Text color="gray.500">
                    차트 영역 (Chart.js 또는 다른 차트 라이브러리 사용 예정)
                  </Text>
                </Box>
              </VStack>
            </Card>

            {/* 우측: 선배들의 발자취 */}
            <Card
              bg="#FEFEFE"
              variant="unstyled"
              size="lg"
              height="100%"
              flex="1"
              shadow="0 4px 16px rgba(0, 0, 0, 0.15)"
            >
              <VStack spacing={4} align="stretch" height="100%">
                <HStack spacing={2} align="center">
                  <Text fontSize="2xl" fontWeight="600" color="red.500">
                    🚀
                  </Text>
                  <Heading size="2xl" fontWeight="600" color="gray.800">
                    선배들의 발자취
                  </Heading>
                </HStack>
                <Text fontSize="lg" color="gray.600" textAlign="start">
                  {techData.name}와 함께 자주 사용되는 기술 스택
                </Text>

                {/* 막대 그래프 형태로 표시 */}
                <Box
                  flex="1"
                  display="flex"
                  alignItems="flex-end"
                  justifyContent="center"
                  height="300px"
                >
                  <HStack spacing={8} align="flex-end" height="100%">
                    {techData.relatedTechs.map((tech, index) => {
                      const heights = [150, 200, 250]; // 높이 차이 (Spring Boot, JPA, Docker 순) - 높이 증가
                      const colors = ['purple.200', 'purple.400', 'purple.600']; // 색상
                      const height = heights[index] || 150;
                      const color = colors[index] || 'purple.200';

                      return (
                        <VStack key={index} spacing={4} align="center" height="300%">
                          {/* 막대 그래프 (내부에 순위와 기술명 포함) */}
                          <Box
                            position="relative"
                            width="120px"
                            height={`${height}px`}
                            bg={color}
                            borderRadius="md"
                            _hover={{ opacity: 0.8 }}
                            transition="all 0.2s ease-in-out"
                          >
                            {/* 막대 내부 콘텐츠 */}
                            <VStack
                              spacing={2}
                              align="center"
                              justify="center"
                              height="100%"
                              position="relative"
                            >
                              {/* 순위 번호 */}
                              <Box
                                width="40px"
                                height="40px"
                                bg="white"
                                borderRadius="full"
                                display="flex"
                                alignItems="center"
                                justifyContent="center"
                                border="1px solid"
                                borderColor="gray.300"
                                position="absolute"
                                top="20px"
                              >
                                <Text fontSize="1.5xl" fontWeight="600" color="primary.9">
                                  {index + 1}
                                </Text>
                              </Box>

                              {/* 기술명 */}
                              <Text
                                fontSize="xl"
                                fontWeight="600"
                                color="white"
                                textAlign="center"
                                position="absolute"
                                bottom="30px"
                                textShadow="0 1px 2px rgba(0,0,0,0.5)"
                              >
                                {tech.name}
                              </Text>
                            </VStack>
                          </Box>
                        </VStack>
                      );
                    })}
                  </HStack>
                </Box>
              </VStack>
            </Card>
          </HStack>

          {/* 하단: 인기 컨텐츠 */}
          <Card bg="#FEFEFE" size="lg" shadow="0 4px 16px rgba(0, 0, 0, 0.15)">
            <VStack spacing={6} align="stretch">
              <HStack spacing={2} align="center">
                <Text textAlign="start" fontSize="lg" fontWeight="600" color="red.500">
                  🔥
                </Text>
                <Heading textAlign="start" size="2xl" fontWeight="600" color="gray.800">
                  인기 컨텐츠
                </Heading>
              </HStack>
              <Text textAlign="start" fontSize="lg" color="gray.600">
                {techData.name} 관련 스택오버플로우 인기 게시글
              </Text>

              {/* 인기 게시글과 채택된 답변을 세로로 배치 */}
              <VStack spacing={12} align="stretch">
                {/* 인기 게시글 */}
                <Box bg="#FEFEFE" border="1px solid" borderColor="gray.200" borderRadius="md" p={4}>
                  <VStack spacing={5} align="stretch">
                    <Heading size="xl" fontWeight="600" color="gray.800" textAlign="start">
                      {techData.popularContent.title}
                    </Heading>
                    <Text fontSize="lg" color="gray.600" textAlign="start" spacing={2}>
                      {techData.popularContent.body}
                    </Text>
                    <Box
                      bg="gray.200"
                      color="black"
                      p={3}
                      borderRadius="md"
                      fontFamily="mono"
                      fontSize="md"
                      textAlign="left"
                    >
                      <pre>{techData.popularContent.code}</pre>
                    </Box>
                    <Box borderTop="1px solid" borderColor="gray.200" pt={3}>
                      <HStack justify="space-between" align="center">
                        <Text fontSize="sm" color="gray.500">
                          {techData.popularContent.date}
                        </Text>
                        <Text fontSize="sm" color="gray.600">
                          추천 {techData.popularContent.upvotes}
                        </Text>
                      </HStack>
                    </Box>
                  </VStack>
                </Box>

                {/* 채택된 답변 */}
                <Box
                  bg="rgba(163, 165, 193, 0.12)"
                  border="1px solid"
                  borderColor="gray.200"
                  borderRadius="md"
                  p={4}
                >
                  <VStack spacing={4} align="stretch">
                    <HStack spacing={2} align="center">
                      <Text fontSize="xl" fontWeight="600" color="gray.800">
                        채택된 답변
                      </Text>
                    </HStack>
                    <Text fontSize="lg" color="gray.600" textAlign="start">
                      {techData.popularContent.acceptedAnswer.body}
                    </Text>
                    {techData.popularContent.acceptedAnswer.code.map((codeBlock, index) => (
                      <Box
                        key={index}
                        bg="gray.200"
                        color="bla"
                        p={3}
                        borderRadius="md"
                        fontFamily="mono"
                        fontSize="md"
                        textAlign="left"
                      >
                        <pre>{codeBlock}</pre>
                      </Box>
                    ))}
                    <Box borderTop="1px solid" borderColor="gray.200" pt={3}>
                      <HStack justify="space-between" align="center">
                        <Text fontSize="sm" color="gray.500">
                          {techData.popularContent.acceptedAnswer.date}
                        </Text>
                        <Text fontSize="sm" color="gray.600">
                          추천 {techData.popularContent.acceptedAnswer.upvotes}
                        </Text>
                      </HStack>
                    </Box>
                  </VStack>
                </Box>
              </VStack>

              <Button
                mt={3}
                variant="outline"
                size="lg"
                alignSelf="center"
                borderColor="primary.9"
                bg="white"
                color="primary.9"
                _hover={{
                  bg: 'primary.9',
                  color: 'white',
                }}
                onClick={() =>
                  window.open(
                    `https://stackoverflow.com/questions/tagged/${techData.name.toLowerCase()}`,
                    '_blank',
                  )
                }
              >
                태그 관련 글 더 보기 ↗
              </Button>
            </VStack>
          </Card>
        </VStack>
      </VStack>
    </Box>
  );
}
