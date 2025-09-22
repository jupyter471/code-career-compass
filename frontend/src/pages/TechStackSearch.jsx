import React, { useState, useRef, useEffect } from 'react';
import { Box, VStack, HStack, Text, Heading, Center, SimpleGrid } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import Dropdown from '../components/Dropdown';
import HierarchicalDropdown from '../components/HierarchicalDropdown';
import SearchInput from '../components/SearchInput';
import TechChip from '../components/TechChip';
import Loader from '../components/Loader';
// import axios from '../api/axios'; // API 연동 시 활성화

export default function TechStackSearch() {
  const navigate = useNavigate();
  const [selectedIndustry, setSelectedIndustry] = useState([]);
  const [selectedJob, setSelectedJob] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedTechStacks, setSelectedTechStacks] = useState([]);
  const resultsRef = useRef(null);

  // 산업/업종 옵션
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

  // 직무 옵션 (계층 구조)
  const jobOptions = [
    // 1. 개발 직군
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

    // 2. 데이터 직군
    { value: 'data', label: '데이터 직군', isCategory: true },
    { value: 'data-analyst', label: '데이터분석가', parent: 'data' },
    { value: 'data-engineer', label: '데이터엔지니어', parent: 'data' },
    { value: 'data-scientist', label: '데이터 사이언티스트', parent: 'data' },
    { value: 'bi-engineer', label: 'BI 엔지니어', parent: 'data' },

    // 3. 보안 직군
    { value: 'security', label: '보안 직군', isCategory: true },
    { value: 'security-monitoring', label: '보안관제', parent: 'security' },
    { value: 'security-consulting', label: '보안컨설팅', parent: 'security' },
    { value: 'information-security', label: '정보보안', parent: 'security' },
    { value: 'ciso', label: 'CISO', parent: 'security' },

    // 4. 품질/테스트 직군
    { value: 'quality-test', label: '품질/테스트 직군', isCategory: true },
    { value: 'sqa', label: 'SQA', parent: 'quality-test' },
    { value: 'qa-tester', label: 'QA/테스터', parent: 'quality-test' },

    // 5. 기술지원·인프라 직군
    { value: 'tech-support-infra', label: '기술지원·인프라 직군', isCategory: true },
    { value: 'tech-support', label: '기술지원', parent: 'tech-support-infra' },
    { value: 'system-engineer', label: 'SE(시스템엔지니어)', parent: 'tech-support-infra' },
    { value: 'dba', label: 'DBA', parent: 'tech-support-infra' },

    // 6. 기획/PM/컨설팅 직군
    { value: 'planning-pm-consulting', label: '기획/PM/컨설팅 직군', isCategory: true },
    { value: 'development-pm', label: '개발PM', parent: 'planning-pm-consulting' },
    { value: 'it-consulting', label: 'IT컨설팅', parent: 'planning-pm-consulting' },
    { value: 'ict-consulting', label: 'ICT컨설팅', parent: 'planning-pm-consulting' },
    { value: 'cpo', label: 'CPO', parent: 'planning-pm-consulting' },
  ];

  // 로딩 시작 시 결과 영역으로 스크롤하는 효과
  useEffect(() => {
    if (isLoading) {
      // 로딩이 시작되면 결과 영역의 중앙으로 부드럽게 스크롤
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isLoading]);

  // 검색 결과가 표시된 후, 결과 영역을 다시 중앙에 맞춤
  useEffect(() => {
    // 로딩이 끝났고, 검색 결과가 있을 때만 실행
    if (!isLoading && searchResults.length > 0) {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [searchResults, isLoading]); // searchResults와 isLoading이 업데이트될 때 실행

  const handleSearch = async () => {
    console.log('검색 실행:', {
      industry: selectedIndustry,
      job: selectedJob,
      keyword: searchKeyword,
    });

    try {
      // 로딩 상태 시작
      setIsLoading(true);
      setSelectedTechStacks([]); // 선택된 기술 스택 초기화

      // 인증 토큰 확인
      const token = localStorage.getItem('accessToken');
      if (!token) {
        console.log('인증 토큰이 없습니다. 로그인 페이지로 이동합니다.');
        navigate('/signin');
        return;
      }

      // 실제 API 호출 (검색 API 엔드포인트는 백엔드 팀과 확인 필요)
      // const searchPayload = {
      //   industries: selectedIndustry,
      //   jobs: selectedJob,
      //   keyword: searchKeyword,
      // };

      // TODO: 실제 검색 API 엔드포인트로 변경 필요
      // const response = await axios.post('/search/tech-stacks', searchPayload);
      // setSearchResults(response.data.techStacks || []);

      // 임시로 기존 mock 데이터 사용 (API 연동 후 제거)
      setTimeout(() => {
        setIsLoading(false);
        setSearchResults([
          'JAVA',
          'Spring Boot',
          'MySQL',
          'React',
          'Node.js',
          'Python',
          'Django',
          'PostgreSQL',
          'MongoDB',
          'AWS',
          'Docker',
          'Kubernetes',
          'TypeScript',
          'Vue.js',
          'Angular',
          'Express.js',
          'Redis',
          'Elasticsearch',
          'Git',
          'Jenkins',
          'Grafana',
        ]);
      }, 3000);
    } catch (error) {
      console.error('검색 중 오류가 발생했습니다:', error);

      // 401 Unauthorized 에러인 경우 로그인 페이지로 이동
      if (error.response?.status === 401) {
        console.log('인증이 만료되었습니다. 로그인 페이지로 이동합니다.');
        localStorage.removeItem('accessToken');
        navigate('/signin');
        return;
      }

      setIsLoading(false);
      alert('검색 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  const handleReset = () => {
    setSelectedIndustry([]);
    setSelectedJob([]);
    setSearchKeyword('');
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
      alert('최소 하나의 기술 스택을 선택해주세요.');
      return;
    }

    try {
      // 인증 토큰 확인
      const token = localStorage.getItem('accessToken');
      if (!token) {
        console.log('인증 토큰이 없습니다. 로그인 페이지로 이동합니다.');
        navigate('/signin');
        return;
      }

      // 선택된 기술 스택을 서버에 저장
      // const payload = {
      //   techStacks: selectedTechStacks,
      // };

      // TODO: 실제 대시보드 생성 API 엔드포인트로 변경 필요
      // await axios.post('/dashboards/add-tech-stacks', payload);

      // 임시로 성공 처리 (API 연동 후 제거)
      console.log('기술 스택이 대시보드에 추가되었습니다:', selectedTechStacks);

      // Board 페이지로 이동 (새로고침하여 최신 데이터 로드)
      navigate('/board');
    } catch (error) {
      console.error('대시보드 생성 중 오류가 발생했습니다:', error);

      // 401 Unauthorized 에러인 경우 로그인 페이지로 이동
      if (error.response?.status === 401) {
        console.log('인증이 만료되었습니다. 로그인 페이지로 이동합니다.');
        localStorage.removeItem('accessToken');
        navigate('/signin');
        return;
      }

      alert('대시보드 생성 중 오류가 발생했습니다. 다시 시도해주세요.');
    }
  };

  const handleSearchSubmit = (keyword) => {
    setSearchKeyword(keyword);
    handleSearch();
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
            {/* 드롭다운 섹션 */}
            <VStack spacing={4} align="stretch">
              {/* 산업/업종 선택 */}
              <VStack spacing={2} align="stretch">
                <Dropdown
                  options={industryOptions}
                  value={selectedIndustry}
                  onChange={setSelectedIndustry}
                  placeholder="산업/업종을 선택하세요"
                  multiple={true}
                />
              </VStack>

              {/* 직무 선택 */}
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

            {/* 상세 검색 섹션 */}
            <VStack spacing={4} align="stretch" m={3}>
              <Text textAlign="start" fontWeight="600" color="gray.700">
                상세 검색
              </Text>
              <HStack spacing={3}>
                <SearchInput
                  value={searchKeyword}
                  onChange={setSearchKeyword}
                  onSubmit={handleSearchSubmit}
                  onClear={handleReset}
                  placeholder="기업명, 관심 기술 등을 입력하세요"
                  borderColor="gray.300"
                />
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
          </VStack>
        </Card>

        {/* 검색 결과 영역 */}
        <Box ref={resultsRef}>
          {isLoading ? (
            <Loader fullscreen={false} height="300px" text="기술 스택을 검색하고 있습니다..." />
          ) : searchResults.length > 0 ? (
            <VStack spacing={6} align="stretch" m={5}>
              {/* 결과 제목 */}
              <VStack spacing={2} align="center">
                <Heading size="3xl" fontWeight="700" color="font.darkNavy" mt={4}>
                  추천하는 기술 스택
                </Heading>
                <Text color="gray.600" fontSize="md" textAlign="center">
                  선택한 산업/업종, 직무에서 우대하는 기술 스택이에요
                </Text>
              </VStack>

              {/* 기술 스택 그리드 */}
              <Box m={3}>
                <VStack spacing={6} align="stretch">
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

              {/* 안내 메시지 */}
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

              {/* 대시보드 생성 버튼 */}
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
