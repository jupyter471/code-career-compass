import React, { useState } from 'react';
import { Box, VStack, HStack, Text, Heading, Center, SimpleGrid } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import Button from '../components/Button';
import Dropdown from '../components/Dropdown';
import HierarchicalDropdown from '../components/HierarchicalDropdown';
import SearchInput from '../components/SearchInput';
import TechChip from '../components/TechChip';
import compassLoader from '../assets/compass-loader.gif';

export default function TechStackSearch() {
  const navigate = useNavigate();
  const [selectedIndustry, setSelectedIndustry] = useState([]);
  const [selectedJob, setSelectedJob] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [selectedTechStacks, setSelectedTechStacks] = useState([]);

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

  const handleSearch = () => {
    console.log('검색 실행:', {
      industry: selectedIndustry,
      job: selectedJob,
      keyword: searchKeyword,
    });

    // 로딩 상태 시작
    setIsLoading(true);
    setSelectedTechStacks([]); // 선택된 기술 스택 초기화

    // TODO: 실제 검색 로직 구현
    // 임시로 3초 후 로딩 종료 및 결과 표시 (실제 API 호출로 대체)
    setTimeout(() => {
      setIsLoading(false);
      // 임시 검색 결과 데이터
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

  const handleCreateDashboard = () => {
    if (selectedTechStacks.length === 0) {
      alert('최소 하나의 기술 스택을 선택해주세요.');
      return;
    }

    // 선택된 기술 스택을 Board 페이지로 전달하고 이동
    const newTechStacks = selectedTechStacks.map((tech) => ({
      id: Date.now() + Math.random(), // 임시 ID
      name: tech,
      color: 'gray.800',
    }));

    navigate('/board', {
      state: {
        newTechStacks: newTechStacks,
      },
    });
  };

  const handleSearchSubmit = (keyword) => {
    setSearchKeyword(keyword);
    handleSearch();
  };

  return (
    <Box p={8} maxW="1200px" mx="auto" minH="100vh">
      <VStack spacing={8} align="stretch">
        {/* 메인 검색 카드 */}
        <Card
          variant="outlined"
          size="lg"
          title="필요 기술 스택 검색"
          subtitle="산업/업종과 직무를 선택하고 키워드를 입력하여 학습해야 할 기술스택을 확인해보세요."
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
                {selectedIndustry.length > 0 && (
                  <HStack spacing={2} flexWrap="wrap">
                    {selectedIndustry.map((industry) => (
                      <Box
                        key={industry}
                        border="1px solid"
                        borderColor="primary.200"
                        borderRadius="full"
                        px={3}
                        py={1}
                        display="flex"
                        alignItems="center"
                        gap={2}
                      >
                        <Text fontSize="sm" color="primary.700" fontWeight="500">
                          {industryOptions.find((opt) => opt.value === industry)?.label}
                        </Text>
                        <Box
                          as="button"
                          onClick={() =>
                            setSelectedIndustry(
                              selectedIndustry.filter((item) => item !== industry),
                            )
                          }
                          cursor="pointer"
                          color="primary.500"
                          fontSize="sm"
                          fontWeight="bold"
                          _hover={{ color: 'primary.700' }}
                          aria-label="제거"
                        >
                          ×
                        </Box>
                      </Box>
                    ))}
                  </HStack>
                )}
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
                {selectedJob.length > 0 && (
                  <HStack spacing={2} flexWrap="wrap">
                    {selectedJob.map((job) => (
                      <Box
                        key={job}
                        border="1px solid"
                        borderColor="accent.200"
                        borderRadius="full"
                        px={3}
                        py={1}
                        display="flex"
                        alignItems="center"
                        gap={2}
                      >
                        <Text fontSize="sm" color="accent.700" fontWeight="500">
                          {jobOptions.find((opt) => opt.value === job)?.label}
                        </Text>
                        <Box
                          as="button"
                          onClick={() => setSelectedJob(selectedJob.filter((item) => item !== job))}
                          cursor="pointer"
                          color="accent.500"
                          fontSize="sm"
                          fontWeight="bold"
                          _hover={{ color: 'accent.700' }}
                          aria-label="제거"
                        >
                          ×
                        </Box>
                      </Box>
                    ))}
                  </HStack>
                )}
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
                />
                <Button variant="outline" onClick={handleReset} title="필터 초기화">
                  필터 초기화
                </Button>
                <Button variant="solid" colorPalette="accent" onClick={handleSearch}>
                  검색
                </Button>
              </HStack>
            </VStack>
          </VStack>
        </Card>

        {/* 검색 결과 영역 */}
        <Box>
          {isLoading ? (
            <Center py={12}>
              <VStack spacing={4}>
                <Box as="img" src={compassLoader} alt="검색 중..." width="120px" height="120px" />
                <Text color="gray.600" fontSize="md" fontWeight="500">
                  기술 스택을 검색하고 있습니다...
                </Text>
              </VStack>
            </Center>
          ) : searchResults.length > 0 ? (
            <VStack spacing={6} align="stretch" m={4}>
              {/* 결과 제목 */}
              <VStack spacing={2} align="center">
                <Heading size="3xl" fontWeight="700" color="gray.800">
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
                  <Text fontSize="sm" color="gray.500" textAlign="start">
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
