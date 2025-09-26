import React, { useState, useRef, useEffect } from 'react';
import { Box, VStack, HStack, Text, Heading, Center } from '@chakra-ui/react';
import { useNavigate, useLocation } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import Dropdown from '../components/Dropdown';
import HierarchicalDropdown from '../components/HierarchicalDropdown';
import TechChip from '../components/TechChip';
import Loader from '../components/Loader';
import api from '../api/axios';
import { toast } from 'react-toastify'; // ✅ 추가

export default function TechStackSearch() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedIndustry, setSelectedIndustry] = useState([]);
  const [selectedJob, setSelectedJob] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedTechStacks, setSelectedTechStacks] = useState([]);
  const resultsRef = useRef(null);

  // ✅ 공통 토스트 옵션 (네가 준 디자인 그대로)
  const toastOpts = {
    style: { background: '#F4F7FB', color: '#36384C' },
    progressStyle: { background: '#A3A5C1' },
    position: 'top-center',
  };

  // 로그인 상태 확인
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      toast.warn('기술 스택 검색을 이용하려면 로그인이 필요합니다.', toastOpts);
      navigate('/signin', { state: { from: location } });
      return;
    }
  }, [navigate]);

  // 산업/업종 옵션 (API 명세와 동일하게 유지)
  const industryOptions = [
    { value: '1', label: '서비스업' },
    { value: '2', label: '제조·화학' },
    { value: '3', label: 'IT·웹·통신' },
    { value: '4', label: '은행·금융업' },
    { value: '5', label: '미디어·디자인' },
    { value: '6', label: '교육업' },
    { value: '7', label: '의료·제약·복지' },
    { value: '8', label: '판매·유통' },
    { value: '9', label: '건설업' },
    { value: '10', label: '기관·협회' },
  ];

  // 직무 옵션 (API 명세와 동일하게 유지)
  const jobOptions = [
    { value: 'development', label: '개발 직군', isCategory: true },
    { value: 'web-development', label: '웹개발', parent: 'development' },
    { value: 'web-master', label: '웹마스터', parent: 'development' },
    { value: 'maintenance', label: '유지보수', parent: 'development' },
    { value: 'app-development', label: '앱개발', parent: 'development' },
    { value: 'backend-server', label: '백엔드/서버개발', parent: 'development' },
    { value: 'frontend', label: '프론트엔드', parent: 'development' },
    { value: 'fullstack', label: '풀스택', parent: 'development' },
    { value: 'game-development', label: '게임개발', parent: 'development' },
    { value: 'game-master', label: 'GM(게임운영)', parent: 'development' },
    { value: 'data', label: '데이터 직군', isCategory: true },
    { value: 'data-analyst', label: '데이터분석가', parent: 'data' },
    { value: 'data-engineer', label: '데이터엔지니어', parent: 'data' },
    { value: 'data-scientist', label: '데이터 사이언티스트', parent: 'data' },
    { value: 'bi-engineer', label: 'BI 엔지니어', parent: 'data' },
    { value: 'security', label: '보안 직군', isCategory: true },
    { value: 'security-monitoring', label: '보안관제', parent: 'security' },
    { value: 'security-consulting', label: '보안컨설팅', parent: 'security' },
    { value: 'information-security', label: '정보보안', parent: 'security' },
    { value: 'ciso', label: 'CISO', parent: 'security' },
    { value: 'quality-test', label: '품질/테스트 직군', isCategory: true },
    { value: 'sqa', label: 'SQA', parent: 'quality-test' },
    { value: 'qa-tester', label: 'QA/테스터', parent: 'quality-test' },
    { value: 'tech-support-infra', label: '기술지원·인프라 직군', isCategory: true },
    { value: 'tech-support', label: '기술지원', parent: 'tech-support-infra' },
    { value: 'system-engineer', label: 'SE(시스템엔지니어)', parent: 'tech-support-infra' },
    { value: 'dba', label: 'DBA', parent: 'tech-support-infra' },
    { value: 'planning-pm-consulting', label: '기획/PM/컨설팅 직군', isCategory: true },
    { value: 'development-pm', label: '개발PM', parent: 'planning-pm-consulting' },
    { value: 'it-consulting', label: 'IT컨설팅', parent: 'planning-pm-consulting' },
    { value: 'ict-consulting', label: 'ICT컨설팅', parent: 'planning-pm-consulting' },
    { value: 'cpo', label: 'CPO', parent: 'planning-pm-consulting' },
  ];

  useEffect(() => {
    if (isLoading) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isLoading]);

  useEffect(() => {
    if (!isLoading && searchResults.length > 0) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [searchResults, isLoading]);

  // API 연동을 적용한 검색 핸들러
  const handleSearch = async () => {
    // 최소한 하나의 필터는 선택해야 검색 가능
    if (selectedIndustry.length === 0 && selectedJob.length === 0) {
      toast.warn('산업/업종 또는 직무 중 하나 이상을 선택해주세요.', toastOpts);
      return;
    }

    setIsLoading(true);
    setSearchResults([]); // 이전 검색 결과 초기화
    setSelectedTechStacks([]);

    // API 요청을 위한 파라미터 생성
    const params = {};

    // 산업/업종 코드 (하나만 선택 가능)
    if (selectedIndustry.length > 0) {
      params['industry-code'] = selectedIndustry[0]; // 첫 번째 선택된 값만 사용
    }

    // 직무 라벨
    if (selectedJob.length > 0) {
      const jobLabels = selectedJob
        .map((selectedValue) => {
          const jobObject = jobOptions.find((opt) => opt.value === selectedValue);
          return jobObject && !jobObject.isCategory ? jobObject.label : null;
        })
        .filter((label) => label !== null)
        .join(',');

      if (jobLabels) {
        params['job'] = jobLabels;
      }
    }

    // 두 파라미터가 모두 생성되지 않았다면 API를 호출하지 않습니다.
    if (Object.keys(params).length === 0) {
      setIsLoading(false);
      toast.warn('유효한 산업/업종 또는 직무가 선택되지 않았습니다.', toastOpts);
      return;
    }

    console.log('API 요청 직전 상태:', {
      selectedIndustry,
      selectedJob,
    });
    console.log('생성된 파라미터:', params);

    try {
      const response = await api.get('/tags', { params });
      // API 응답에서 tagName만 추출하여 상태에 저장
      const tagNames = response.data.tags.map((tag) => tag.tagName);
      setSearchResults(tagNames);
    } catch (error) {
      console.error('Failed to fetch tech stacks:', error);
      toast.error('기술 스택을 불러오는 데 실패했습니다.', toastOpts);
      setSearchResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedIndustry([]);
    setSelectedJob([]);
    setSearchResults([]);
    setSelectedTechStacks([]);
  };

  const handleTechStackToggle = (techStack) => {
    setSelectedTechStacks((prev) =>
      prev.includes(techStack) ? prev.filter((item) => item !== techStack) : [...prev, techStack],
    );
  };

  const handleCreateDashboard = async () => {
    if (selectedTechStacks.length === 0) {
      toast.warn('최소 하나의 기술 스택을 선택해주세요.', toastOpts);
      return;
    }

    try {
      // 선택된 기술 스택을 서버에 저장
      const payload = { tags: selectedTechStacks };

      console.log('대시보드에 추가할 기술 스택:', payload);

      // POST /api/dashboards API 호출
      const response = await api.post('/dashboards', payload);

      console.log('대시보드 추가 성공:', response.data);
      toast.success(
        `${selectedTechStacks.length}개의 기술 스택이 대시보드에 추가되었습니다!`,
        toastOpts,
      );

      // Board 페이지로 이동 (새로고침하여 최신 데이터 로드)
      navigate('/board');
    } catch (error) {
      console.error('대시보드 생성 중 오류가 발생했습니다:', error);

      // 401 Unauthorized 에러인 경우 로그인 페이지로 이동
      if (error.response?.status === 401) {
        console.log('인증이 만료되었습니다. 로그인 페이지로 이동합니다.');
        localStorage.removeItem('accessToken');
        toast.info('세션이 만료되었습니다. 다시 로그인해주세요.', toastOpts);
        navigate('/signin', { state: { from: location } });
        return;
      }

      toast.error('대시보드 생성 중 오류가 발생했습니다. 다시 시도해주세요.', toastOpts);
    }
  };

  return (
    <Box p={8} maxW="1200px" mx="auto" minH="100vh" color="font.darkNavy">
      <VStack spacing={8} align="stretch">
        {/* 메인 검색 카드 */}
        <Card
          variant="outlined"
          borderColor={'gray.300'}
          size="lg"
          title="필요 기술 스택 검색"
          subtitle="산업/업종과 직무를 선택하고 키워드를 입력하여 학습해야 할 기술스택을 확인해보세요."
          color="font.darkNavy"
        >
          <VStack spacing={6} align="stretch">
            <VStack spacing={4} align="stretch">
              <VStack spacing={2} align="stretch">
                <Dropdown
                  options={industryOptions}
                  value={selectedIndustry}
                  onChange={setSelectedIndustry}
                  placeholder="산업/업종을 선택하세요"
                  multiple={false}
                />
              </VStack>
              <VStack spacing={2} align="stretch">
                <HierarchicalDropdown
                  options={jobOptions}
                  value={selectedJob}
                  onChange={setSelectedJob}
                  placeholder="직무를 선택하세요"
                  multiple={true}
                />
              </VStack>
            </VStack>
            <HStack mt={3} spacing={3} justify="flex-end">
              <Button variant="outline" onClick={handleReset} title="필터 초기화">
                필터 초기화
              </Button>
              <Button
                variant="solid"
                bg="colorPalette.primary.9"
                color="font.offWhite"
                onClick={handleSearch}
              >
                검색
              </Button>
            </HStack>
          </VStack>
        </Card>

        {/* 검색 결과 영역 */}
        <Box ref={resultsRef}>
          {isLoading ? (
            <Loader fullscreen={false} height="300px" text="기술 스택을 검색하고 있습니다..." />
          ) : searchResults.length > 0 ? (
            <VStack spacing={6} align="stretch" m={5}>
              <VStack spacing={2} align="center">
                <Heading size="3xl" fontWeight="700" color="font.darkNavy" mt={4}>
                  추천하는 기술 스택
                </Heading>
                <Text color="gray.600" fontSize="md" textAlign="center">
                  선택한 산업/업종, 직무에서 우대하는 기술 스택이에요
                </Text>
              </VStack>
              <Box m={3}>
                <VStack spacing={6} align="stretch">
                  {/* 검색된 기술 스택을 동적으로 렌더링 */}
                  {Array.from({ length: Math.ceil(searchResults.length / 7) }, (_, rowIndex) => (
                    <HStack key={rowIndex} spacing={4} justify="center" flexWrap="wrap">
                      {searchResults.slice(rowIndex * 7, (rowIndex + 1) * 7).map((tech) => (
                        <TechChip
                          key={tech}
                          label={tech}
                          selected={selectedTechStacks.includes(tech)}
                          onToggle={() => handleTechStackToggle(tech)}
                          size="md"
                          mb={2}
                        />
                      ))}
                    </HStack>
                  ))}
                </VStack>
              </Box>
              <VStack spacing={2} align="center" py={4}>
                <HStack spacing={1} align="center">
                  <Text fontSize="sm" color="gray.500" textAlign="start" mb={-1}>
                    ⓘ 학습하고 싶은 기술 스택을 선택하고
                  </Text>
                </HStack>
                <Text fontSize="sm" color="gray.500" textAlign="start">
                  나만의 대시보드를 만들어 관련 정보를 확인하세요!
                </Text>
              </VStack>
              <Center>
                <Button
                  variant="solid"
                  colorPalette="primary"
                  size="lg"
                  px={12}
                  py={4}
                  onClick={handleCreateDashboard}
                  isDisabled={selectedTechStacks.length === 0}
                  _disabled={{
                    opacity: 0.5,
                    cursor: 'not-allowed',
                  }}
                >
                  나만의 대시보드 형성하기
                </Button>
              </Center>
            </VStack>
          ) : (
            <Text color="gray.500" textAlign="center" py={8}>
              검색 결과가 여기에 표시됩니다.
            </Text>
          )}
        </Box>
      </VStack>
    </Box>
  );
}
