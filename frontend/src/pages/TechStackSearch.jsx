import React, { useState } from 'react';
import { Box, VStack, HStack, Text, Heading } from '@chakra-ui/react';
import Card from '../components/Card';
import Button from '../components/Button';
import Dropdown from '../components/Dropdown';
import HierarchicalDropdown from '../components/HierarchicalDropdown';
import SearchInput from '../components/SearchInput';

export default function TechStackSearch() {
  const [selectedIndustry, setSelectedIndustry] = useState('');
  const [selectedJob, setSelectedJob] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');

  // 산업/업종 옵션
  const industryOptions = [
    { value: 'IT/소프트웨어', label: 'IT/소프트웨어' },
    { value: '금융/보험', label: '금융/보험' },
    { value: '제조업', label: '제조업' },
    { value: '의료/바이오', label: '의료/바이오' },
    { value: '교육', label: '교육' },
    { value: '게임', label: '게임' },
    { value: '이커머스', label: '이커머스' },
    { value: '스타트업', label: '스타트업' },
    { value: '대기업', label: '대기업' },
    { value: '중소기업', label: '중소기업' },
  ];

  // 직무 옵션 (계층 구조)
  const jobOptions = [
    // 개발자 카테고리
    { value: 'developer', label: '개발자', isCategory: true },
    { value: 'frontend-developer', label: '프론트엔드 개발자', parentCategory: 'developer' },
    { value: 'backend-developer', label: '백엔드 개발자', parentCategory: 'developer' },
    { value: 'fullstack-developer', label: '풀스택 개발자', parentCategory: 'developer' },
    { value: 'mobile-developer', label: '모바일 개발자', parentCategory: 'developer' },

    // 데이터/AI 카테고리
    { value: 'data-ai', label: '데이터/AI', isCategory: true },
    { value: 'data-scientist', label: '데이터 사이언티스트', parentCategory: 'data-ai' },
    { value: 'data-engineer', label: '데이터 엔지니어', parentCategory: 'data-ai' },
    { value: 'ai-ml-engineer', label: 'AI/ML 엔지니어', parentCategory: 'data-ai' },

    // 인프라/운영 카테고리
    { value: 'infrastructure', label: '인프라/운영', isCategory: true },
    { value: 'devops-engineer', label: 'DevOps 엔지니어', parentCategory: 'infrastructure' },
    { value: 'system-engineer', label: '시스템 엔지니어', parentCategory: 'infrastructure' },
    { value: 'security-engineer', label: '보안 엔지니어', parentCategory: 'infrastructure' },

    // 품질/테스트 카테고리
    { value: 'quality', label: '품질/테스트', isCategory: true },
    { value: 'qa-engineer', label: 'QA 엔지니어', parentCategory: 'quality' },
    { value: 'test-engineer', label: '테스트 엔지니어', parentCategory: 'quality' },

    // 기획/디자인 카테고리
    { value: 'planning-design', label: '기획/디자인', isCategory: true },
    { value: 'product-manager', label: '프로덕트 매니저', parentCategory: 'planning-design' },
    { value: 'ui-ux-designer', label: 'UI/UX 디자이너', parentCategory: 'planning-design' },
    { value: 'business-analyst', label: '비즈니스 애널리스트', parentCategory: 'planning-design' },
  ];

  const handleSearch = () => {
    console.log('검색 실행:', {
      industry: selectedIndustry,
      job: selectedJob,
      keyword: searchKeyword,
    });
    // TODO: 실제 검색 로직 구현
  };

  const handleReset = () => {
    setSelectedIndustry('');
    setSelectedJob('');
    setSearchKeyword('');
  };

  const handleSearchSubmit = (keyword) => {
    setSearchKeyword(keyword);
    handleSearch();
  };

  return (
    <Box p={8} maxW="1200px" mx="auto" bg="gray.50" minH="100vh">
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
              <Dropdown
                options={industryOptions}
                value={selectedIndustry}
                onChange={setSelectedIndustry}
                placeholder="산업/업종을 선택하세요"
                multiple={false}
              />

              {/* 직무 선택 */}
              <HierarchicalDropdown
                options={jobOptions}
                value={selectedJob}
                onChange={setSelectedJob}
                placeholder="직무를 선택하세요"
                multiple={false}
              />
            </VStack>

            {/* 상세 검색 섹션 */}
            <VStack spacing={4} align="stretch">
              <Text fontWeight="600" color="gray.700">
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

        {/* 검색 결과 영역 (추후 구현) */}
        <Box>
          <Text color="gray.500" textAlign="center" py={8}>
            검색 결과가 여기에 표시됩니다.
          </Text>
        </Box>
      </VStack>
    </Box>
  );
}
