import React, { useState, useEffect, useCallback } from 'react';
import { Box, VStack, HStack, Text, Heading, SimpleGrid, Button, Icon } from '@chakra-ui/react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import Card from '../components/Card';
import axios from '../api/axios';
import Loader from '../components/Loader'; // Loader 컴포넌트 import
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
import { FaLanguage } from 'react-icons/fa'; // 번역 아이콘 import
import SelectToTranslate from '../components/SelectToTranslate'; // 번역 컴포넌트 import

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
  let processedText = htmlString;
  const preBlocks = [];
  let preIndex = 0;
  processedText = processedText.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/g, (match, content) => {
    preBlocks.push(content);
    return `__PRE_BLOCK_${preIndex++}__`;
  });
  processedText = processedText
    .replace(/<p[^>]*>/g, '\n')
    .replace(/<\/p>/g, '')
    .replace(/<br\s*\/?>/g, '\n')
    .replace(/<code[^>]*>/g, '`')
    .replace(/<\/code>/g, '`')
    .replace(/<[^>]*>/g, '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
  preBlocks.forEach((block, index) => {
    const cleanBlock = block
      .replace(/<[^>]*>/g, '')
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
        inCodeBlock = true;
        codeLines = [];
      }
    } else if (inCodeBlock) {
      codeLines.push(line);
    } else if (line.trim() === '') {
      elements.push(<Box key={key++} h={2} />);
    } else {
      const parts = line.split('`');
      const textParts = [];
      for (let j = 0; j < parts.length; j++) {
        if (j % 2 === 0) {
          // ====================== 변경된 부분 ======================
          // 일반 텍스트를 SelectToTranslate 컴포넌트로 감싸줍니다.
          if (parts[j]) {
            textParts.push(<SelectToTranslate key={`${key}-${j}`}>{parts[j]}</SelectToTranslate>);
          }
          // =======================================================
        } else {
          // 인라인 코드 (번역 기능 적용 안 함)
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

export default function TechDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [techData, setTechData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchTechData = useCallback(async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('accessToken');
      if (!token) {
        navigate('/signin', { state: { from: location } });
        return;
      }
      const tagsResponse = await axios.get('/dashboards/my');
      const tags = tagsResponse.data.tags || [];
      const matchingTag = tags.find((tag) => tag.tagName.toLowerCase() === id.toLowerCase());

      if (!matchingTag) {
        console.error('해당 태그를 찾을 수 없습니다:', id);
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
      if (error.response?.status === 401) {
        localStorage.removeItem('accessToken');
        navigate('/signin', { state: { from: location } });
        return;
      }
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

  const prepareChartData = (interestTrends) => {
    if (!interestTrends || interestTrends.length === 0) return { labels: [], datasets: [] };
    const filteredTrends = interestTrends.filter((trend) => trend.year !== 2025);
    const sortedTrends = [...filteredTrends].sort((a, b) => a.year - b.year);
    return {
      labels: sortedTrends.map((trend) => trend.year.toString()),
      datasets: [
        {
          label: '게시글 수',
          data: sortedTrends.map((trend) => trend.rate),
          borderColor: '#8B5CF6',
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
          tension: 0.4,
          fill: true,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.9)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#8B5CF6',
        borderWidth: 2,
        cornerRadius: 12,
        displayColors: false,
        titleFont: { size: 14, weight: 'bold' },
        bodyFont: { size: 13, weight: '500' },
        padding: 12,
        callbacks: {
          title: (context) => `${context[0].label}년`,
          label: (context) => `게시글 수: ${context.parsed.y.toLocaleString()}개`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#6B7280', font: { size: 13, weight: '600' }, padding: 8 },
      },
      y: {
        grid: { color: 'rgba(0, 0, 0, 0.08)', drawBorder: false, lineWidth: 1 },
        border: { display: false },
        ticks: {
          color: '#6B7280',
          font: { size: 12, weight: '500' },
          padding: 8,
          callback: (value) =>
            value >= 1000 ? (value / 1000).toFixed(1) + 'K' : value.toLocaleString(),
        },
      },
    },
    interaction: { intersect: false, mode: 'index' },
  };

  if (isLoading) {
    return (
      <Box
        p={8}
        maxW="1200px"
        mx="auto"
        minH="80vh"
        display="flex"
        alignItems="flex-start" // flex-start로 변경하여 위로 붙입니다.
        justifyContent="center" // 가로 중앙 정렬을 위해 추가합니다.
        pt="5vh" // 위에서부터 원하는 만큼의 여백을 줍니다.
      >
        <Loader fullscreen={false} text="기술 상세 정보를 불러오는 중..." />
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

        <VStack spacing={8} align="stretch">
          <HStack spacing={8} align="stretch" minH="400px">
            <Card
              bg="#FEFEFE"
              size="lg"
              height="400px" // 고정 높이 설정
              flex="2"
              shadow="0 4px 16px rgba(0, 0, 0, 0.15)"
            >
              <VStack spacing={4} align="stretch" height="100%" flex="1">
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
                  {techData.interestTrends?.length > 0
                    ? techData.interestTrends.find((t) => t.year === 2025)?.rate.toLocaleString() ||
                      '0'
                    : '0'}
                </Text>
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
                  {techData.interestTrends?.length > 0 ? (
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

            <Card
              bg="#FEFEFE"
              variant="unstyled"
              size="lg"
              height="400px" // 고정 높이 설정
              flex="1"
              shadow="0 4px 16px rgba(0, 0, 0, 0.15)"
            >
              <VStack spacing={4} align="stretch" height="100%" flex="1">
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
                <Box
                  flex="1"
                  display="flex"
                  alignItems="flex-end"
                  justifyContent="center"
                  height="320px"
                >
                  <HStack spacing={8} align="flex-end" height="100%">
                    {techData.trace.map((tech, index) => {
                      const heights = [150, 200, 250];
                      const colors = ['purple.200', 'purple.400', 'purple.600'];
                      return (
                        <VStack key={index} spacing={4} align="center" height="100%">
                          <Box
                            position="relative"
                            width="120px"
                            height={`${heights[index] || 150}px`}
                            bg={colors[index] || 'purple.200'}
                            borderRadius="md"
                            _hover={{ opacity: 0.8 }}
                            transition="all 0.2s ease-in-out"
                          >
                            <VStack
                              spacing={2}
                              align="center"
                              justify="center"
                              height="100%"
                              position="relative"
                            >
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

              {/* 번역 기능 안내 UI */}
              <HStack
                bg="primary.50"
                p={4}
                borderRadius="lg"
                border="1px solid"
                borderColor="font.purpleGray"
                spacing={4}
                align="center"
                transition="all 0.2s ease-in-out"
                _hover={{
                  bg: 'primary.100',
                  borderColor: 'primary.400',
                  transform: 'translateY(-2px)',
                }}
              >
                <VStack align="flex-start" spacing={0}>
                  <Icon as={FaLanguage} boxSize={6} color="primary.500" />
                  <Text fontWeight="600" color="primary.800">
                    드래그하여 바로 번역해보세요!
                  </Text>
                  <Text fontSize="sm" color="primary.700">
                    본문 내용을 마우스로 드래그하면 간편하게 번역 결과를 확인할 수 있습니다.
                  </Text>
                </VStack>
              </HStack>

              <VStack spacing={12} align="stretch">
                {techData.popularPost && (
                  <Card bg="#FEFEFE" size="md">
                    <VStack spacing={5} align="stretch">
                      <Heading size="xl" fontWeight="600" color="gray.800" textAlign="start">
                        <SelectToTranslate>{techData.popularPost.title}</SelectToTranslate>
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
                _hover={{ bg: 'primary.9', color: 'white' }}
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
