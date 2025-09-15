import React, { useState } from 'react';
import { Box, Text, VStack, HStack } from '@chakra-ui/react';
import Dropdown from './Dropdown';
import HierarchicalDropdown from './HierarchicalDropdown';
import SearchInput from './SearchInput';
import Button from './Button';

export default function DropdownExamples() {
  // 상태 관리
  const [selectedIndustry, setSelectedIndustry] = useState([]);
  const [selectedJob, setSelectedJob] = useState([]);
  const [selectedTech, setSelectedTech] = useState(null);
  const [selectedMultiple, setSelectedMultiple] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState('');

  // 옵션 데이터
  const industryOptions = [
    { value: 'service', label: '서비스업' },
    { value: 'banking', label: '은행·금융업' },
    { value: 'medical', label: '의료·제약·복지' },
    { value: 'manufacturing', label: '제조·화학' },
    { value: 'media', label: '미디어·디자인' },
    { value: 'sales', label: '판매·유통' },
    { value: 'it', label: 'IT·웹·통신' },
    { value: 'education', label: '교육업' },
    { value: 'construction', label: '건설업' },
  ];

  const jobOptions = [
    { value: 'development', label: '### 1. 개발 직군', isCategory: true },
    { value: 'webdev', label: '웹개발', parent: 'development' },
    { value: 'webmaster', label: '웹마스터', parent: 'development' },
    { value: 'maintenance', label: '유지보수', parent: 'development' },
    { value: 'appdev', label: '앱개발', parent: 'development' },
    { value: 'backend', label: '백엔드/서버개발', parent: 'development' },
    { value: 'frontend', label: '프론트엔드', parent: 'development' },
    { value: 'fullstack', label: '풀스택', parent: 'development' },
    { value: 'gamedev', label: '게임개발', parent: 'development' },
    { value: 'gm', label: 'GM(게임운영)', parent: 'development' },

    { value: 'data', label: '### 2. 데이터 직군', isCategory: true },
    { value: 'dataanalyst', label: '데이터분석가', parent: 'data' },
    { value: 'dataengineer', label: '데이터엔지니어', parent: 'data' },
    { value: 'datascientist', label: '데이터 사이언티스트', parent: 'data' },
    { value: 'biengineer', label: 'BI 엔지니어', parent: 'data' },

    { value: 'security', label: '### 3. 보안 직군', isCategory: true },
    { value: 'securitymonitor', label: '보안관제', parent: 'security' },
    { value: 'securityconsulting', label: '보안컨설팅', parent: 'security' },
    { value: 'infosecurity', label: '정보보안', parent: 'security' },
    { value: 'ciso', label: 'CISO', parent: 'security' },

    { value: 'quality', label: '### 4. 품질/테스트 직군', isCategory: true },
    { value: 'sqa', label: 'SQA', parent: 'quality' },
    { value: 'qa', label: 'QA/테스터', parent: 'quality' },

    { value: 'infrastructure', label: '### 5. 기술지원·인프라 직군', isCategory: true },
    { value: 'techsupport', label: '기술지원', parent: 'infrastructure' },
    { value: 'se', label: 'SE(시스템엔지니어)', parent: 'infrastructure' },
    { value: 'dba', label: 'DBA', parent: 'infrastructure' },

    { value: 'planning', label: '### 6. 기획/PM/컨설팅 직군', isCategory: true },
    { value: 'devpm', label: '개발PM', parent: 'planning' },
    { value: 'itconsulting', label: 'IT컨설팅', parent: 'planning' },
    { value: 'ictconsulting', label: 'ICT컨설팅', parent: 'planning' },
    { value: 'cpo', label: 'CPO', parent: 'planning' },
  ];

  const techOptions = [
    { value: 'java', label: 'Java' },
    { value: 'python', label: 'Python' },
    { value: 'javascript', label: 'JavaScript' },
    { value: 'react', label: 'React' },
    { value: 'spring', label: 'Spring Boot' },
    { value: 'nodejs', label: 'Node.js' },
    { value: 'mysql', label: 'MySQL' },
    { value: 'mongodb', label: 'MongoDB' },
    { value: 'docker', label: 'Docker' },
    { value: 'aws', label: 'AWS' },
  ];

  const multipleOptions = [
    { value: 'frontend', label: '프론트엔드' },
    { value: 'backend', label: '백엔드' },
    { value: 'fullstack', label: '풀스택' },
    { value: 'mobile', label: '모바일' },
    { value: 'devops', label: 'DevOps' },
    { value: 'data', label: '데이터 분석' },
    { value: 'ai', label: 'AI/ML' },
    { value: 'blockchain', label: '블록체인' },
  ];

  // 필터 초기화
  const resetFilters = () => {
    setSelectedIndustry([]);
    setSelectedJob([]);
    setSelectedTech(null);
    setSelectedMultiple([]);
    setSearchKeyword('');
  };

  // 검색 실행
  const handleSearch = () => {
    console.log('검색 실행:', {
      industry: selectedIndustry,
      job: selectedJob,
      tech: selectedTech,
      multiple: selectedMultiple,
      keyword: searchKeyword,
    });
  };

  // SearchInput 핸들러들
  const handleSearchChange = (value) => setSearchKeyword(value);
  const handleSearchSubmit = (value) => {
    console.log('검색어 제출:', value);
    handleSearch();
  };
  const handleSearchClear = () => setSearchKeyword('');

  return (
    <VStack spacing={8} p={8} align="stretch" maxWidth="800px" mx="auto">
      <Text fontSize="2xl" fontWeight="bold" textAlign="center" mb={4}>
        Dropdown 컴포넌트 사용 예시
      </Text>

      {/* 기본 드롭다운 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          기본 드롭다운 (단일 선택)
        </Text>
        <Dropdown
          label="기술 스택 선택"
          options={techOptions}
          value={selectedTech}
          onChange={setSelectedTech}
          placeholder="기술을 선택해주세요"
        />
        <Text fontSize="sm" color="font.purpleGray" mt={2}>
          선택된 값:{' '}
          {selectedTech ? techOptions.find((opt) => opt.value === selectedTech)?.label : '없음'}
        </Text>
      </Box>

      {/* 다중 선택 드롭다운 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          다중 선택 드롭다운
        </Text>
        <Dropdown
          label="관심 분야 선택"
          options={multipleOptions}
          value={selectedMultiple}
          onChange={setSelectedMultiple}
          multiple
          placeholder="관심 분야를 선택해주세요"
        />
        <Text fontSize="sm" color="font.purpleGray" mt={2}>
          선택된 값:{' '}
          {selectedMultiple.length > 0
            ? selectedMultiple
                .map((val) => multipleOptions.find((opt) => opt.value === val)?.label)
                .join(', ')
            : '없음'}
        </Text>
      </Box>

      {/* 헤더 텍스트가 있는 드롭다운 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          헤더 텍스트가 있는 드롭다운
        </Text>
        <Dropdown
          headerText="산업/업종 선택"
          selectedCountText="산업/업종"
          options={industryOptions}
          value={selectedIndustry}
          onChange={setSelectedIndustry}
          multiple
          placeholder="산업/업종을 선택해주세요"
        />
      </Box>

      {/* 직무 선택 드롭다운 (계층적) */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          직무 선택 드롭다운 (계층적)
        </Text>
        <HierarchicalDropdown
          headerText="직무 선택"
          selectedCountText="직무"
          options={jobOptions}
          value={selectedJob}
          onChange={setSelectedJob}
          multiple
          placeholder="직무를 선택해주세요"
        />
      </Box>

      {/* 검색 폼 예시 (이미지와 유사한 레이아웃) */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          기술 스택 검색 폼 (이미지와 유사한 레이아웃)
        </Text>
        <Box
          bg="font.offWhite"
          p={6}
          borderRadius="xl"
          border="1px solid"
          borderColor="neutral.blueGray"
        >
          <VStack spacing={6} align="stretch">
            {/* 메인 제목 */}
            <VStack spacing={2} align="center">
              <Text fontSize="xl" fontWeight="bold" color="font.darkNavy">
                필요 기술 스택 검색
              </Text>
              <Text fontSize="sm" color="font.purpleGray" textAlign="center">
                산업/업종과 직무를 선택하고 키워드를 입력하여 학습해야 할 기술스택을 확인해보세요.
              </Text>
            </VStack>

            {/* 산업/업종 선택 */}
            <Dropdown
              headerText="산업/업종 선택"
              selectedCountText="산업/업종"
              options={industryOptions}
              value={selectedIndustry}
              onChange={setSelectedIndustry}
              multiple
              placeholder="산업/업종을 선택해주세요"
            />

            {/* 직무 선택 */}
            <HierarchicalDropdown
              headerText="직무 선택"
              selectedCountText="직무"
              options={jobOptions}
              value={selectedJob}
              onChange={setSelectedJob}
              multiple
              placeholder="직무를 선택해주세요"
            />

            {/* 상세 검색 */}
            <VStack spacing={3} align="stretch">
              <Text fontSize="sm" fontWeight="medium" color="font.darkNavy">
                상세 검색
              </Text>
              <HStack spacing={3}>
                <Box flex={1}>
                  <SearchInput
                    value={searchKeyword}
                    onChange={handleSearchChange}
                    onSubmit={handleSearchSubmit}
                    onClear={handleSearchClear}
                    placeholder="기업명, 관심 기술 등을 입력하세요"
                  />
                </Box>
                <HStack spacing={2}>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={resetFilters}
                    leftIcon={<span>↻</span>}
                  >
                    필터 초기화
                  </Button>
                  <Button size="sm" colorPalette="primary" onClick={handleSearch}>
                    검색
                  </Button>
                </HStack>
              </HStack>
            </VStack>
          </VStack>
        </Box>
      </Box>

      {/* 다양한 크기와 스타일 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          다양한 크기와 스타일
        </Text>
        <HStack spacing={4} align="flex-start">
          <Box flex={1}>
            <Text fontSize="sm" mb={2}>
              작은 크기
            </Text>
            <Dropdown options={techOptions.slice(0, 5)} placeholder="작은 드롭다운" width="100%" />
          </Box>
          <Box flex={1}>
            <Text fontSize="sm" mb={2}>
              기본 크기
            </Text>
            <Dropdown options={techOptions} placeholder="기본 드롭다운" width="100%" />
          </Box>
          <Box flex={1}>
            <Text fontSize="sm" mb={2}>
              테두리 강조
            </Text>
            <Dropdown
              options={techOptions}
              placeholder="테두리 강조"
              width="100%"
              borderColor="primary.9"
            />
          </Box>
        </HStack>
      </Box>

      {/* 비활성화 상태 */}
      <Box>
        <Text fontSize="lg" fontWeight="semibold" mb={4}>
          비활성화 상태
        </Text>
        <Dropdown
          label="비활성화된 드롭다운"
          options={techOptions}
          placeholder="비활성화됨"
          isDisabled
        />
      </Box>
    </VStack>
  );
}
