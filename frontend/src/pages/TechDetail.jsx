import React, { useState, useEffect, useCallback } from 'react';
import { Box, VStack, HStack, Text, Heading, SimpleGrid, Button } from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import axios from '../api/axios';

export default function TechDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [techData, setTechData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // API 호출 함수
  const fetchTechData = useCallback(async () => {
    try {
      setIsLoading(true);

      // 인증 토큰 확인
      const token = localStorage.getItem('accessToken');
      if (!token) {
        console.log('인증 토큰이 없습니다. 로그인 페이지로 이동합니다.');
        navigate('/signin');
        return;
      }

      // 먼저 사용 가능한 태그 목록을 가져옴
      const tagsResponse = await axios.get('/dashboards/my');
      const tags = tagsResponse.data.tags || [];

      console.log('사용 가능한 태그 목록:', tags);
      console.log('찾고 있는 태그 ID:', id);

      // URL의 id와 일치하는 태그를 찾아서 tagId를 가져옴
      const matchingTag = tags.find((tag) => tag.tagName.toLowerCase() === id.toLowerCase());

      console.log('매칭된 태그:', matchingTag);

      if (!matchingTag) {
        console.error('해당 태그를 찾을 수 없습니다:', id);
        console.log(
          '사용 가능한 태그들:',
          tags.map((tag) => tag.tagName),
        );
        setTechData({
          id: id,
          name: id.charAt(0).toUpperCase() + id.slice(1),
          description: `${id.charAt(0).toUpperCase() + id.slice(1)}`,
          interestTrends: [],
          trace: [],
          popularPost: null,
          popularAnswer: null,
        });
        return;
      }

      const response = await axios.get(`/dashboards/${matchingTag.tagId}`);
      const apiData = response.data;

      // API 응답 데이터를 컴포넌트에서 사용하는 형태로 변환
      setTechData({
        id: id,
        name: id.charAt(0).toUpperCase() + id.slice(1),
        description: `${id.charAt(0).toUpperCase() + id.slice(1)}`,
        interestTrends: apiData.interestTrends || [],
        trace: apiData.trace || [],
        popularPost: apiData.popularPost || null,
        popularAnswer: apiData.popularAnswer || null,
      });
    } catch (error) {
      console.error('기술 스택 데이터를 가져오는데 실패했습니다:', error);

      // 401 Unauthorized 에러인 경우 로그인 페이지로 이동
      if (error.response?.status === 401) {
        console.log('인증이 만료되었습니다. 로그인 페이지로 이동합니다.');
        localStorage.removeItem('accessToken');
        navigate('/signin');
        return;
      }

      // 에러 발생 시 기본 데이터 설정
      setTechData({
        id: id,
        name: id.charAt(0).toUpperCase() + id.slice(1),
        description: `${id.charAt(0).toUpperCase() + id.slice(1)}`,
        interestTrends: [],
        trace: [],
        popularPost: null,
        popularAnswer: null,
      });
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    fetchTechData();
  }, [fetchTechData]);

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
                  2025년 상반기 게시글 수:{' '}
                  {techData.interestTrends.length > 0
                    ? techData.interestTrends[techData.interestTrends.length - 1].rate
                    : 0}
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
                    {techData.trace.map((tech, index) => {
                      const heights = [150, 200, 250]; // 높이 차이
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
                                {tech}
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
                {techData.popularPost && (
                  <Box
                    bg="#FEFEFE"
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="md"
                    p={4}
                  >
                    <VStack spacing={5} align="stretch">
                      <Heading size="xl" fontWeight="600" color="gray.800" textAlign="start">
                        {techData.popularPost.title}
                      </Heading>
                      <Text fontSize="lg" color="gray.600" textAlign="start" spacing={2}>
                        {techData.popularPost.body}
                      </Text>
                      <Box borderTop="1px solid" borderColor="gray.200" pt={3}>
                        <HStack justify="space-between" align="center">
                          <Text fontSize="sm" color="gray.500">
                            {new Date(techData.popularPost.createdDate).toLocaleDateString()}
                          </Text>
                          <Text fontSize="sm" color="gray.600">
                            추천 {techData.popularPost.score}
                          </Text>
                        </HStack>
                      </Box>
                    </VStack>
                  </Box>
                )}

                {/* 채택된 답변 */}
                {techData.popularAnswer && (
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
                        {techData.popularAnswer.body}
                      </Text>
                      <Box borderTop="1px solid" borderColor="gray.200" pt={3}>
                        <HStack justify="space-between" align="center">
                          <Text fontSize="sm" color="gray.500">
                            {new Date(techData.popularAnswer.createdDate).toLocaleDateString()}
                          </Text>
                          <Text fontSize="sm" color="gray.600">
                            추천 {techData.popularAnswer.score}
                          </Text>
                        </HStack>
                      </Box>
                    </VStack>
                  </Box>
                )}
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
