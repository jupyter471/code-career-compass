import React, { useState, useEffect } from 'react';
import { Box, VStack, HStack, Text, Heading, Center } from '@chakra-ui/react';
import { useNavigate, useLocation } from 'react-router-dom';
import Card from '../components/Card';
import TechStackCard from '../components/TechStackCard';
import Loader from '../components/Loader';
import axios from '../api/axios';
import { toaster } from '../components/toaster';

export default function Board() {
  const navigate = useNavigate();
  const location = useLocation();

  // 상태 관리
  const [techStacks, setTechStacks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userInfo, setUserInfo] = useState({ nickname: '사용자' }); // 사용자 정보 상태

  // 사용자 정보 가져오기
  const fetchUserInfo = async () => {
    try {
      // TODO: 실제 사용자 정보 API 엔드포인트로 변경 필요
      // const response = await axios.get('/members/me');
      // setUserInfo({ nickname: response.data.nickname });

      // 임시로 localStorage에서 사용자 정보 가져오기 (로그인 시 저장했다고 가정)
      const savedUserInfo = localStorage.getItem('userInfo');
      if (savedUserInfo) {
        setUserInfo(JSON.parse(savedUserInfo));
      }
    } catch (error) {
      console.error('사용자 정보를 가져오는데 실패했습니다:', error);
    }
  };

  // 실제 API 호출로 사용자의 기술 스택 목록 가져오기
  useEffect(() => {
    const fetchTechStacks = async () => {
      try {
        setIsLoading(true);

        // 로그인 상태 확인
        const token = localStorage.getItem('accessToken');
        if (!token) {
          // 로그인하지 않은 사용자는 빈 대시보드 표시
          setTechStacks([]);
          setIsLoading(false);
          return;
        }

        // 사용자 정보 가져오기
        await fetchUserInfo();

        // 사용자의 대시보드 데이터 가져오기
        const response = await axios.get('/dashboards/my');
        const tags = response.data.tags || [];

        // API 응답을 컴포넌트에서 사용하는 형태로 변환
        const formattedTechStacks = tags.map((tag, index) => ({
          id: tag.tagId,
          name: tag.tagName,
          color: index % 2 === 0 ? 'gray.800' : 'purple.600', // 색상은 임시로 설정
        }));

        setTechStacks(formattedTechStacks);
        setIsLoading(false);
      } catch (err) {
        console.error('기술 스택을 가져오는데 실패했습니다:', err);

        // 401 Unauthorized 에러인 경우 로그인하지 않은 사용자로 처리
        if (err.response?.status === 401) {
          console.log('인증이 만료되었습니다.');
          localStorage.removeItem('accessToken');
          setTechStacks([]);
          setIsLoading(false);
          return;
        }

        setError('기술 스택을 불러오는데 실패했습니다.');
        setIsLoading(false);
      }
    };

    fetchTechStacks();
  }, [navigate]);

  // TechStackSearch에서 전달받은 새로운 기술 스택 추가
  useEffect(() => {
    if (location.state?.newTechStacks && location.state.newTechStacks.length > 0) {
      setTechStacks((prev) => {
        // 중복 제거를 위해 기존 기술 스택과 비교
        const existingNames = prev.map((tech) => tech.name);
        const newTechs = location.state.newTechStacks.filter(
          (newTech) => !existingNames.includes(newTech.name),
        );
        return [...prev, ...newTechs];
      });

      // 성공 메시지 표시
      console.log(
        `기술 스택이 추가되었습니다! ${location.state.newTechStacks.length}개의 기술 스택이 대시보드에 추가되었습니다.`,
      );

      // state 초기화 (뒤로가기 시 중복 추가 방지)
      navigate(location.pathname, { replace: true });
    }
  }, [location.state, navigate, location.pathname]);

  const handleAddTechCard = () => {
    // 로그인 상태 확인
    const token = localStorage.getItem('accessToken');
    if (!token) {
      toaster.create({
        title: '로그인이 필요합니다.',
        description: '기술 스택을 추가하려면 로그인이 필요합니다.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      navigate('/signin');
      return;
    }

    navigate('/stacks/search'); // 기술 스택 검색 페이지로 이동
  };

  const handleTechCardClick = (techStack) => {
    console.log(`${techStack.name} 카드 클릭됨`);
    // 기술 스택 세부 페이지로 이동
    navigate(`/stacks/${techStack.name.toLowerCase()}`);
  };

  // 로딩 상태
  if (isLoading) {
    return (
      <Box p={8} maxW="1200px" mx="auto">
        <Loader fullscreen={false} height="400px" text="기술 카드를 불러오는 중..." />
      </Box>
    );
  }

  // 에러 상태
  if (error) {
    return (
      <Box p={8} maxW="1200px" mx="auto">
        <Center minH="400px">
          <VStack spacing={4}>
            <Text color="red.500" fontSize="lg">
              오류가 발생했습니다
            </Text>
            <Text color="gray.600">{error}</Text>
          </VStack>
        </Center>
      </Box>
    );
  }

  // 기술 스택이 없는 경우 (초기 상태)
  if (techStacks.length === 0) {
    const isLoggedIn = localStorage.getItem('accessToken');

    return (
      <Box p={8} maxW="1200px" mx="auto">
        <VStack spacing={8} align="stretch">
          {/* 헤더 */}
          <Box>
            <Heading fontSize="2xl" fontWeight="700" textAlign="center" mb={4}>
              {isLoggedIn ? `${userInfo.nickname}님의 기술 대시보드` : '기술 대시보드'}
            </Heading>
            <VStack spacing={2} align="center" mb={-2}>
              <Text fontSize="xl" color="gray.600" fontWeight="500">
                {isLoggedIn
                  ? '현재 존재하는 기술 카드가 없습니다.'
                  : '기술 스택을 추가하여 나만의 대시보드를 만들어보세요.'}
              </Text>
              <Text fontSize="xl" color="gray.600" fontWeight="500">
                {isLoggedIn
                  ? `'기술 카드 추가하기'를 눌러 ${userInfo.nickname}님에게 필요한 기술 스택을 확인해보세요.`
                  : "'기술 카드 추가하기'를 눌러 관심 있는 기술 스택을 추가해보세요."}
              </Text>
            </VStack>
          </Box>

          {/* 구분선 */}
          <Box height="1px" bg="gray.200" my={4} />

          {/* 기술 카드 추가하기 (중앙 배치) */}
          <Box display="flex" justifyContent="center" alignItems="center" minH="400px">
            <Card
              variant="outlined"
              isClickable
              onClick={handleAddTechCard}
              bg="white"
              borderColor="gray.300"
              borderWidth="2px"
              borderStyle="dashed"
              width="140px"
              height="140px"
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
              <VStack spacing={2} align="center">
                {/* 플러스 아이콘 */}
                <Box
                  width="40px"
                  height="40px"
                  borderRadius="full"
                  bg="primary.10"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  fontSize="20px"
                  color="font.offWhite"
                  fontWeight="bold"
                >
                  +
                </Box>

                {/* 텍스트 */}
                <VStack spacing={0} align="center">
                  <Text fontSize="sm" fontWeight="600" color="gray.700" mb={-2}>
                    기술 카드
                  </Text>
                  <Text fontSize="sm" fontWeight="600" color="gray.700">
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

  // 기술 스택이 있는 경우
  const isLoggedIn = localStorage.getItem('accessToken');

  return (
    <Box p={8} maxW="1200px" mx="auto">
      <VStack spacing={3} align="stretch">
        {/* 헤더 */}
        <Box>
          <Heading size="2xl" fontWeight="700" textAlign="center" mb={4}>
            {isLoggedIn ? `${userInfo.nickname}님의 기술 대시보드` : '기술 대시보드'}
          </Heading>
          <VStack spacing={3} align="center">
            <Text fontSize="xl" color="gray.600" fontWeight="500" mb={-2}>
              {isLoggedIn
                ? `${userInfo.nickname}님이 학습하고 싶다고 선택한 기술 스택이에요`
                : '선택한 기술 스택들이에요'}
            </Text>
            <Text fontSize="xl" color="gray.600" fontWeight="500">
              카드를 클릭해서 기술 관련 콘텐츠를 확인해보세요
            </Text>
          </VStack>
        </Box>

        {/* 구분선 */}
        <Box height="1px" bg="gray.200" my={4} />

        {/* 기술 카드들 */}
        <Box display="flex" justifyContent="center" flexWrap="wrap" gap={6}>
          {/* 저장된 기술 스택 카드들 */}
          {techStacks.map((techStack) => (
            <TechStackCard
              key={techStack.id}
              name={techStack.name}
              color={techStack.color || 'gray.800'}
              size="lg"
              isClickable
              onClick={() => handleTechCardClick(techStack)}
            />
          ))}

          {/* 기술 카드 추가하기 */}
          <Card
            variant="outlined"
            isClickable
            onClick={handleAddTechCard}
            bg="white"
            borderColor="gray.300"
            borderWidth="2px"
            borderStyle="dashed"
            width="140px"
            height="140px"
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
            <VStack spacing={2} align="center">
              {/* 플러스 아이콘 */}
              <Box
                width="40px"
                height="40px"
                borderRadius="full"
                bg="primary.10"
                display="flex"
                alignItems="center"
                justifyContent="center"
                fontSize="20px"
                color="font.offWhite"
                fontWeight="bold"
              >
                +
              </Box>

              {/* 텍스트 */}
              <VStack spacing={0} align="center">
                <Text fontSize="sm" fontWeight="600" color="gray.700" mb={-2}>
                  기술 카드
                </Text>
                <Text fontSize="sm" fontWeight="600" color="gray.700">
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
