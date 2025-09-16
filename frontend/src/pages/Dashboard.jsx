import React from 'react';
import { Box, VStack, HStack, Text, Heading } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';

export default function Dashboard() {
  const navigate = useNavigate();

  const handleAddTechCard = () => {
    navigate('/trend'); // 기술 스택 검색 페이지로 이동
  };

  return (
    <Box p={8} maxW="1200px" mx="auto">
      <VStack spacing={8} align="stretch">
        {/* 헤더 */}
        <Box>
          <Heading size="lg" mb={2}>
            ○○○님의 기술 대시보드
          </Heading>
          <VStack spacing={2} align="start">
            <Text color="gray.600">현재 존재하는 기술 카드가 없습니다.</Text>
            <Text color="gray.600">
              '기술 카드 추가하기'를 눌러 ○○○님에게 필요한 기술 스택을 확인해보세요.
            </Text>
          </VStack>
        </Box>

        {/* 구분선 */}
        <Box height="1px" bg="gray.200" />

        {/* 기술 카드 추가하기 */}
        <Box display="flex" justifyContent="center" alignItems="center" minH="400px">
          <Card
            variant="outlined"
            size="lg"
            isClickable
            onClick={handleAddTechCard}
            bg="white"
            borderColor="gray.300"
            borderWidth="2px"
            borderStyle="dashed"
            minHeight="300px"
            width="300px"
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            cursor="pointer"
            _hover={{
              borderColor: 'primary.500',
              bg: 'primary.50',
              transform: 'translateY(-2px)',
              boxShadow: 'lg',
            }}
            transition="all 0.2s ease"
          >
            <VStack spacing={4} align="center">
              {/* 플러스 아이콘 */}
              <Box
                width="60px"
                height="60px"
                borderRadius="full"
                bg="gray.800"
                display="flex"
                alignItems="center"
                justifyContent="center"
                fontSize="24px"
                color="white"
                fontWeight="bold"
              >
                +
              </Box>

              {/* 텍스트 */}
              <VStack spacing={1} align="center">
                <Text fontSize="lg" fontWeight="600" color="gray.700">
                  기술 카드
                </Text>
                <Text fontSize="lg" fontWeight="600" color="gray.700">
                  추가하기
                </Text>
              </VStack>
            </VStack>
          </Card>
        </Box>
      </VStack>
    </Box>
  );
}
