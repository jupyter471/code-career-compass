import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Heading,
  Badge,
  IconButton,
  SimpleGrid,
  Button,
} from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../components/Card';

export default function TechDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isBookmarked, setIsBookmarked] = useState(false);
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
              name: 'Hibernate',
              description: '객체와 DB를 매칭해주는 ORM 프레임워크',
              category: 'Framework',
            },
            { name: 'Gradle', description: '빌드 & 의존성 관리 도구', category: 'Build Tool' },
          ],
        });
        setIsLoading(false);
      }, 1000);
    };

    fetchTechData();
  }, [id]);

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    // TODO: API 호출로 북마크 상태 저장
  };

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
        <Box>
          <HStack justify="space-between" align="flex-start">
            <VStack align="flex-start" spacing={4}>
              <HStack spacing={4} align="center">
                <Heading size="2xl" fontWeight="700" color="gray.800">
                  {techData.name}
                </Heading>
              </HStack>
              <Text fontSize="lg" color="gray.600" maxW="800px">
                {techData.description}
              </Text>
            </VStack>
            <Box
              as="button"
              onClick={handleBookmark}
              fontSize="2xl"
              color={isBookmarked ? 'primary.500' : 'gray.400'}
              _hover={{
                color: isBookmarked ? 'primary.600' : 'gray.500',
                bg: 'gray.100',
              }}
              transition="all 0.2s ease-in-out"
              cursor="pointer"
              p={2}
              borderRadius="md"
            >
              {isBookmarked ? '🔖' : '📖'}
            </Box>
          </HStack>
          <Box borderBottom="1px solid" borderColor="gray.200" mt={6} />
        </Box>

        {/* 메인 컨텐츠 영역 */}
        <VStack spacing={8} align="stretch">
          {/* 상단: 관심도 추이와 선배들의 발자취 */}
          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={8} minH="400px">
            {/* 좌측: 관심도 추이 */}
            <Card size="lg" height="100%">
              <VStack spacing={4} align="stretch" height="100%">
                <HStack spacing={2} align="center">
                  <Text fontSize="lg" fontWeight="600" color="gray.800">
                    📊
                  </Text>
                  <Heading size="md" fontWeight="600" color="gray.800">
                    관심도 추이
                  </Heading>
                </HStack>
                <Text fontSize="sm" color="gray.600" textAlign="start">
                  {techData.name} 관련 스택오버플로우 질문 수 (연도별)
                </Text>
                <Text fontSize="sm" color="gray.800" fontWeight="600" textAlign="end">
                  2025년 상반기 게시글 수: 3,256
                </Text>
                {/* TODO: 실제 차트 컴포넌트로 대체 */}
                <Box
                  bg="gray.50"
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
            <Box height="100%" p={12}>
              <VStack spacing={4} align="stretch" height="100%">
                <HStack spacing={2} align="center">
                  <Text fontSize="lg" fontWeight="600" color="gray.800">
                    🚀
                  </Text>
                  <Heading size="md" fontWeight="600" color="gray.800">
                    선배들의 발자취
                  </Heading>
                </HStack>
                <Text fontSize="sm" color="gray.600" textAlign="start" mb={2}>
                  {techData.name}와 함께 자주 사용되는 기술 스택
                </Text>

                <VStack spacing={4} align="stretch" flex="1">
                  {techData.relatedTechs.map((tech, index) => (
                    <Box
                      key={index}
                      bg="white"
                      border="1px solid"
                      borderColor="primary.300"
                      borderRadius="md"
                      p={4}
                      cursor="pointer"
                      _hover={{
                        borderColor: 'primary.500',
                        bg: 'primary.50',
                        transform: 'translateY(-2px)',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      }}
                      transition="all 0.2s ease-in-out"
                      onClick={() =>
                        navigate(`/stacks/${tech.name.toLowerCase().replace(/\s+/g, '-')}`)
                      }
                    >
                      <VStack spacing={2} align="stretch">
                        <HStack justify="space-between" align="flex-start">
                          <VStack align="center" spacing={2}>
                            <Text fontSize="xl" fontWeight="600" color="gray.800">
                              {tech.name}
                            </Text>
                          </VStack>
                        </HStack>
                      </VStack>
                    </Box>
                  ))}
                </VStack>
              </VStack>
            </Box>
          </SimpleGrid>

          {/* 하단: 인기 컨텐츠 */}
          <Card size="lg">
            <VStack spacing={4} align="stretch">
              <HStack spacing={2} align="center">
                <Text textAlign="start" fontSize="lg" fontWeight="600" color="gray.800">
                  🔥
                </Text>
                <Heading textAlign="start" size="md" fontWeight="600" color="gray.800">
                  인기 컨텐츠
                </Heading>
              </HStack>
              <Text textAlign="start" fontSize="sm" color="gray.600">
                {techData.name} 관련 스택오버플로우 인기 게시글
              </Text>

              <Box bg="white" border="1px solid" borderColor="gray.200" borderRadius="md" p={4}>
                <VStack spacing={4} align="stretch">
                  <Heading textalign="start" size="sm" fontWeight="600" color="gray.800">
                    {techData.popularContent.title}
                  </Heading>
                  <Text textAlign="start" fontSize="sm" color="gray.600">
                    {techData.popularContent.body}
                  </Text>
                  <Box
                    bg="gray.100"
                    p={3}
                    borderRadius="md"
                    fontFamily="mono"
                    fontSize="sm"
                    textAlign="left"
                  >
                    <pre>{techData.popularContent.code}</pre>
                  </Box>
                  <HStack justify="space-between" align="center">
                    <Text fontSize="sm" color="gray.500">
                      {techData.popularContent.date}
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      추천 {techData.popularContent.upvotes}
                    </Text>
                  </HStack>
                </VStack>
              </Box>

              {/* 채택된 답변 */}
              <Box bg="green.50" border="1px solid" borderColor="green.200" borderRadius="md" p={4}>
                <VStack spacing={3} align="stretch">
                  <Text textAlign="start" fontSize="sm" fontWeight="600" color="green.700">
                    채택된 답변
                  </Text>
                  <Text textAlign="start" fontSize="sm" color="gray.600">
                    {techData.popularContent.acceptedAnswer.body}
                  </Text>
                  {techData.popularContent.acceptedAnswer.code.map((codeBlock, index) => (
                    <Box
                      key={index}
                      bg="gray.100"
                      p={3}
                      borderRadius="md"
                      fontFamily="mono"
                      fontSize="sm"
                      textAlign="left"
                    >
                      <pre>{codeBlock}</pre>
                    </Box>
                  ))}
                  <HStack justify="space-between" align="center">
                    <Text fontSize="sm" color="gray.500">
                      {techData.popularContent.acceptedAnswer.date}
                    </Text>
                    <Text fontSize="sm" color="gray.600">
                      추천 {techData.popularContent.acceptedAnswer.upvotes}
                    </Text>
                  </HStack>
                </VStack>
              </Box>

              <Button
                mt={4}
                borderColor="primary.500"
                borderWidth="2px"
                variant="outline"
                colorPalette="primary"
                size="lg"
                alignSelf="center"
                bg="white"
                color="primary.500"
                _hover={{
                  bg: 'primary.50',
                  borderColor: 'primary.600',
                  color: 'primary.600',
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
