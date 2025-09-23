import React, { useState, useEffect, useCallback } from 'react';
import { Box, VStack, HStack, Text, Heading, SimpleGrid, Button, Code } from '@chakra-ui/react';
import { useParams, useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import axios from '../api/axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

// Chart.js 등록
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

// HTML 파싱 함수들
const parseStackOverflowHTML = (htmlString) => {
  if (!htmlString) return [];

  // 먼저 <pre> 태그를 보호하고 처리
  let processedText = htmlString;
  const preBlocks = [];
  let preIndex = 0;

  // <pre> 태그 내용을 임시로 저장
  processedText = processedText.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/g, (match, content) => {
    preBlocks.push(content);
    return `__PRE_BLOCK_${preIndex++}__`;
  });

  // 일반 텍스트 영역에서 HTML 태그 처리
  processedText = processedText
    .replace(/<p[^>]*>/g, '\n') // <p> 태그를 줄바꿈으로
    .replace(/<\/p>/g, '')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<code[^>]*>/g, '`') // <code> 태그를 백틱으로
    .replace(/<\/code>/g, '`')
    .replace(/<[^>]*>/g, '') // 나머지 HTML 태그 제거
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

  // 저장된 <pre> 블록을 복원하고 코드 블록으로 변환
  preBlocks.forEach((block, index) => {
    const cleanBlock = block
      .replace(/<[^>]*>/g, '') // <pre> 내부의 HTML 태그 제거
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .trim();

    processedText = processedText.replace(
      `__PRE_BLOCK_${index}__`,
      '\n```\n' + cleanBlock + '\n```\n',
    );
  });

  return processedText.trim().split('\n');
};

const renderFormattedText = (lines) => {
  const elements = [];
  let inCodeBlock = false;
  let codeLines = [];
  let key = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith('```')) {
      if (inCodeBlock) {
        // 코드 블록 끝 - 수집된 코드 라인들을 렌더링
        elements.push(
          <Box
            key={key++}
            bg="gray.100"
            border="1px solid"
            borderColor="gray.200"
            borderRadius="md"
            p={4}
            fontFamily="mono"
            fontSize="sm"
            overflowX="auto"
            w="100%"
            my={2}
          >
            <Text
              as="pre"
              whiteSpace="pre-wrap"
              color="gray.900"
              fontWeight="500"
              textAlign="start"
              fontFamily="mono"
              fontSize="sm"
              overflowX="auto"
            >
              {codeLines.join('\n')}
            </Text>
          </Box>,
        );
        inCodeBlock = false;
        codeLines = [];
      } else {
        // 코드 블록 시작
        inCodeBlock = true;
        codeLines = [];
      }
    } else if (inCodeBlock) {
      // 코드 블록 내부
      codeLines.push(line);
    } else if (line.trim() === '') {
      // 빈 줄
      elements.push(<Box key={key++} h={2} />);
    } else {
      // 일반 텍스트 (인라인 코드 처리)
      const parts = line.split('`');
      const textParts = [];

      for (let j = 0; j < parts.length; j++) {
        if (j % 2 === 0) {
          // 일반 텍스트
          if (parts[j]) {
            textParts.push(
              <Text key={`${key}-${j}`} as="span" fontSize="md" color="gray.700" lineHeight="1.6">
                {parts[j]}
              </Text>,
            );
          }
        } else {
          // 인라인 코드
          if (parts[j]) {
            textParts.push(
              <Text
                key={`${key}-${j}`}
                as="span"
                bg="gray.100"
                px={2}
                py={1}
                borderRadius="sm"
                fontFamily="mono"
                fontSize="sm"
                color="gray.900"
              >
                {parts[j]}
              </Text>,
            );
          }
        }
      }

      elements.push(
        <Text key={key++} fontSize="md" color="gray.700" lineHeight="1.6" textAlign="start">
          {textParts}
        </Text>,
      );
    }
  }

  return elements;
};

// HTML 파싱 함수들
const parseStackOverflowHTML = (htmlString) => {
  if (!htmlString) return '';

  // HTML 태그 제거
  let cleanText = htmlString
    .replace(/<br\s*\/?>/gi, '\n') // <br> 태그를 줄바꿈으로
    .replace(/<p>/gi, '\n') // <p> 태그를 줄바꿈으로
    .replace(/<\/p>/gi, '') // </p> 태그 제거
    .replace(/<code>/gi, '`') // <code> 태그를 백틱으로
    .replace(/<\/code>/gi, '`') // </code> 태그를 백틱으로
    .replace(/<pre>/gi, '\n```\n') // <pre> 태그를 코드 블록으로
    .replace(/<\/pre>/gi, '\n```\n') // </pre> 태그를 코드 블록으로
    .replace(/<[^>]*>/g, '') // 나머지 모든 HTML 태그 제거
    .replace(/&lt;/g, '<') // HTML 엔티티 디코딩
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n') // 여러 줄바꿈을 두 개로 제한
    .trim();

  return cleanText;
};

const renderFormattedText = (text) => {
  if (!text) return '';

  const lines = text.split('\n');
  const elements = [];

  lines.forEach((line, index) => {
    if (line.trim() === '') {
      elements.push(<Box key={index} h={2} />);
    } else if (line.startsWith('```') && line.endsWith('```')) {
      // 코드 블록 (한 줄)
      const codeContent = line.slice(3, -3).trim();
      elements.push(
        <Code
          key={index}
          bg="gray.100"
          color="gray.800"
          p={2}
          borderRadius="md"
          display="block"
          w="100%"
        >
          {codeContent}
        </Code>,
      );
    } else if (line.startsWith('```')) {
      // 코드 블록 시작
      const codeContent = line.slice(3).trim();
      elements.push(
        <Code
          key={index}
          bg="gray.100"
          color="gray.800"
          p={2}
          borderRadius="md"
          display="block"
          w="100%"
        >
          {codeContent}
        </Code>,
      );
    } else if (line.endsWith('```')) {
      // 코드 블록 끝
      const codeContent = line.slice(0, -3).trim();
      elements.push(
        <Code
          key={index}
          bg="gray.100"
          color="gray.800"
          p={2}
          borderRadius="md"
          display="block"
          w="100%"
        >
          {codeContent}
        </Code>,
      );
    } else {
      // 일반 텍스트 - 인라인 코드 처리
      const parts = line.split('`');
      const textElements = parts.map((part, partIndex) => {
        if (partIndex % 2 === 1) {
          // 홀수 인덱스는 코드
          return (
            <Code key={partIndex} bg="gray.100" color="gray.800" px={1} borderRadius="sm">
              {part}
            </Code>
          );
        } else {
          // 짝수 인덱스는 일반 텍스트
          return part;
        }
      });

      elements.push(
        <Text key={index} fontSize="md" color="gray.700" lineHeight="1.6">
          {textElements}
        </Text>,
      );
    }
  });

  return elements;
};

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

      // 사용자의 태그 목록 가져오기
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

      // 기술 스택 상세 데이터 가져오기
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

  // 차트 데이터 준비 함수
  const prepareChartData = (interestTrends) => {
    if (!interestTrends || interestTrends.length === 0) {
      return {
        labels: [],
        datasets: [],
      };
    }

    // 2025년 제외하고 년도별로 정렬
    const filteredTrends = interestTrends.filter((trend) => trend.year !== 2025);
    const sortedTrends = [...filteredTrends].sort((a, b) => a.year - b.year);

    return {
      labels: sortedTrends.map((trend) => trend.year.toString()),
      datasets: [
        {
          label: '게시글 수',
          data: sortedTrends.map((trend) => trend.rate),
          borderColor: '#8B5CF6', // purple.500 색상
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          borderWidth: 3,
          pointBackgroundColor: '#8B5CF6',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointHoverBackgroundColor: '#7C3AED',
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 3,
          tension: 0.4, // 부드러운 곡선
          fill: true, // 영역 채우기
        },
      ],
    };
  };

  // 차트 옵션
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // 범례 숨기기
      },
      title: {
        display: false, // 제목 숨기기
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#8B5CF6',
        borderWidth: 2,
        cornerRadius: 12,
        displayColors: false,
        titleFont: {
          size: 14,
          weight: 'bold',
        },
        bodyFont: {
          size: 13,
          weight: '500',
        },
        padding: 12,
        callbacks: {
          title: function (context) {
            return `${context[0].label}년`;
          },
          label: function (context) {
            return `게시글 수: ${context.parsed.y.toLocaleString()}개`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false, // x축 그리드 숨기기
        },
        border: {
          display: false,
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 13,
            weight: '600',
          },
          padding: 8,
        },
      },
      y: {
        grid: {
          color: 'rgba(0, 0, 0, 0.08)',
          drawBorder: false,
          lineWidth: 1,
        },
        border: {
          display: false,
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 12,
            weight: '500',
          },
          padding: 8,
          callback: function (value) {
            if (value >= 1000) {
              return (value / 1000).toFixed(1) + 'K';
            }
            return value.toLocaleString();
          },
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index',
    },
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
                  2025년도 게시글 수:{' '}
                  {techData.interestTrends && techData.interestTrends.length > 0
                    ? techData.interestTrends
                        .filter((trend) => trend.year === 2025)
                        .map((trend) => trend.rate.toLocaleString())
                        .join('') || '0'
                    : '0'}
                </Text>
                {/* Chart.js 차트 */}
                <Box
                  bg="white"
                  p={6}
                  borderRadius="lg"
                  flex="1"
                  height="320px"
                  position="relative"
                  border="1px solid"
                  borderColor="gray.100"
                  boxShadow="sm"
                >
                  {techData.interestTrends && techData.interestTrends.length > 0 ? (
                    <Line data={prepareChartData(techData.interestTrends)} options={chartOptions} />
                  ) : (
                    <Box display="flex" alignItems="center" justifyContent="center" height="100%">
                      <VStack spacing={2}>
                        <Text color="gray.500" fontSize="lg" fontWeight="500">
                          차트 데이터가 없습니다
                        </Text>
                        <Text color="gray.400" fontSize="sm">
                          API에서 데이터를 가져오는 중입니다
                        </Text>
                      </VStack>
                    </Box>
                  )}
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
                  <Card bg="#FEFEFE" size="md">
                    <VStack spacing={5} align="stretch">
                      <Heading size="xl" fontWeight="600" color="gray.800" textAlign="start">
                        {techData.popularPost.title}
                      </Heading>
                      <VStack align="stretch" spacing={3}>
                        {renderFormattedText(parseStackOverflowHTML(techData.popularPost.body))}
                      </VStack>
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
                  </Card>
                )}

                {/* 채택된 답변 */}
                {techData.popularAnswer && (
                  <Card bg="rgba(97, 57, 184, 0.08)" size="md">
                    <VStack spacing={4} align="stretch">
                      <HStack spacing={2} align="center">
                        <Text fontSize="xl" fontWeight="600" color="gray.800">
                          채택된 답변
                        </Text>
                      </HStack>
                      <VStack align="stretch" spacing={3}>
                        {renderFormattedText(parseStackOverflowHTML(techData.popularAnswer.body))}
                      </VStack>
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
                  </Card>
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
